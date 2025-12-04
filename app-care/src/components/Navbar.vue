<template>
  <nav class="navbar">
    <div class="navbar-container">

      <!-- Desktop links -->
      <div class="nav-links" :class="{ hidden: !isScreenLarge }">
        <router-link to="/" class="nav-link">Hem</router-link>
        <router-link to="/about" class="nav-link">Om Oss</router-link>
        <router-link to="/support" class="nav-link">Kundsupport</router-link>
      </div>

      <!-- Hamburger menu -->
      <div class="hamburger" v-if="!isScreenLarge" @click="toggleMenu">
        <div :class="['line', { open: isMenuVisible }]"></div>
        <div :class="['line', { open: isMenuVisible }]"></div>
        <div :class="['line', { open: isMenuVisible }]"></div>
      </div>
    </div>

    <!-- Mobile menu dropdown -->
    <div class="mobile-menu" :class="{ show: isMenuVisible }">
      <router-link to="/" class="nav-link" @click="closeMenu">Hem</router-link>
      <router-link to="/about" class="nav-link" @click="closeMenu">Om Oss</router-link>
      <router-link to="/support" class="nav-link" @click="closeMenu">Kundsupport</router-link>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";

const isMenuVisible = ref(false);
const isScreenLarge = ref(window.innerWidth > 900);

const toggleMenu = () => (isMenuVisible.value = !isMenuVisible.value);
const closeMenu = () => (isMenuVisible.value = false);
const handleResize = () => {
  isScreenLarge.value = window.innerWidth > 900;
  if (isScreenLarge.value) isMenuVisible.value = false;
};

onMounted(() => window.addEventListener("resize", handleResize));
onBeforeUnmount(() => window.removeEventListener("resize", handleResize));
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  width: 100%;
  z-index: 100;

  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);

  border-bottom: 1px solid rgba(255, 255, 255, 0.25);
  padding: 12px 0;
}

.navbar-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* Desktop links */
.nav-links {
  display: flex;
  gap: 22px;
}

.nav-link {
  color: white;
  font-weight: 600;
  font-size: 17px;
  transition: 0.25s ease;
}

.nav-link:hover {
  opacity: 0.7;
}

/* Hamburger icon */
.hamburger {
  display: flex;
  flex-direction: column;
  gap: 5px;
  cursor: pointer;
}

.line {
  width: 28px;
  height: 3px;
  background: white;
  border-radius: 4px;
  transition: 0.3s;
}

.line.open:nth-child(1) {
  transform: translateY(8px) rotate(45deg);
}
.line.open:nth-child(2) {
  opacity: 0;
}
.line.open:nth-child(3) {
  transform: translateY(-8px) rotate(-45deg);
}

/* Mobile dropdown menu */
.mobile-menu {
  display: none;
  flex-direction: column;
  align-items: center;
  gap: 16px;

  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(12px);

  padding: 20px 0;
  width: 100%;
}

.mobile-menu.show {
  display: flex;
}

.hidden {
  display: none;
}
</style>
