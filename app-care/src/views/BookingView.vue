<template>
  <div class="page-wrapper">

    <!-- HEADER SECTION -->
    <header class="header-card">
      <div class="header-left">
        <h2>📅 Boka ett möte</h2>
        <p class="sub">Snabbt, enkelt och tryggt – direkt med läkare.</p>
      </div>

      <div class="header-right">
        <p class="logged">
          👤 Inloggad som <strong>{{ name }}</strong>
        </p>

        <button @click="logout" class="btn small red">
          🚪 Logga ut
        </button>

        <button @click="deleteAccount" class="btn small danger">
          🗑 Radera konto
        </button>
      </div>
    </header>

    <!-- BOOKING CARD -->
    <div class="booking-card">

      <h3 class="section-title">🗓 Välj tid för ditt möte</h3>

      <!-- DATE -->
      <div class="input-group">
        <label>📆 Datum</label>
        <input type="date" v-model="selectedDate" :min="today" />
      </div>

      <!-- TIME -->
      <div class="input-group">
        <label>⏰ Tid</label>
        <select v-model="selectedTime" :disabled="isWeekend || availableTimeOptions.length === 0">
          <option v-for="hour in availableTimeOptions" :key="hour" :value="hour">{{ hour }}</option>
        </select>
      </div>

      <p v-if="isWeekend" class="warning">❌ Du kan inte boka på helger.</p>

      <h3 class="section-title">👤 Dina uppgifter</h3>

      <div class="input-group">
        <label>Namn</label>
        <input type="text" v-model="name" readonly />
      </div>

      <div class="input-group">
        <label>Telefon</label>
        <input type="text" v-model="phone" readonly />
      </div>

      <div class="input-group">
        <label>E-post</label>
        <input type="email" v-model="email" readonly />
      </div>

      <!-- SUBMIT BUTTON -->
      <button class="btn primary" :disabled="isLoading" @click="generateMeetingLink">
        {{ isLoading ? "⏳ Skapar..." : "📨 Skapa möteslänk" }}
      </button>

      <!-- LINK -->
      <div v-if="meetingLink" class="meeting-link">
        <p>✅ Din möteslänk:</p>
        <a :href="meetingLink" target="_blank">{{ meetingLink }}</a>
      </div>

      <p v-if="bookingStatus" class="status">{{ bookingStatus }}</p>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();

const selectedDate = ref("");
const selectedTime = ref("");
const name = ref("");
const phone = ref("");
const email = ref("");
const meetingLink = ref("");
const bookingStatus = ref("");
const isLoading = ref(false);
const availableTimeOptions = ref([]);

const today = new Date().toISOString().split("T")[0];

// 🔊 LJUDSYSTEMET RÖR JAG EJ
const playSound = (type) => {
  const sounds = {
    success: "/sounds/success.mp3",
    error: "/sounds/error.mp3",
    info: "/sounds/info.mp3",
    logout: "/sounds/logout.mp3",
  };
  const audio = new Audio(sounds[type] || sounds.info);
  audio.volume = 0.7;
  audio.play().catch(() => {});
};

// 🔒 ALL LOGIK ÄR IDENTISK
onMounted(() => {
  const patient = JSON.parse(localStorage.getItem("loggedInUser"));
  if (patient) {
    name.value = patient.name || "";
    phone.value = patient.phone || "";
    email.value = patient.email || "";
  } else {
    router.push("/login");
  }
});

watch(selectedDate, async () => {
  if (!selectedDate.value) return;

  bookingStatus.value = "";
  meetingLink.value = "";
  selectedTime.value = "";

  const selected = new Date(selectedDate.value);
  const nowDate = new Date();
  nowDate.setHours(0, 0, 0, 0);

  const isPastDate = selected < nowDate;
  const isToday = selected.toDateString() === nowDate.toDateString();
  const weekend = selected.getDay() === 0 || selected.getDay() === 6;

  if (weekend) {
    bookingStatus.value = "❌ Det går inte att boka tider på helger.";
    playSound("error");
    availableTimeOptions.value = [];
    return;
  }

  if (isPastDate) {
    bookingStatus.value = "❌ Du kan inte boka ett datum som har passerat.";
    playSound("error");
    availableTimeOptions.value = [];
    return;
  }

  try {
    const res = await api.getAvailableTimes(selectedDate.value);
    let times = res.data.available;

    if (isToday) {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();

      times = times.filter((time) => {
        const [h, m] = time.split(":").map(Number);
        return h > currentHour || (h === currentHour && m > currentMinute);
      });
    }

    availableTimeOptions.value = times;
  } catch (err) {
    console.error("❌ Kunde inte hämta lediga tider:", err);
    playSound("error");
  }
});

const logout = () => {
  localStorage.removeItem("loggedInUser");
  localStorage.removeItem("patientPhone");
  playSound("logout");
  router.push("/login");
};

