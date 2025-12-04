const axios = require("axios");
require("dotenv").config();

const BREVO_API_KEY = process.env.BREVO_API_KEY;

const sendEmail = async (toEmail, toName, subject, htmlContent) => {
  try {
    await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      {
        sender: { name: "Vårdappen", email: "no-reply@vardappen.se" },
        to: [{ email: toEmail, name: toName }],
        subject,
        htmlContent
      },
      {
        headers: {
          "Content-Type": "application/json",
          "api-key": BREVO_API_KEY
        }
      }
    );

    console.log(`📧 Email skickat till ${toEmail}`);
  } catch (err) {
    console.error("❌ EMAIL FEL:", err.response?.data || err.message);
    throw new Error("Kunde inte skicka email");
  }
};

module.exports = sendEmail;
