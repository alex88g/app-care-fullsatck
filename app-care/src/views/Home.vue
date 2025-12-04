<template>
  <main class="home-wrapper">

    <!-- HERO SECTION -->
    <section class="hero">
      <h1 class="hero-title">🏥 Vårdappen – Träffa din läkare online</h1>

      <p class="hero-subtitle" v-if="userName">
        👋 Välkommen tillbaka, <strong>{{ userName }}</strong>!
      </p>
      <p class="hero-subtitle" v-else>
        📞 Boka videosamtal med en läkare – snabbt, enkelt och tryggt.
      </p>

      <!-- BUTTON GROUP -->
      <div class="hero-buttons">
        <router-link
          v-if="isLoggedIn"
          to="/bookings"
          class="btn primary"
        >
          📅 Boka tid
        </router-link>

        <router-link
          v-else
          to="/login"
          class="btn primary"
        >
          🔒 Logga in för att boka
        </router-link>

        <router-link
          v-if="isDoctor"
          to="/doctor"
          class="btn secondary"
        >
          👨‍⚕️ Läkarens profil
        </router-link>

        <router-link
          v-else
          to="/doctor-login"
          class="btn secondary"
        >
          🩺 Läkarinloggning
        </router-link>

        <button
          v-if="isLoggedIn || isDoctor"
          @click="logout"
          class="btn danger"
        >
          🚪 Logga ut
        </button>
      </div>
    </section>

    <!-- FEATURES -->
    <section class="features">
      <div class="feature-card">
        <img :src="bookingImage" alt="Boka tid" />
        <h2>🗓️ Snabb och säker bokning</h2>
        <p>Boka ett möte på bara några sekunder.</p>
      </div>

      <div class="feature-card">
        <img :src="videoCallImage" alt="Videosamtal" />
        <h2>📹 Träffa läkare online</h2>
        <p>Möten direkt via videosamtal – var du än befinner dig.</p>
      </div>
    </section>

  </main>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import bookingImage from "../assets/booking.svg";
import videoCallImage from "../assets/video-call.svg";

const router = useRouter();
const isLoggedIn = ref(false);
const isDoctor = ref(false);
const userName = ref("");

onMounted(() => {
  const doctor = JSON.parse(localStorage.getItem("loggedInDoctor"));
  const patient = JSON.parse(localStorage.getItem("loggedInUser"));

  if (doctor) {
    isDoctor.value = true;
    userName.value = doctor.name;
  } else if (patient) {
    isLoggedIn.value = true;
    userName.value = patient.name;
  }
});

const logout = () => {
  localStorage.clear();
  isLoggedIn.value = false;
  isDoctor.value = false;
  userName.value = "";
  router.push("/");
};
</script>

<style scoped>
/* PAGE WRAPPER – centrerad på alla skärmar */
.home-wrapper {
  max-width: 1200px;
  width: 100%;
  margin: 140px auto 100px;
  padding: 100px;

  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 60px;
}

/* HERO SECTION — riktig premium glass blur */
.hero {
  width: 100%;
  padding: 60px 50px;

  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);

  border-radius: 28px;
  text-align: center;

  box-shadow: 0 10px 28px rgba(0,0,0,0.18);

  animation: fadeUp 0.7s ease;
}

/* HERO TEXT */
.hero-title {
  font-size: 46px;
  font-weight: 800;
  color: white;
  text-shadow: 0 3px 12px rgba(0,0,0,0.3);
}

.hero-subtitle {
  margin-top: 12px;
  font-size: 22px;
  color: rgba(255,255,255,0.95);
}

/* BUTTON GROUP */
.hero-buttons {
  margin-top: 35px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: center;
}

/* BUTTONS – matchar hela projektets stil */
.btn {
  padding: 16px 28px;
  border-radius: 14px;
  cursor: pointer;
  font-size: 17px;
  font-weight: 700;

  border: none;
  text-decoration: none;

  color: white;
  transition: 0.25s ease;
  box-shadow: 0 4px 14px rgba(0,0,0,0.22);
}

.btn.primary {
  background: rgba(46, 204, 113, 0.9);
}
.btn.primary:hover {
  background: rgba(46, 204, 113, 1);
  transform: translateY(-3px);
}

.btn.secondary {
  background: rgba(230, 126, 34, 0.9);
}
.btn.secondary:hover {
  background: rgba(230, 126, 34, 1);
  transform: translateY(-3px);
}

.btn.danger {
  background: rgba(192, 57, 43, 0.9);
}
.btn.danger:hover {
  background: rgba(231, 76, 60, 1);
  transform: translateY(-3px);
}

/* FEATURES SECTION – glass cards */
.features {
  width: 100%;

  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 40px;
  margin-top: 10px;
}

.feature-card {
  width: 100%;
  max-width: 420px;

  padding: 40px 35px;

  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(14px);
  border-radius: 24px;

  text-align: center;

  box-shadow: 0 10px 28px rgba(0,0,0,0.18);
  transition: 0.35s ease;
}

.feature-card:hover {
  transform: translateY(-10px);
}

.feature-card img {
  width: 110px;
  margin-bottom: 20px;
  filter: drop-shadow(0 4px 10px rgba(0,0,0,0.2));
}

/* FEATURE TEXT */
.feature-card h2 {
  font-size: 24px;
  color: white;
  font-weight: 700;
  margin-bottom: 10px;
}

.feature-card p {
  font-size: 17px;
  color: rgba(255,255,255,0.9);
}

/* RESPONSIVE — Tablet */
@media (max-width: 900px) {
  .hero {
    padding: 45px 35px;
  }

  .hero-title {
    font-size: 36px;
  }

  .feature-card {
    padding: 30px 28px;
    max-width: 360px;
  }

  .feature-card img {
    width: 90px;
  }
}

/* RESPONSIVE — Mobile */
@media (max-width: 600px) {
  .home-wrapper {
    margin-top: 120px;
    padding: 15px;
  }

  .hero {
    padding: 32px 20px;
  }

  .hero-title {
    font-size: 28px;
  }

  .hero-subtitle {
    font-size: 16px;
  }

  .btn {
    font-size: 14px;
    padding: 12px 18px;
  }

  .feature-card {
    padding: 22px;
  }

  .feature-card img {
    width: 70px;
  }
}

/* SMALLEST DEVICES */
@media (max-width: 360px) {
  .hero-title {
    font-size: 24px;
  }

  .feature-card {
    padding: 18px;
  }
}

/* ANIMATIONS */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(25px); }
  to   { opacity: 1; transform: translateY(0); }
}

</style>