const deleteAccount = async () => {
  if (!confirm("Är du säker på att du vill radera ditt konto?")) return;

  try {
    const patient = JSON.parse(localStorage.getItem("loggedInUser"));
    await api.deletePatient(patient.id);
    playSound("success");
    alert("Ditt konto har raderats.");
    logout();
  } catch (err) {
    console.error("❌ Kunde inte radera konto:", err);
    playSound("error");
    bookingStatus.value = "❌ Kunde inte radera konto.";
  }
};

const isWeekend = computed(() => {
  if (!selectedDate.value) return false;
  const day = new Date(selectedDate.value).getDay();
  return day === 0 || day === 6;
});

const generateMeetingLink = async () => {
  if (!selectedDate.value || !selectedTime.value) {
    bookingStatus.value = "⚠️ Fyll i alla fält.";
    playSound("error");
    return;
  }

  isLoading.value = true;

  try {
    const patient = JSON.parse(localStorage.getItem("loggedInUser"));

    meetingLink.value = `https://meet.jit.si/${encodeURIComponent(
      selectedDate.value
    )}-${encodeURIComponent(selectedTime.value.replace(":", ""))}`;

    await api.createBooking({
      date: selectedDate.value,
      time: selectedTime.value,
      meetingLink: meetingLink.value,
      patient_id: patient.id,
    });

    bookingStatus.value = "✅ Bokning skapad! E-post med möteslänk har skickats.";
    playSound("success");
  } catch (err) {
    console.error("❌ Fel vid bokning:", err);
    bookingStatus.value = "❌ Kunde inte skapa bokningen.";
    playSound("error");
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
/* PAGE WRAPPER */
.page-wrapper {
  max-width: 1000px;
  width: 100%;
  margin: 140px auto 80px;
  padding: 20px;

  display: flex;
  flex-direction: column;
  gap: 30px;
}

/* HEADER CARD — glass style */
.header-card {
  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);

  padding: 28px 35px;
  border-radius: 20px;

  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 25px;

  box-shadow: 0 8px 26px rgba(0,0,0,0.15);
}

/* HEADER TEXT */
.header-left h2 {
  margin: 0;
  font-size: 34px;
  font-weight: 800;
  color: white;
  text-shadow: 0 2px 8px rgba(0,0,0,0.25);
}

.sub {
  color: rgba(255,255,255,0.9);
  margin-top: 6px;
  font-size: 16px;
}

.header-right {
  text-align: right;
  font-size: 14px;
  color: white;
}

/* BOOKING CARD — glass blur */
.booking-card {
  padding: 35px 40px;

  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);

  border-radius: 20px;

  box-shadow: 0 8px 26px rgba(0,0,0,0.18);

  animation: fadeIn 0.6s ease;
}

.section-title {
  font-size: 22px;
  font-weight: 700;
  margin: 25px 0 15px;
  color: white;
}

/* INPUT GROUP */
.input-group {
  margin-bottom: 20px;
}

.input-group label {
  font-weight: 600;
  color: white;
  margin-bottom: 6px;
  display: block;
}

input,
select {
  width: 100%;
  padding: 14px 16px;

  border: none;
  border-radius: 12px;

  background: rgba(255,255,255,0.75);
  backdrop-filter: blur(6px);

  font-size: 16px;
}

/* BUTTONS */
.btn {
  padding: 12px 18px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-weight: 600;
  transition: 0.25s ease;
}

.btn.primary {
  width: 100%;
  margin-top: 15px;
  background: #2ecc71;
  color: white;
  font-size: 17px;
}

.btn.primary:hover {
  background: #28b866;
}

.btn.small {
  font-size: 13px;
  padding: 8px 12px;
  margin: 5px;
}

.btn.red {
  background: #c0392b;
  color: white;
}

.btn.red:hover {
  background: #e74c3c;
}

.btn.danger {
  background: #e74c3c;
  color: white;
}

/* STATUS */
.warning {
  color: #ff6b6b;
  font-weight: 700;
}

.status {
  margin-top: 12px;
  font-size: 17px;
  color: #000000;
}

/* MEETING LINK */
.meeting-link {
  margin-top: 18px;
  background: rgba(255,255,255,0.25);
  padding: 16px;
  border-radius: 12px;
  border-left: 5px solid #2ecc71;
}

.meeting-link a {
  font-weight: 700;
  color: #0077ff;
}

/* RESPONSIVE DESIGN — tablet */
@media (max-width: 900px) {
  .page-wrapper {
    max-width: 90%;
  }

  .header-card {
    flex-direction: column;
    text-align: center;
  }

  .header-right {
    text-align: center;
  }
}

/* RESPONSIVE — mobile */
@media (max-width: 600px) {
  .page-wrapper {
    margin-top: 120px;
  }

  .header-left h2 {
    font-size: 28px;
  }

  .booking-card {
    padding: 28px 22px;
  }

  .section-title {
    font-size: 20px;
  }
}

/* SMALLEST MOBILE */
@media (max-width: 360px) {
  .booking-card {
    padding: 22px 16px;
  }

  .header-left h2 {
    font-size: 24px;
  }
}

/* ANIMATION */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: translateY(0); }
}

</style>
