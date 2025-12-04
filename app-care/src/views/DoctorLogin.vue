<template>
  <div class="login-wrapper">
    <div class="login-container">
      <h1>🩺 Läkarinloggning</h1>

      <form @submit.prevent="handleLogin">
        <div class="input-group">
          <label for="code">🔑 Admins lösenord</label>
          <input
            v-model="code"
            type="text"
            id="code"
            required
            placeholder="Ange kod"
            autocomplete="off"
          />
        </div>

        <button type="submit" class="login-button" :disabled="isLoading">
          {{ isLoading ? "⏳ Loggar in..." : "Logga in som läkare" }}
        </button>

        <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useToastSound } from "../composables/useToastSound";
import api from "../services/api";

const code = ref("");
const errorMessage = ref("");
const isLoading = ref(false);
const router = useRouter();
const { playSound } = useToastSound();

const handleLogin = async () => {
  errorMessage.value = "";
  isLoading.value = true;

  const trimmedCode = code.value.trim();

  if (!trimmedCode) {
    errorMessage.value = "⚠️ Du måste ange en kod.";
    playSound("error");
    isLoading.value = false;
    return;
  }

  try {
    const response = await api.loginDoctor(trimmedCode);
    const doctor = response.data.data;

    if (doctor?.name) {
      localStorage.setItem("loggedInDoctor", JSON.stringify(doctor));
      localStorage.setItem("doctorToken", "auth-doctor-123");
      code.value = "";
      playSound("success");
      router.push("/doctor");
    } else {
      errorMessage.value = "❌ Ogiltig kod. Försök igen.";
      playSound("error");
    }
  } catch (error) {
    playSound("error");
    if (error.response?.status === 401) {
      errorMessage.value = "❌ Fel kod. Behörighet saknas.";
    } else {
      errorMessage.value = "❌ Ett fel uppstod vid inloggning.";
    }
    console.error("Login failed:", error);
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
/* FULL PAGE WRAPPER */
.login-wrapper {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;

  min-height: calc(100vh - 140px);
  display: flex;
  justify-content: center;
  align-items: center;

  padding: 40px 20px;
}

/* LOGIN CARD – modern glass UI */
.login-container {
  width: 100%;
  max-width: 600px;
  padding: 50px;

  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(18px);
  border-radius: 26px;

  box-shadow:
    0 12px 32px rgba(0, 0, 0, 0.25),
    inset 0 0 12px rgba(255, 255, 255, 0.14);

  text-align: center;
  animation: fadeUp 0.7s ease;
  color: white;
}

/* TITLE */
.login-container h1 {
  font-size: 42px;
  font-weight: 900;
  margin-bottom: 25px;
  text-shadow: 0 3px 12px rgba(0, 0, 0, 0.25);
}

/* INPUT GROUP */
.input-group {
  margin-bottom: 18px;
  text-align: left;
}

.input-group label {
  font-weight: 700;
  margin-bottom: 6px;
  display: block;
  color: rgba(255, 255, 255, 0.9);
}

/* INPUT FIELD */
.input-group input {
  width: 100%;
  padding: 16px;
  font-size: 18px;

  border-radius: 14px;
  border: none;

  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(6px);
  color: #2c3e50;

  box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.12);
}

/* LOGIN BUTTON */
.login-button {
  width: 100%;
  padding: 18px;

  border: none;
  border-radius: 14px;
  cursor: pointer;

  font-size: 20px;
  font-weight: 700;
  margin-top: 10px;

  background: rgba(52, 152, 219, 0.9);
  color: white;

  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.2);
  transition: 0.25s ease;
}

.login-button:hover:enabled {
  background: rgba(41, 128, 185, 1);
  transform: translateY(-2px);
}

.login-button:disabled {
  background: rgba(189, 195, 199, 0.7);
  cursor: not-allowed;
}

/* ERROR MESSAGE */
.error-message {
  margin-top: 14px;
  color: #ff6b6b;
  font-weight: 700;
  font-size: 15px;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
}

/* RESPONSIVENESS */

/* Tablets */
@media (max-width: 900px) {
  .login-container {
    max-width: 520px;
    padding: 40px;
  }
  .login-container h1 {
    font-size: 34px;
  }
}

/* Mobiles */
@media (max-width: 600px) {
  .login-wrapper {
    padding: 20px;
  }

  .login-container {
    padding: 28px;
    border-radius: 22px;
  }

  .login-container h1 {
    font-size: 28px;
  }

  .input-group input {
    font-size: 16px;
    padding: 14px;
  }

  .login-button {
    font-size: 17px;
    padding: 14px;
  }
}

/* Smallest phones */
@media (max-width: 360px) {
  .login-container {
    padding: 22px;
    border-radius: 18px;
  }

  .login-container h1 {
    font-size: 24px;
  }
}

/* Animation */
@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(25px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
