<template>
  <footer class="footer">
    <div class="footer-container">
      <p>&copy; 2025 Vårdappen — All rights reserved.</p>
    </div>
  </footer>
</template>

<script setup>
</script>

<style scoped>
.footer {
  width: 100%;
  padding: 20px 0;
  margin-top: 50px;

  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);

  border-top: 1px solid rgba(255, 255, 255, 0.25);

  display: flex;
  justify-content: center;
}

.footer-container {
  text-align: center;
  font-size: 14px;
}

/* FORCE white text */
.footer-container p {
  color: #ffffff !important;
}
</style>

