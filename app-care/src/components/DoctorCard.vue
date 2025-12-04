<template>
  <div class="doctor-card">

    <!-- LÄS-LÄGE -->
    <template v-if="!booking.isEditing">
      <p><strong>👤 Namn:</strong> {{ booking.name || 'Saknas' }}</p>
      <p><strong>📞 Mobil:</strong> {{ booking.phone || 'Saknas' }}</p>
      <p><strong>✉️ E-post:</strong> {{ booking.email || 'Saknas' }}</p>
      <p><strong>🗖 Datum:</strong> {{ formattedDate }} kl. {{ booking.time || 'okänt' }}</p>

      <p><strong>🔗 Länk:</strong>
        <a 
          v-if="booking.meetingLink"
          :href="booking.meetingLink"
          target="_blank"
          class="meeting-link"
        >
          {{ booking.meetingLink }}
        </a>
        <span v-else>Saknas</span>
      </p>

      <div class="button-row">
        <button @click="$emit('edit')" class="btn edit">✏️ Redigera</button>
        <button @click="$emit('delete')" class="btn delete">🗑 Radera</button>
      </div>
    </template>

    <!-- REDIGERINGSLÄGE -->
    <template v-else>
      <input
        type="date"
        v-model="booking.date"
        class="edit-input"
        :min="today"
        @input="preventWeekend"
      />

      <select v-model="booking.time" class="edit-input">
        <option
          v-for="hour in filteredAvailableHours"
          :key="hour"
          :value="hour"
        >
          {{ hour }}
        </option>
      </select>

      <div class="button-row">
        <button @click="$emit('save')" class="btn save">📏 Spara</button>
        <button @click="$emit('cancel')" class="btn cancel">❌ Avbryt</button>
      </div>
    </template>

  </div>
</template>

<script setup>
import { computed, watch, ref } from 'vue'

const props = defineProps(['booking'])
defineEmits(['edit', 'save', 'cancel', 'delete'])

const availableHours = ref([])
const today = new Date().toISOString().split('T')[0]

const formattedDate = computed(() => {
  if (!props.booking.date) return 'Okänd'
  return new Date(props.booking.date).toLocaleDateString('sv-SE')
})

const preventWeekend = event => {
  const selectedDay = new Date(event.target.value).getDay()
  if (selectedDay === 0 || selectedDay === 6) {
    event.target.value = ''
    props.booking.date = ''
    window.dispatchEvent(new CustomEvent('global-toast', {
      detail: { message: '❌ Du kan inte boka på helger.', type: 'error' }
    }))
  }
}

const filteredAvailableHours = computed(() => {
  const selectedDate = props.booking.date
  if (!selectedDate) return []

  const todayDate = new Date()
  const selected = new Date(selectedDate)
  const isToday = selected.toDateString() === todayDate.toDateString()

  if (!isToday) return availableHours.value

  const now = new Date()
  return availableHours.value.filter(time => {
    const [hour, minute] = time.split(':').map(Number)
    return hour > now.getHours() || (hour === now.getHours() && minute > now.getMinutes())
  })
})
</script>

<style scoped>
.doctor-card {
  width: 100%;
  padding: 28px;
  margin-bottom: 22px;

  background: rgba(255,255,255,0.18);
  backdrop-filter: blur(16px);
  border-radius: 22px;

  box-shadow: 0 10px 28px rgba(0,0,0,0.18);
  color: white;

  animation: fadeUp 0.5s ease;
}

.doctor-card p {
  font-size: 17px;
  margin: 6px 0;
}

.meeting-link {
  color: #0077ff;
  word-break: break-all;
  font-weight: bold;
}

/* BUTTONS */
.button-row {
  
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 18px;
}

.btn {
  padding: 12px 18px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  font-weight: 700;
  transition: 0.25s ease;
  color: white;
}

.btn.edit     { background: #e67e22cc; }
.btn.delete   { background: #e74c3ccc; }
.btn.save     { background: #2ecc71cc; }
.btn.cancel   { background: #95a5a6cc; }

.btn:hover {
  transform: translateY(-2px);
  filter: brightness(1.15);
}

.edit-input {
  width: 100%;
  padding: 14px;
  border-radius: 12px;
  border: none;

  background: rgba(255,255,255,0.40);
  color: #1b1b1b;
  margin-top: 12px;
}

@media (max-width: 600px) {
  .doctor-card {
    padding: 20px;
  }
  .button-row {
    flex-direction: column;
  }
}
</style>
