const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }
  },
  { threshold: 0.18 }
);

document
  .querySelectorAll(".section, .hero, .book-hero, .trust-strip")
  .forEach((node) => {
    node.classList.add("reveal");
    observer.observe(node);
  });

const stickyHeader = document.querySelector(".modern-redesign .site-header");

document.querySelectorAll("[data-current-year]").forEach((node) => {
  node.textContent = new Date().getFullYear();
});

const testimonialAudioElements = [
  ...document.querySelectorAll(
    ".testimonial-audio audio, .audio-testimonial-grid audio"
  ),
];

const formatAudioTime = (seconds) => {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
};

testimonialAudioElements.forEach((audio, index) => {
  audio.classList.add("audio-player-source");

  const player = document.createElement("div");
  player.className = "brand-audio-player";

  const playButton = document.createElement("button");
  playButton.className = "audio-play-button";
  playButton.type = "button";
  playButton.setAttribute("aria-label", `Reproducir testimonio ${index + 1}`);

  const progress = document.createElement("input");
  progress.className = "audio-progress";
  progress.type = "range";
  progress.min = "0";
  progress.max = "1000";
  progress.value = "0";
  progress.setAttribute("aria-label", `Progreso del testimonio ${index + 1}`);

  const time = document.createElement("output");
  time.className = "audio-time";
  time.textContent = "0:00 / 0:00";

  player.append(playButton, progress, time);
  audio.insertAdjacentElement("afterend", player);

  const syncAudioPlayer = () => {
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    const value = duration ? (audio.currentTime / duration) * 1000 : 0;
    progress.value = String(value);
    progress.style.setProperty("--audio-progress", `${value / 10}%`);
    time.textContent = `${formatAudioTime(audio.currentTime)} / ${formatAudioTime(duration)}`;
  };

  playButton.addEventListener("click", () => {
    if (audio.paused) {
      testimonialAudioElements.forEach((otherAudio) => {
        if (otherAudio !== audio) otherAudio.pause();
      });
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  });

  progress.addEventListener("input", () => {
    if (!Number.isFinite(audio.duration)) return;
    audio.currentTime = (Number(progress.value) / 1000) * audio.duration;
    syncAudioPlayer();
  });

  audio.addEventListener("loadedmetadata", syncAudioPlayer);
  audio.addEventListener("timeupdate", syncAudioPlayer);
  audio.addEventListener("play", () => {
    playButton.classList.add("is-playing");
    playButton.setAttribute("aria-label", `Pausar testimonio ${index + 1}`);
  });
  audio.addEventListener("pause", () => {
    playButton.classList.remove("is-playing");
    playButton.setAttribute("aria-label", `Reproducir testimonio ${index + 1}`);
  });
  audio.addEventListener("ended", syncAudioPlayer);
  syncAudioPlayer();
});

if (stickyHeader) {
  const updateHeaderAppearance = () => {
    stickyHeader.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  updateHeaderAppearance();
  window.addEventListener("scroll", updateHeaderAppearance, { passive: true });
}

const courseParallaxSections = [
  ...document.querySelectorAll(".upcoming-course-feature"),
];
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

if (courseParallaxSections.length) {
  let parallaxFrameRequested = false;

  const updateCourseParallax = () => {
    const viewportHeight = window.innerHeight;
    const maxOffset = prefersReducedMotion
      ? 8
      : window.innerWidth <= 720
        ? 12
        : 100;

    courseParallaxSections.forEach((section) => {
      const rect = section.getBoundingClientRect();

      if (rect.bottom < 0 || rect.top > viewportHeight) return;

      const progress = (viewportHeight - rect.top) / (viewportHeight + rect.height);
      const offset = (progress - 0.5) * maxOffset * 2;
      section.style.setProperty(
        "--course-parallax-y",
        `${Math.max(-maxOffset, Math.min(maxOffset, offset)).toFixed(1)}px`
      );
    });

    parallaxFrameRequested = false;
  };

  const requestCourseParallaxUpdate = () => {
    if (parallaxFrameRequested) return;
    parallaxFrameRequested = true;
    window.requestAnimationFrame(updateCourseParallax);
  };

  requestCourseParallaxUpdate();
  window.addEventListener("scroll", requestCourseParallaxUpdate, { passive: true });
  window.addEventListener("resize", requestCourseParallaxUpdate);
}

document.querySelectorAll("[data-slider]").forEach((slider) => {
  const track = slider.querySelector("[data-slider-track]");
  const slides = [...track.children];
  const prev = slider.querySelector("[data-slider-prev]");
  const next = slider.querySelector("[data-slider-next]");
  let index = 0;

  const render = () => {
    track.style.transform = `translateX(-${index * 100}%)`;
  };

  prev?.addEventListener("click", () => {
    index = (index - 1 + slides.length) % slides.length;
    render();
  });

  next?.addEventListener("click", () => {
    index = (index + 1) % slides.length;
    render();
  });
});

const paypalCheckoutForm = document.querySelector("form.checkout-form");

if (paypalCheckoutForm) {
  const bumpToggle = paypalCheckoutForm.querySelector("[data-order-bump]");
  const totalNode = paypalCheckoutForm.querySelector("[data-checkout-total]");
  const bookOnlyUrl = paypalCheckoutForm.dataset.paypalBookOnly;
  const bookWithBumpUrl = paypalCheckoutForm.dataset.paypalBookBump;

  const renderCheckoutTotal = () => {
    if (!totalNode || !bumpToggle) return;
    totalNode.textContent = bumpToggle.checked ? "34 EUR" : "7 EUR";
  };

  renderCheckoutTotal();
  bumpToggle?.addEventListener("change", renderCheckoutTotal);

  paypalCheckoutForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const paypalUrl = bumpToggle?.checked ? bookWithBumpUrl : bookOnlyUrl;

    if (!paypalUrl || paypalUrl === "https://www.paypal.com/") {
      window.alert(
        "Falta configurar el enlace de PayPal. Añade los dos links en libro.html antes de publicar."
      );
      return;
    }

    window.location.href = paypalUrl;
  });
}

document.querySelectorAll("[data-paypal-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    const href = link.getAttribute("href");

    if (!href || href === "https://www.paypal.com/") {
      event.preventDefault();
      const label = link.dataset.paypalLabel || "este pago";
      window.alert(
        `Falta configurar el enlace de PayPal para ${label}. Pega el link real en index.html antes de publicar.`
      );
    }
  });
});
