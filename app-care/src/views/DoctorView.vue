<template>
  <div class="booking-container">
    <div class="header-row">
      <div>
        <h1 class="booking-title">Läkarvy – Bokningshantering</h1>
        <p class="doctor-name" v-if="doctorName">Välkommen, {{ doctorName }}</p>
      </div>
      <button @click="logout" class="logout-button">🚪 Logga ut</button>
    </div>

    <input
      type="text"
      v-model="search"
      class="search-input"
      placeholder="Sök namn eller e-post..."
    />

    <select v-model="sortOrder" class="sort-select">
      <option value="asc">↑ Kommande först</option>
      <option value="desc">↓ Senaste först</option>
    </select>

    <button @click="exportCSV" class="button export-button">Exportera CSV</button>
    <button @click="exportPDF" class="button export-button">Exportera PDF</button>

    <p v-if="isLoading" class="loading-text">Laddar bokningar...</p>
    <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>

    <div v-if="sortedBookings.length">
      <DoctorCard
        v-for="(booking, index) in sortedBookings"
        :key="booking.id"
        :booking="booking"
        :availableHours="booking.availableTimeOptions"
        @edit="() => editBooking(index)"
        @save="() => saveBooking(index)"
        @cancel="cancelEdit"
        @delete="() => deleteBooking(index)"
      />
    </div>

    <p v-else-if="!isLoading && !errorMessage" class="no-bookings-text">
      Inga bokningar tillgängliga.
    </p>

    <Toast v-if="toastMessage" :message="toastMessage" @close="toastMessage = ''" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import DoctorCard from '../components/DoctorCard.vue';
import Toast from '../components/Toast.vue';
import api from '../services/api';
import jsPDF from 'jspdf';

const router = useRouter();
const bookings = ref([]);
const isLoading = ref(false);
const errorMessage = ref('');
const toastMessage = ref('');
const search = ref('');
const doctorName = ref('');
const sortOrder = ref('asc');

const playSound = (type) => {
  const sounds = {
    success: "/sounds/success.mp3",
    error: "/sounds/error.mp3",
    info: "/sounds/info.mp3",
    logout: "/sounds/logout.mp3"
  };
  const audio = new Audio(sounds[type] || sounds.success);
  audio.volume = 0.7;
  audio.play().catch(() => {});
};

const fetchBookings = async () => {
  isLoading.value = true;
  try {
    const response = await api.getBookings();
    bookings.value = response.data.data.map(b => ({
      ...b,
      isEditing: false,
      availableTimeOptions: []
    }));
  } catch (err) {
    console.error('❌ Fel vid hämtning av bokningar:', err);
    errorMessage.value = 'Fel vid hämtning av bokningar';
  } finally {
    isLoading.value = false;
  }
};

const updateAvailableTimes = async (booking) => {
  const selected = new Date(booking.date);
  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);

  const isPastDate = selected < todayDate;
  const isToday = selected.toDateString() === todayDate.toDateString();
  const isWeekendDay = selected.getDay() === 0 || selected.getDay() === 6;

  if (isWeekendDay) {
    toastMessage.value = '❌ Det går inte att boka tider på helger.';
    booking.availableTimeOptions = [];
    return;
  }

  if (isPastDate) {
    toastMessage.value = '❌ Du kan inte boka ett datum som har passerat.';
    booking.availableTimeOptions = [];
    return;
  }

  try {
    const res = await api.getAvailableTimes(booking.date);
    let times = res.data.available;

    if (isToday) {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      times = times.filter(time => {
        const [hour, minute] = time.split(':').map(Number);
        return hour > currentHour || (hour === currentHour && minute > currentMinute);
      });
    }

    booking.availableTimeOptions = times;
  } catch (error) {
    toastMessage.value = '❌ Kunde inte hämta lediga tider.';
  }
};

const editBooking = index => {
  const booking = bookings.value[index];
  const now = new Date();
  const bookingDateTime = new Date(`${booking.date}T${booking.time}`);
  if (bookingDateTime <= now) {
    toastMessage.value = '⛔ Du kan inte redigera passerade tider.';
    playSound('error');
    return;
  }
  booking.isEditing = true;
  updateAvailableTimes(booking);
};

const saveBooking = async index => {
  const booking = bookings.value[index];
  try {
    await api.updateBooking(booking.id, {
      date: booking.date,
      time: booking.time,
      meetingLink: booking.meetingLink
    });
    booking.isEditing = false;
    toastMessage.value = 'Bokning uppdaterad!';
    playSound('success');
  } catch {
    toastMessage.value = 'Kunde inte uppdatera bokningen.';
    playSound('error');
  }
};

const cancelEdit = () => {
  fetchBookings();
  toastMessage.value = 'Redigering avbruten.';
  playSound('info');
};

const deleteBooking = async index => {
  const id = bookings.value[index].id;
  if (confirm('Vill du radera denna bokning?')) {
    try {
      await api.deleteBooking(id);
      bookings.value.splice(index, 1);
      toastMessage.value = 'Bokning raderad!';
      playSound('success');
    } catch {
      toastMessage.value = 'Kunde inte radera bokningen.';
      playSound('error');
    }
  }
};

