<template>
  <div class="support-wrapper">

    <div class="chat-container">

      <h1>Kundsupport</h1>
      <p class="subtitle">Hur kan vi hjälpa dig idag?</p>

      <div class="chat-box" ref="chatBox">
        <div
          v-for="(message, index) in chatMessages"
          :key="index"
          class="message"
          :class="message.sender"
        >
          <p>{{ message.text }}</p>
        </div>
      </div>

      <div class="input-area">
        <input
          v-model="newMessage"
          @keyup.enter="sendMessage"
          placeholder="Skriv ett meddelande..."
          class="chat-input"
        />

        <button @click="sendMessage" class="send-btn">➤</button>
      </div>

      <button @click="clearChat" class="clear-btn">🗑 Rensa chatten</button>

    </div>

  </div>
</template>


<script setup>
import { ref, onMounted, nextTick } from 'vue';

const chatMessages = ref([]);
const newMessage = ref("");
const chatBox = ref(null);

const STORAGE_KEY = "chat_messages";
const API_BASE = import.meta.env.VITE_API_URL || "";

onMounted(() => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) chatMessages.value = JSON.parse(saved);
});

const sendMessage = async () => {
  const message = newMessage.value.trim();
  if (!message) return;

  chatMessages.value.push({ sender: 'user', text: message });
  newMessage.value = "";

  await nextTick(() => chatBox.value.scrollTop = chatBox.value.scrollHeight);

  try {
    const res = await fetch(`${API_BASE}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });

    const data = await res.json();
    chatMessages.value.push({
      sender: "chatgpt",
      text: data?.response || "⚠️ Ingen respons."
    });
  } catch (err) {
    chatMessages.value.push({
      sender: "chatgpt",
      text: "⚠️ Något gick fel. Försök igen senare."
    });
  }

  await nextTick(() => chatBox.value.scrollTop = chatBox.value.scrollHeight);
};

const clearChat = () => {
  chatMessages.value = [];
  localStorage.removeItem(STORAGE_KEY);
};
</script>


<style scoped>
/* WRAPPER — full width, centrerad, responsiv */

.support-wrapper {
  min-height: calc(100vh - 140px);

  display: flex;
  justify-content: stretch;   /* <-- Fixa detta */
  align-items: flex-start;    /* <-- eller center om du vill */

  width: 50vw !important;
  max-width: 50vw !important;

  margin: 0 !important;

  padding: 200px 0;            /* <-- ta bort sid-padding så bredden inte begränsas */
}


/* CHAT CONTAINER — bred, snygg, glas-effekt */
.chat-container {
  max-width: 1400px !important; /* ändra till vilken bredd du vill */
  width: 150% !important;
  padding: 55px 50px;

  background: rgba(255, 255, 255, 0.17);
  backdrop-filter: blur(18px);
  border-radius: 28px;

  box-shadow:
    0 12px 32px rgba(0,0,0,0.25),
    inset 0 0 12px rgba(255,255,255,0.12);

  text-align: center;
  animation: fadeUp 0.7s ease;
}

/* TITLES */
h1 {
  font-size: 42px;
  font-weight: 800;
  color: white;
  text-shadow: 0 3px 12px rgba(0,0,0,0.25);
}

.subtitle {
  margin-bottom: 30px;
  color: rgba(255,255,255,0.95);
  font-size: 18px;
}

/* CHAT BOX */
.chat-box {
  height: 600px;
  overflow-y: auto;
  padding: 20px;

  background: rgba(255,255,255,0.55);
  border-radius: 20px;
  backdrop-filter: blur(12px);
  box-shadow: inset 0 0 14px rgba(0,0,0,0.12);

  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* MESSAGE BUBBLES */
.message {
  max-width: 80%;
  padding: 14px 20px;
  border-radius: 18px;
  font-size: 17px;
  line-height: 1.5;
  animation: fadeIn 0.3s ease;
}

.user {
  align-self: flex-end;
  background: #2ecc71;
  color: white;
}

.chatgpt {
  align-self: flex-start;
  background: rgba(255,255,255,0.9);
  color: #2c3e50;
}

/* INPUT AREA */
.input-area {
  display: flex;
  gap: 12px;
  margin-top: 22px;
}

.chat-input {
  flex: 1;
  padding: 16px;
  border-radius: 14px;
  border: none;

  background: rgba(255,255,255,0.75);
  backdrop-filter: blur(6px);

  font-size: 17px;
  box-shadow: inset 0 0 8px rgba(0,0,0,0.12);
}

/* SEND BUTTON */
.send-btn {
  padding: 0 28px;
  font-size: 26px;
  border-radius: 14px;
  border: none;

  color: white;
  cursor: pointer;
  background: rgba(46, 204, 113, 0.8);
  backdrop-filter: blur(6px);

  transition: 0.25s ease;
  box-shadow: 0 3px 12px rgba(0,0,0,0.18);
}

.send-btn:hover {
  background: rgba(46, 204, 113, 1);
  transform: translateY(-2px);
}

/* CLEAR BUTTON */
.clear-btn {
  width: 100%;
  margin-top: 16px;
  padding: 14px;

  background: #c0392b;
  border-radius: 12px;
  border: none;
  color: white;

  font-weight: 700;
  cursor: pointer;
}

.clear-btn:hover {
  background: #e74c3c;
}

/* -------------------------------------------
   RESPONSIVITET — fungerar på ALLA enheter
-------------------------------------------- */

/* Tablets (max 900px) */
@media (max-width: 900px) {
  .chat-container {
    max-width: 720px;
    padding: 40px 35px;
  }

  .chat-box {
    height: 520px;
  }

  h1 {
    font-size: 36px;
  }
}

/* Mobiler (max 600px) */
@media (max-width: 600px) {
  .support-wrapper {
    padding: 20px 15px;
  }

  .chat-container {
    padding: 30px 20px;
    border-radius: 22px;
    max-width: 100%;
  }

  h1 {
    font-size: 30px;
  }

  .chat-box {
    height: 420px;
    padding: 14px;
  }

  .message {
    font-size: 15px;
    padding: 12px 14px;
    max-width: 95%;
  }

  .chat-input {
    padding: 14px;
    font-size: 15px;
  }

  .send-btn {
    padding: 0 20px;
    font-size: 20px;
  }
}

/* Minsta mobiler (max 360px) */
@media (max-width: 360px) {
  .chat-container {
    padding: 20px 15px;
    border-radius: 16px;
  }

  h1 {
    font-size: 26px;
  }

  .chat-box {
    height: 350px;
  }

  .input-area {
    gap: 6px;
  }

  .send-btn {
    padding: 0 14px;
    font-size: 18px;
  }
}

/* ANIMATIONS */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(25px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
