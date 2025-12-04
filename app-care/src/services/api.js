import axios from "axios";

const API_BASE = "http://localhost:5000/api";



const api = {
  // ---------------------------
  // OTP (Brevo SMS)
  // ---------------------------
  sendOtp: (phone) =>
    axios.post(`${API_BASE}/auth/send-otp`, { phone }),

  verifyOtp: (phone, otp) =>
    axios.post(`${API_BASE}/auth/verify-otp`, { phone, otp }),

  // ---------------------------
  // PATIENT AUTH
  // ---------------------------
  loginPatient: (phone) =>
    axios.post(`${API_BASE}/auth/patients/login`, { phone }),

  registerPatient: (name, phone, ssn, email) =>
    axios.post(`${API_BASE}/auth/patients/register`, {
      name,
      phone,
      ssn,
      email,
    }),

  checkPhone: (phone) =>
    axios.post(`${API_BASE}/auth/patients/check-phone`, { phone }),

  // ---------------------------
  // DOCTOR AUTH
  // ---------------------------
  loginDoctor: (code) =>
    axios.post(`${API_BASE}/auth/doctors/login`, { code }),

  // ---------------------------
  // BOOKINGS
  // ---------------------------
  getBookings: () => axios.get(`${API_BASE}/bookings`),

  getAvailableTimes: (date) =>
    axios.get(`${API_BASE}/bookings/available-times`, {
      params: { date },
    }),

  createBooking: (bookingData) =>
    axios.post(`${API_BASE}/bookings`, bookingData),

  updateBooking: (id, updateData) =>
    axios.put(`${API_BASE}/bookings/${id}`, updateData),

  deleteBooking: (id) =>
    axios.delete(`${API_BASE}/bookings/${id}`),
};

export default api;