const filteredBookings = computed(() =>
  bookings.value.filter(b =>
    b.name?.toLowerCase().includes(search.value.toLowerCase()) ||
    b.email?.toLowerCase().includes(search.value.toLowerCase())
  )
);

const sortedBookings = computed(() => {
  return [...filteredBookings.value].sort((a, b) => {
    const dA = new Date(`${a.date}T${a.time}`);
    const dB = new Date(`${b.date}T${b.time}`);
    return sortOrder.value === 'asc' ? dA - dB : dB - dA;
  });
});

const exportCSV = () => {
  const csv = [
    ['Namn', 'Telefon', 'E-post', 'Datum', 'Tid', 'Länk'],
    ...bookings.value.map(b => [b.name, b.phone, b.email, b.date, b.time, b.meetingLink])
  ].map(row => row.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'bokningar.csv';
  link.click();
};

const exportPDF = () => {
  const doc = new jsPDF();
  doc.setFontSize(14);
  doc.text('Bokningar', 10, 10);
  let y = 20;
  bookings.value.forEach(b => {
    const lines = [
      `Namn: ${b.name || 'Saknas'}`,
      `Telefon: ${b.phone || 'Saknas'}`,
      `E-post: ${b.email || 'Saknas'}`,
      `Datum: ${b.date || ''} kl. ${b.time || ''}`,
      `Länk: ${b.meetingLink || 'Ingen länk'}`,
      '-----------------------------'
    ];
    lines.forEach(line => { doc.text(line, 10, y); y += 8; });
    if (y > 270) { doc.addPage(); y = 20; }
  });
  doc.save('bokningar.pdf');
};

const logout = () => {
  localStorage.clear();
  playSound('logout');
  router.push('/doctor-login');
};

onMounted(() => {
  fetchBookings();
  const doctor = JSON.parse(localStorage.getItem('loggedInDoctor'));
  if (doctor?.name) doctorName.value = doctor.name;

  window.addEventListener('global-toast', e => {
    if (e.detail?.message) toastMessage.value = e.detail.message;
  });
});
</script>

<style scoped>
/* PAGE WRAPPER – Full glass layout */
.booking-container {
  max-width: 1100px;
 margin-top: 200px;
  padding: 40px;

  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(18px);
  border-radius: 28px;

  box-shadow:
    0 8px 32px rgba(0,0,0,0.25),
    inset 0 0 12px rgba(255,255,255,0.12);

  animation: fadeUp 0.7s ease;
  color: white; /* matchar chat-stil */
}

/* HEADER */
.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 30px;
}

.booking-title {
  font-size: 36px;
  font-weight: 800;
  text-shadow: 0 3px 12px rgba(0,0,0,0.25);
  color: white;
}

.doctor-name {
  font-size: 16px;
  opacity: 0.85;
}

/* LOGOUT BUTTON */
.logout-button {
  background: rgba(231, 76, 60, 0.9);
  padding: 12px 22px;
  border: none;
  border-radius: 12px;
  color: white;
  font-weight: 700;
  cursor: pointer;
  transition: 0.25s;
  box-shadow: 0 4px 14px rgba(0,0,0,0.2);
}
.logout-button:hover {
  background: rgba(192, 57, 43, 1);
  transform: translateY(-2px);
}

/* INPUTS */
.search-input,
.sort-select {
  width: 100%;
  padding: 16px;
  margin-bottom: 18px;
  font-size: 15px;

  border-radius: 12px;
  border: none;

  background: rgba(255,255,255,0.75);
  backdrop-filter: blur(8px);
  color: #2c3e50;

  box-shadow: inset 0 0 10px rgba(0,0,0,0.1);
}

/* EXPORT BUTTONS */
.export-button {
  background: rgba(142, 68, 173, 0.9);
  color: white;
  padding: 12px 20px;
  margin: 5px;
  border-radius: 12px;
  border: none;
  font-weight: 700;
  cursor: pointer;
  margin-bottom: 20px;
  transition: 0.25s;
  box-shadow: 0 4px 14px rgba(0,0,0,0.25);
}
.export-button:hover {
  background: rgba(113, 54, 138, 1);
  transform: translateY(-2px);
}

/* EMPTY STATE / LOADING */
.loading-text,
.error-text,
.no-bookings-text {
  text-align: center;
  margin-top: 20px;
  font-weight: 600;
  color: white;
  text-shadow: 0 2px 10px rgba(0,0,0,0.3);
}

/* RESPONSIVE DESIGN --------------------------------- */

/* Tablets */
@media (max-width: 900px) {
  .booking-container {
    padding: 30px;
  }
  .booking-title {
    font-size: 30px;
  }
}

/* Mobiles */
@media (max-width: 600px) {
  .booking-container {
    padding: 22px;
    margin: 70px 14px;
    border-radius: 22px;
  }

  .booking-title {
    text-align: center;
    font-size: 26px;
  }

  .logout-button,
  .export-button {
    width: 100%;
    padding: 14px;
  }

  .search-input,
  .sort-select {
    font-size: 14px;
  }
}

/* Smallest phones */
@media (max-width: 360px) {
  .booking-title {
    font-size: 22px;
  }
}

/* Animation */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(25px); }
  to { opacity: 1; transform: translateY(0); }
}

</style>
