<template>
  <div class="about-wrapper">
    <!-- HERO SECTION -->
    <section class="about-hero">
      <h1>🌿 Om Vårdappen</h1>
      <p class="subtitle">
        Digital vård som gör skillnad — trygg, snabb och alltid nära.
      </p>
    </section>

    <!-- CONTENT CARD -->
    <section class="about-card">
      <div class="about-image">
        <img src="/about-illustration.png" alt="Vårdillustration" />
      </div>

      <div class="about-text">
        <h2>Vilka vi är</h2>
        <p>
          Vårdappen är en modern digital vårdtjänst som ger dig direkt tillgång
          till legitimerade läkare via videosamtal — var du än befinner dig.
        </p>

        <h2>Vårt uppdrag</h2>
        <p>
          Vi strävar efter att göra vården mer tillgänglig genom säkra,
          tydliga och användarvänliga digitala lösningar.
        </p>

        <h2>Varför välja oss?</h2>
        <ul>
          <li>✔ Snabb kontakt med läkare</li>
          <li>✔ Säker videoteknik</li>
          <li>✔ Inga köer eller väntetider</li>
          <li>✔ Fungerar på alla enheter</li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* WRAPPER – more centered vertically + horizontal space */
.about-wrapper {
  max-width: 1100px;
  margin: 160px auto 100px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* HERO SECTION */
.about-hero {
  text-align: center;
  margin-bottom: 50px;
  animation: fadeIn 0.7s ease-in-out;
}

.about-hero h1 {
  font-size: 40px;
  font-weight: 800;
  color: white; /* MUCH nicer on your gradient background */
  text-shadow: 0 3px 10px rgba(0, 0, 0, 0.25);
}

.subtitle {
  font-size: 20px;
  color: white;
  opacity: 0.95;
  margin-top: 8px;
}

/* GLASS CARD */
.about-card {
  display: flex;
  gap: 35px;

  padding: 45px;
  width: 100%;

  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);

  border-radius: 22px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.15);

  animation: fadeUp 0.7s ease;
}

/* IMAGE */
.about-image {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.about-image img {
  width: 75%;
  max-width: 350px;
  filter: drop-shadow(0 6px 16px rgba(0, 0, 0, 0.15));
}

/* TEXT SECTION */
.about-text {
  flex: 2;
}

.about-text h2 {
  font-size: 24px;
  color: #0f6ab7;
  margin-top: 18px;
  margin-bottom: 8px;
}

.about-text p {
  font-size: 17px;
  color: #183046;
  line-height: 1.65;
}

.about-text ul {
  margin-top: 12px;
  padding-left: 0;
  list-style: none;
}

.about-text ul li {
  margin: 6px 0;
  font-size: 17px;
  color: #183046;
}

/* RESPONSIVE */
@media (max-width: 900px) {
  .about-card {
    flex-direction: column;
    text-align: center;
    padding: 35px;
  }

  .about-image img {
    width: 65%;
  }

  .about-hero h1 {
    font-size: 32px;
  }
}

@media (max-width: 600px) {
  .about-card {
    padding: 25px;
  }

  .about-hero h1 {
    font-size: 28px;
  }

  .about-text h2 {
    font-size: 20px;
  }

  .about-image img {
    width: 70%;
  }
}

/* ANIMATIONS */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
