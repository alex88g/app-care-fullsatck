const db = require('../db');
const sendSMS = require('../utils/sendSMS');

// TEMP – lagrar OTP i RAM (du kan byta till DB senare)
const otpStore = {};

// -----------------------------------------------------
// Helper: Format phone → +46xxxxxxxx
// -----------------------------------------------------
const formatPhone = (phone) => {
  if (!phone.startsWith('+46')) {
    return '+46' + phone.replace(/^0/, '');
  }
  return phone;
};

// -----------------------------------------------------
// 1. SEND OTP (via Brevo)
// -----------------------------------------------------
exports.sendOtp = async (req, res) => {
  const { phone } = req.body;

  if (!phone) {
    return res.status(400).json({ type: "error", message: "Telefonnummer krävs" });
  }

  const formattedPhone = formatPhone(phone);

  // Generate 6-digit code
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  // Save OTP for this number (valid for 5 min)
  otpStore[formattedPhone] = {
    otp,
    expires: Date.now() + 5 * 60 * 1000
  };

  try {
    await sendSMS(formattedPhone, `Din engångskod är: ${otp}`);

    return res.json({ type: "success", message: "OTP skickad" });
  } catch (err) {
    console.error("❌ Fel vid skickning av OTP:", err);
    return res.status(500).json({ type: "error", message: "Kunde inte skicka SMS" });
  }
};

// -----------------------------------------------------
// 2. VERIFY OTP
// -----------------------------------------------------
exports.verifyOtp = async (req, res) => {
  const { phone, otp } = req.body;

  if (!phone || !otp) {
    return res.status(400).json({ type: "error", message: "Telefonnummer och kod krävs" });
  }

  const formattedPhone = formatPhone(phone);
  const record = otpStore[formattedPhone];

  if (!record) {
    return res.status(400).json({ type: "error", message: "Ingen kod skickad" });
  }

  if (Date.now() > record.expires) {
    delete otpStore[formattedPhone];
    return res.status(400).json({ type: "error", message: "Koden har gått ut" });
  }

  if (record.otp !== otp) {
    return res.status(400).json({ type: "error", message: "Fel kod" });
  }

  delete otpStore[formattedPhone];

  return res.json({ type: "success", message: "Verifierad" });
};

// -----------------------------------------------------
// 3. LOGIN PATIENT
// -----------------------------------------------------
exports.loginPatient = async (req, res) => {
  const { phone } = req.body;

  if (!phone || typeof phone !== "string") {
    return res.status(400).json({ type: "error", message: "Telefonnummer krävs" });
  }

  const formattedPhone = formatPhone(phone);

  try {
    const [rows] = await db.query(
      "SELECT * FROM Patients WHERE phone = ?",
      [formattedPhone]
    );

    if (rows.length === 0) {
      return res.status(404).json({ type: "error", message: "Ingen patient hittades" });
    }

    return res.json({
      type: "success",
      message: "Inloggning lyckades",
      data: rows[0]
    });

  } catch (err) {
    console.error("❌ Fel vid inloggning:", err);
    res.status(500).json({ type: "error", message: "Serverfel vid inloggning" });
  }
};

// -----------------------------------------------------
// 4. REGISTER PATIENT
// -----------------------------------------------------
exports.registerPatient = async (req, res) => {
  const { name, phone, ssn, email } = req.body;

  if (!name || !phone || !ssn || !email) {
    return res.status(400).json({ type: "error", message: "Alla fält krävs" });
  }

  const formattedPhone = formatPhone(phone);

  try {
    const [dupes] = await db.query(
      "SELECT * FROM Patients WHERE phone = ? OR email = ? OR ssn = ?",
      [formattedPhone, email, ssn]
    );

    if (dupes.length > 0) {
      return res.status(409).json({
        type: "error",
        message: "Telefonnummer, e-post eller personnummer är redan registrerat",
      });
    }

    const [result] = await db.query(
      "INSERT INTO Patients (name, phone, ssn, email) VALUES (?, ?, ?, ?)",
      [name, formattedPhone, ssn, email]
    );

    const [rows] = await db.query(
      "SELECT id, name, phone, ssn, email FROM Patients WHERE id = ?",
      [result.insertId]
    );

    return res.status(201).json({
      type: "success",
      message: "Registrering lyckades",
      data: rows[0],
    });

  } catch (err) {
    console.error("❌ Fel vid registrering:", err);
    res.status(500).json({ type: "error", message: "Serverfel vid registrering" });
  }
};

// -----------------------------------------------------
// 5. CHECK IF PHONE EXISTS
// -----------------------------------------------------
exports.checkPhoneExists = async (req, res) => {
  const { phone } = req.body;

  if (!phone) {
    return res.status(400).json({ type: "error", message: "Telefonnummer krävs" });
  }

  const formattedPhone = formatPhone(phone);

  try {
    const [rows] = await db.query(
      "SELECT id FROM Patients WHERE phone = ?",
      [formattedPhone]
    );

    res.json({ exists: rows.length > 0 });
  } catch (err) {
    console.error("❌ Fel vid checkPhoneExists:", err);
    res.status(500).json({ type: "error", message: "Kunde inte kolla nummer" });
  }
};

// -----------------------------------------------------
// 6. DOCTOR LOGIN
// -----------------------------------------------------
exports.loginDoctor = async (req, res) => {
  const { code } = req.body;

  if (!code) {
    return res.status(400).json({ type: "error", message: "Kod krävs" });
  }

  try {
    const [rows] = await db.query(
      "SELECT * FROM Doctors WHERE code = ?",
      [code]
    );

    if (rows.length === 0) {
      return res.status(401).json({ type: "error", message: "Fel kod" });
    }

    return res.json({
      type: "success",
      message: "Läkarinloggning lyckades",
      data: rows[0],
    });

  } catch (err) {
    console.error("🔥 SQL error:", err);
    res.status(500).json({ type: "error", message: "Serverfel" });
  }
};

// -----------------------------------------------------
// 7. DELETE PATIENT
// -----------------------------------------------------
exports.deletePatient = async (req, res) => {
  const { id } = req.params;

  if (!id || isNaN(id)) {
    return res.status(400).json({ type: "error", message: "Ogiltigt patient-ID" });
  }

  try {
    await db.query("DELETE FROM Bookings WHERE patient_id = ?", [id]);
    const [result] = await db.query("DELETE FROM Patients WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ type: "error", message: "Patient hittades inte" });
    }

    return res.json({ type: "success", message: "Patientkonto raderat" });

  } catch (err) {
    console.error("❌ Fel vid DELETE:", err);
    res.status(500).json({ type: "error", message: "Kunde inte radera patient" });
  }
};
