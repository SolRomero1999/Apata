document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initFallingCards();
  initTrailerPlayer();
  initGalleryCarousel();
  initCopyEmail();
  initBackToTop();
  initScrollReveal();
  updateFooterYear();
});

function initMobileNav() {
  const toggleBtn = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");
  if (!toggleBtn || !nav) return;

  const closeMenu = () => {
    nav.classList.remove("is-open");
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.setAttribute("aria-label", "Abrir menú de navegación");
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
    toggleBtn.setAttribute(
      "aria-label",
      isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"
    );
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      closeMenu();
      toggleBtn.focus();
    }
  });
}

function initFallingCards() {
  const container = document.getElementById("timba-falling-cards");
  const section = document.getElementById("timba");
  if (!container || !section) return;

  const suits = ["copas", "espadas", "oros", "palos"];
  const allCards = [];

  // Cartas del 1 al 11 + los 12 (copas.png, espadas.png, oros.png, palos.png) = 48 cartas
  suits.forEach((suit) => {
    for (let num = 1; num <= 11; num += 1) {
      allCards.push(`assets/${num}${suit}.png`);
    }
    allCards.push(`assets/${suit}.png`);
  });

  // Generador pseudoaleatorio con semilla fija para distribuir las 48 cartas de manera equilibrada
  let seed = 4219;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = allCards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [allCards[i], allCards[j]] = [allCards[j], allCards[i]];
  }

  const minSize = 64;   // Tamaño mínimo actual
  const maxSize = 168;  // Cartas más grandes en primer plano
  const minOpacity = 0.18;
  const maxOpacity = 0.58;

  const updateFallDistance = () => {
    const fallDistance = Math.max(section.offsetHeight + 440, 1600);
    container.style.setProperty("--fall-y", `${fallDistance}px`);
  };

  const fragment = document.createDocumentFragment();

  allCards.forEach((src, index) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.loading = "lazy";
    img.className = "falling-card";

    // Curva variada de tamaños: muchas medianas/chicas y varias grandes destacadas
    const scaleFactor = Math.pow(rand(), 1.15);
    const width = Math.round(minSize + scaleFactor * (maxSize - minSize));
    const opacity = (minOpacity + scaleFactor * (maxOpacity - minOpacity)).toFixed(2);

    // Distribución horizontal uniforme con ligera variación orgánica
    const lane = ((index + 0.5) / allCards.length) * 94;
    const jitter = (rand() - 0.5) * 4;
    const leftPercent = Math.max(0.5, Math.min(94, lane + jitter));

    const duration = (15 + (1 - scaleFactor) * 12 + rand() * 5).toFixed(1);
    const delay = (-rand() * Number(duration)).toFixed(2);
    const rotStart = Math.round(-26 + rand() * 52);
    const rotEnd = rotStart + Math.round(-28 + rand() * 56);
    const driftX = Math.round(-36 + rand() * 72);

    img.style.left = `${leftPercent.toFixed(2)}%`;
    img.style.width = `${width}px`;
    img.style.zIndex = String(Math.round(scaleFactor * 20));
    img.style.animationDuration = `${duration}s`;
    img.style.animationDelay = `${delay}s`;
    img.style.setProperty("--card-opacity", opacity);
    img.style.setProperty("--rot-start", `${rotStart}deg`);
    img.style.setProperty("--rot-end", `${rotEnd}deg`);
    img.style.setProperty("--drift-x", `${driftX}px`);

    fragment.appendChild(img);
  });

  container.appendChild(fragment);
  updateFallDistance();
  window.addEventListener("resize", updateFallDistance);
}

function initTrailerPlayer() {
  const player = document.getElementById("trailer-player");
  const playBtn = document.getElementById("trailer-play-btn");
  const caption = document.getElementById("trailer-caption");
  if (!player || !playBtn) return;

  playBtn.addEventListener("click", () => {
    const youtubeId = (player.dataset.youtubeId || "").trim();

    if (!youtubeId) {
      if (caption) {
        caption.textContent =
          "Espacio reservado para el tráiler de YouTube. Agregá el ID del video en data-youtube-id dentro de index.html.";
      }
      return;
    }

    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1&rel=0`;
    iframe.title = "Tráiler oficial de Timba — Apata Games";
    iframe.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;

    player.innerHTML = "";
    player.appendChild(iframe);
  });
}

function initGalleryCarousel() {
  const carousel = document.getElementById("timba-gallery");
  const track = document.getElementById("gallery-track");
  const prevBtn = document.getElementById("gallery-prev");
  const nextBtn = document.getElementById("gallery-next");
  const captionEl = document.getElementById("gallery-caption");
  const counterEl = document.getElementById("gallery-counter");
  const thumbs = Array.from(document.querySelectorAll("#gallery-thumbs .gallery-thumb"));

  if (!carousel || !track || !prevBtn || !nextBtn) return;

  const slides = Array.from(track.querySelectorAll(".gallery-slide"));
  const total = slides.length;
  if (!total) return;

  let currentIndex = 0;

  const goToSlide = (index) => {
    currentIndex = (index + total) % total;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    const activeSlide = slides[currentIndex];
    if (captionEl && activeSlide) {
      captionEl.textContent = activeSlide.dataset.caption || "";
    }
    if (counterEl) {
      counterEl.textContent = `${currentIndex + 1} / ${total}`;
    }

    thumbs.forEach((thumb, idx) => {
      const isActive = idx === currentIndex;
      thumb.classList.toggle("is-active", isActive);
      thumb.setAttribute("aria-selected", String(isActive));
    });
  };

  prevBtn.addEventListener("click", () => goToSlide(currentIndex - 1));
  nextBtn.addEventListener("click", () => goToSlide(currentIndex + 1));

  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      const targetIndex = Number(thumb.dataset.index);
      if (!Number.isNaN(targetIndex)) {
        goToSlide(targetIndex);
      }
    });
  });

  carousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToSlide(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goToSlide(currentIndex + 1);
    }
  });

  // Soporte táctil (swipe) para dispositivos móviles
  let touchStartX = 0;
  track.addEventListener(
    "touchstart",
    (event) => {
      touchStartX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );

  track.addEventListener(
    "touchend",
    (event) => {
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 40) {
        goToSlide(deltaX > 0 ? currentIndex - 1 : currentIndex + 1);
      }
    },
    { passive: true }
  );

  goToSlide(0);
}

function initCopyEmail() {
  const copyBtn = document.getElementById("copy-email-btn");
  const feedback = document.getElementById("copy-feedback");
  if (!copyBtn || !feedback) return;

  let timerId;

  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email || "apatagames@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      feedback.textContent = "Correo copiado al portapapeles.";
    } catch {
      feedback.textContent = `Podés escribirnos a ${email}`;
    }

    window.clearTimeout(timerId);
    timerId = window.setTimeout(() => {
      feedback.textContent = "";
    }, 3000);
  });
}

function initBackToTop() {
  const backToTopBtn = document.getElementById("back-to-top-btn");
  if (!backToTopBtn) return;

  backToTopBtn.addEventListener("click", (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function initScrollReveal() {
  const targets = document.querySelectorAll(
    ".timba-showcase, .how-to-play-card, .mechanics-grid, .trailer-wrapper, .gallery-carousel, .team-card"
  );
  if (!targets.length || !("IntersectionObserver" in window)) return;

  targets.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

function updateFooterYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
