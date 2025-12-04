const express = require('express');
const router = express.Router();

const {
  sendOtp,
  verifyOtp,
  loginPatient,
  registerPatient,
  checkPhoneExists,
  deletePatient,
  loginDoctor
} = require('../controllers/authController');

console.log("✅ auth.js loaded");

// OTP
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);

// PATIENT AUTH
router.post('/patients/login', loginPatient);
router.post('/patients/register', registerPatient);
router.post('/patients/check-phone', checkPhoneExists);
router.delete('/patients/:id', deletePatient);

// DOCTOR AUTH
router.post('/doctors/login', loginDoctor);

module.exports = router;
