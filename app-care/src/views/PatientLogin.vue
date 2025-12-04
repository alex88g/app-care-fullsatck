<template>
  <div class="login-wrapper">

    <div class="login-container">
      <h1>🔐 Patientinloggning</h1>

      <form @submit.prevent="handleSubmit">

        <!-- PHONE -->
        <div class="input-group">
          <label>📱 Telefonnummer</label>
          <input v-model="phone" type="tel" placeholder="07xxxxxxxx" required />
        </div>

        <!-- OTP SENT -->
        <p v-if="otpSent" class="info-text">
          Kod skickad till <strong>{{ formattedPhone }}</strong>
        </p>

        <!-- SEND OTP BUTTON -->
        <div v-if="!otpSent">
          <button type="button" class="login-button" @click="sendOTP" :disabled="isLoading">
            {{ isLoading ? "⏳ Skickar kod..." : "Skicka engångskod" }}
          </button>
        </div>

        <!-- ENTER OTP -->
        <div v-if="otpSent && !requiresRegistration">
          <div class="input-group">
            <label>🔐 Engångskod</label>
            <input v-model="otpCode" type="text" placeholder="6-siffrig kod" required />
          </div>

          <button class="login-button" type="submit" :disabled="isLoading">
            {{ isLoading ? "⏳ Verifierar..." : "Verifiera kod" }}
          </button>
        </div>

        <!-- REGISTRATION FORM -->
        <div v-if="requiresRegistration">
          <div class="input-group">
            <label>Namn</label>
            <input v-model="name" type="text" required />
          </div>

          <div class="input-group">
            <label>Personnummer</label>
            <input v-model="ssn" type="text" required />
          </div>

          <div class="input-group">
            <label>E-post</label>
            <input v-model="email" type="email" required />
          </div>

          <button class="login-button" type="submit" :disabled="isLoading">
            {{ isLoading ? "⏳ Registrerar..." : "Slutför registrering" }}
          </button>
        </div>

        <!-- ERROR -->
        <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>

      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();

const phone = ref("");
const otpCode = ref("");
const otpSent = ref(false);
const errorMessage = ref("");
const isLoading = ref(false);

const name = ref("");
const ssn = ref("");
const email = ref("");
const requiresRegistration = ref(false);

const formattedPhone = computed(() => {
  return phone.value.startsWith("0")
    ? "+46" + phone.value.substring(1)
    : phone.value;
});

// -------------------
// SEND OTP
// -------------------
const sendOTP = async () => {
  errorMessage.value = "";

  if (!/^07\d{8}$/.test(phone.value)) {
    errorMessage.value = "❌ Ogiltigt nummer. Format: 07xxxxxxxx";
    return;
  }

  isLoading.value = true;

  try {
    const exists = await api.checkPhone(formattedPhone.value);
    requiresRegistration.value = !exists.data.exists;

    await api.sendOtp(formattedPhone.value);
    otpSent.value = true;
  } catch (err) {
    console.error(err);
    errorMessage.value = "❌ Kunde inte skicka SMS.";
  }

  isLoading.value = false;
};

// -------------------
// VERIFY OTP + LOGIN / REGISTER
// -------------------
const handleSubmit = async () => {
  errorMessage.value = "";
  isLoading.value = true;

  try {
    const verify = await api.verifyOtp(formattedPhone.value, otpCode.value);

    if (verify.data.type !== "success") {
      throw new Error("OTP fel");
    }
  } catch (err) {
    errorMessage.value = "❌ Fel kod.";
    isLoading.value = false;
    return;
  }

  // LOGIN
  if (!requiresRegistration.value) {
    try {
      const login = await api.loginPatient(formattedPhone.value);
      localStorage.setItem("loggedInUser", JSON.stringify(login.data.data));
      localStorage.setItem("patientPhone", formattedPhone.value);
      router.push("/bookings");
    } catch {
      errorMessage.value = "❌ Ingen patient med detta nummer.";
    }
    isLoading.value = false;
    return;
  }

  // REGISTRATION
  try {
    const res = await api.registerPatient(
      name.value,
      formattedPhone.value,
      ssn.value,
      email.value
    );

    localStorage.setItem("loggedInUser", JSON.stringify(res.data.data));
    localStorage.setItem("patientPhone", formattedPhone.value);

    router.push("/bookings");
  } catch {
    errorMessage.value = "❌ Registreringen misslyckades.";
  }

  isLoading.value = false;
};
</script>

<style scoped>
/* PAGE WRAPPER – centrerad & responsiv */
.login-wrapper {
  width: 100%;
  max-width: 1400px;

  margin: 0 auto;
  padding: 40px 20px;

  min-height: calc(100vh - 140px);

  display: flex;
  justify-content: center;
  align-items: center;
}

/* LOGIN CARD – Glass UI */
.login-container {
  width: 100%;
  max-width: 600px;

  padding: 50px;
  border-radius: 26px;

  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(18px);

  box-shadow:
    0 12px 32px rgba(0,0,0,0.25),
    inset 0 0 12px rgba(255,255,255,0.14);

  text-align: center;
  color: white;

  animation: fadeUp 0.7s ease;
}

h1 {
  font-size: 38px;
  font-weight: 800;
  margin-bottom: 20px;
  text-shadow: 0 3px 12px rgba(0,0,0,0.25);
}

/* INPUTS */
.input-group {
  margin-bottom: 18px;
  text-align: left;
}

.input-group label {
  font-weight: 700;
  margin-bottom: 6px;
  display: block;
  color: rgba(255,255,255,0.9);
}

.input-group input {
  width: 100%;
  padding: 14px;
  border-radius: 12px;
  border: none;

  font-size: 17px;

  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(6px);
  color: #2c3e50;

  box-shadow: inset 0 0 10px rgba(0,0,0,0.12);
}

/* BUTTON */
.login-button {
  width: 100%;
  padding: 16px;
  border-radius: 12px;
  border: none;

  font-size: 18px;
  font-weight: 700;
  cursor: pointer;

 background: rgba(52, 152, 219, 0.9);
  color: white;

  box-shadow: 0 6px 18px rgba(0,0,0,0.2);
  transition: 0.25s ease;
}

.login-button:hover:enabled {
  background: rgba(41, 128, 185, 1);
  transform: translateY(-2px);
}

.login-button:disabled {
  background: rgba(189,195,199,0.7);
  cursor: not-allowed;
}

/* TEXTS */
.error-text {
  color: #ff6b6b;
  font-weight: 700;
  margin-top: 14px;
  text-shadow: 0 1px 4px rgba(0,0,0,0.4);
}

.info-text {
  color: #ecf0f1;
  margin-bottom: 12px;
  font-size: 15px;
}

/* RESPONSIVE DESIGN */
@media (max-width: 900px) {
  .login-container {
    padding: 40px;
  }
  h1 {
    font-size: 32px;
  }
}

@media (max-width: 600px) {
  .login-wrapper {
    padding: 20px;
  }
  .login-container {
    padding: 28px;
    border-radius: 22px;
  }
  h1 {
    font-size: 26px;
  }
  .input-group input {
    font-size: 15px;
  }
  .login-button {
    font-size: 16px;
    padding: 14px;
  }
}

@media (max-width: 360px) {
  .login-container {
    padding: 22px;
    border-radius: 18px;
  }
  h1 {
    font-size: 22px;
  }
}

/* Animation */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(25px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
