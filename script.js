// ==========================================================
// L7ATTA - script.js
// Coverflow t-shirt carousel + smooth scroll
// ==========================================================

(function () {
  "use strict";

  /* ---------- t-shirt image data ---------- */
  const SHIRTS = [
    { color: "#161616", name: "Black", label: "BLACK ED.", image: "assets/carousel/l7atta-black.jpg" },
    { color: "#f2ede2", name: "White", label: "WHITE ED.", image: "assets/carousel/l7atta-white.jpg" },
    { color: "#c8272a", name: "Red", label: "RED ED.", image: "assets/carousel/l7atta-red.jpg" },
    { color: "#0f4f99", name: "Blue", label: "BLUE ED.", image: "assets/carousel/l7atta-blue.jpg" },
    { color: "#164b2d", name: "Green", label: "GREEN ED.", image: "assets/carousel/l7atta-green.jpg" },
    { color: "#d8c09b", name: "Beige", label: "BEIGE ED.", image: "assets/carousel/l7atta-beige.jpg" },
  ];

  /* ---------- render carousel slides ---------- */
  const track = document.getElementById("carTrack");
  const dotsWrap = document.getElementById("carDots");

  SHIRTS.forEach((shirt, i) => {
    const slide = document.createElement("div");
    slide.className = "car-slide";
    slide.setAttribute("role", "listitem");
    slide.dataset.index = i;
    slide.style.setProperty("--shirt-color", shirt.color);
    slide.innerHTML = `
      <div class="tee-media">
        <img
          class="tee-img"
          src="${shirt.image}"
          alt="L7ATTA ${shirt.name} t-shirt"
          width="512"
          height="512"
          loading="${i === 0 ? "eager" : "lazy"}"
          decoding="async"
        >
      </div>
      <div class="tee-label">${shirt.label}</div>
      <div class="tee-name">${shirt.name}</div>
    `;
    track.appendChild(slide);

    const dot = document.createElement("button");
    dot.className = "car-dot";
    dot.type = "button";
    dot.style.setProperty("--dot-color", shirt.color);
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Show ${shirt.name}`);
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  const slides = Array.from(track.children);
  const dots = Array.from(dotsWrap.children);
  let current = 0;
  let autoplayId = null;
  const AUTOPLAY_MS = 4000;

  function render() {
    const n = slides.length;
    slides.forEach((slide, i) => {
      let pos = "far";
      if (i === current) pos = "active";
      else if (i === (current - 1 + n) % n) pos = "prev";
      else if (i === (current + 1) % n) pos = "next";
      slide.dataset.pos = pos;
    });
    dots.forEach((d, i) => d.setAttribute("aria-selected", i === current ? "true" : "false"));
  }

  function goTo(i) {
    const n = slides.length;
    current = ((i % n) + n) % n;
    render();
    restartAutoplay();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  document.getElementById("nextBtn").addEventListener("click", next);
  document.getElementById("prevBtn").addEventListener("click", prev);

  // Clicking a side slide jumps to it.
  track.addEventListener("click", (e) => {
    const slide = e.target.closest(".car-slide");
    if (!slide) return;
    const pos = slide.dataset.pos;
    if (pos === "prev") prev();
    if (pos === "next") next();
  });

  function startAutoplay() {
    autoplayId = setInterval(next, AUTOPLAY_MS);
  }

  function restartAutoplay() {
    clearInterval(autoplayId);
    startAutoplay();
  }

  // Pause on hover / focus for accessibility and UX.
  const carouselWrap = document.querySelector(".carousel-wrap");
  carouselWrap.addEventListener("mouseenter", () => clearInterval(autoplayId));
  carouselWrap.addEventListener("mouseleave", startAutoplay);

  /* ---------- swipe support (touch) ---------- */
  let touchStartX = null;
  track.addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0].clientX;
    clearInterval(autoplayId);
  }, { passive: true });

  track.addEventListener("touchend", (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (dx > 40) prev();
    else if (dx < -40) next();
    touchStartX = null;
    startAutoplay();
  }, { passive: true });

  /* ---------- keyboard arrows when carousel focused ---------- */
  carouselWrap.setAttribute("tabindex", "0");
  carouselWrap.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") next();
    if (e.key === "ArrowRight") prev();
  });

  render();
  startAutoplay();
})();
