"use strict";

function initializeMenu() {
  const menu = document.querySelector(".menu");
  const nav = document.querySelector("#primary-nav");

  function closeMenu() {
    menu.setAttribute("aria-expanded", "false");
  }

  menu.hidden = false;
  menu.addEventListener("click", () => {
    menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
  });
  nav.addEventListener("click", closeMenu);
  window.matchMedia("(max-width: 900px)").addEventListener("change", closeMenu);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menu.focus();
    }
  });
}

function markVisibleOnce(selector) {
  const elements = document.querySelectorAll(selector);
  if (!elements.length || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("entered");
        observer.unobserve(entry.target);
      }
    }
  });
  for (const element of elements) {
    observer.observe(element);
  }
}

function initializePublicationMotion(reducedMotion) {
  const controls = document.querySelector(".publications-page .filter-options");
  if (!controls) return;
  const list = document.querySelector(".publication-list");
  let selected;
  let animations = [];

  function stopAnimations() {
    for (const animation of animations) animation.cancel();
    animations = [];
  }

  function showSelection(animate) {
    // The button's filter handler has already updated the accessible selection and visible rows.
    const next = controls.querySelector('[aria-pressed="true"]');
    if (next === selected) return;
    selected = next;
    stopAnimations();
    if (!animate || reducedMotion.matches || !Element.prototype.animate) return;
    const visible = list.querySelectorAll(".publication-item:not([hidden])");
    const firstRows = Array.from(visible).slice(0, 3);
    animations = firstRows.map((row, index) => row.animate([
      { opacity: 0.68, transform: "translateY(6px)" },
      { opacity: 1, transform: "translateY(0)" },
    ], { duration: 260, delay: index * 35, easing: "ease-out", fill: "backwards" }));
  }

  controls.addEventListener("click", () => showSelection(true));
  reducedMotion.addEventListener("change", stopAnimations);
  // The shared filters populate their initial URL state before this listener.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => showSelection(false), { once: true });
  } else {
    showSelection(false);
  }
}

function progressFraction(value) {
  return Math.max(0, Math.min(1, value));
}

function updateIllustrationLifts(illustrations, downTravel, headerHeight, reduceMotion) {
  const viewport = window.innerHeight;
  const fullTravel = Math.max(260, Math.min(440, (viewport - headerHeight) * 0.48));
  for (const art of illustrations) {
    const { image } = art;
    const frame = image.parentElement;
    const box = frame.getBoundingClientRect();
    if (reduceMotion || box.bottom <= headerHeight ||
        (box.top >= viewport && image.getBoundingClientRect().top >= viewport)) {
      if (art.progress > 0) {
        art.progress = 0;
        image.classList.remove("lifted");
        image.style.removeProperty("--lift-progress");
      }
      continue;
    }

    // Count only the part of a downward scroll for which the artwork is in view.
    const entryTop = viewport - box.height * 0.3;
    const distanceInView = entryTop - box.top;
    const visibleTravel = Math.min(downTravel, distanceInView);
    if (visibleTravel <= 0 || art.progress >= 1) continue;
    let next = Math.min(1, art.progress + visibleTravel / fullTravel);
    if (frame.classList.contains("research-figure")) {
      // Spread the lift across the row's passage, up to its center reaching the header.
      const exitTop = headerHeight - box.height / 2;
      const pass = progressFraction(distanceInView / Math.max(1, entryTop - exitTop));
      next = Math.min(next, pass * pass * (3 - 2 * pass));
    }
    if (next <= art.progress) continue;
    art.progress = next;
    image.style.setProperty("--lift-progress", art.progress.toFixed(5));
    image.classList.add("lifted");
  }
}

function nearestHighlight(rows, headerHeight) {
  const readingLine = window.innerHeight * 0.52;
  let nearest = null;
  let distance = Infinity;
  for (const row of rows) {
    const box = row.getBoundingClientRect();
    const delta = Math.abs(box.top + box.height / 2 - readingLine);
    if (box.bottom > headerHeight && box.top < window.innerHeight && delta < distance) {
      nearest = row;
      distance = delta;
    }
  }
  return nearest;
}

function initializeHomeMotion() {
  const campus = document.querySelector(".campus-stage img");
  if (!campus) return null;

  const hero = campus.closest(".hero");
  const newsRows = document.querySelectorAll(".news-list li");
  let currentRow = null;

  function updateHome(headerHeight, reduceMotion) {
    const nextRow = nearestHighlight(newsRows, headerHeight);
    if (nextRow !== currentRow) {
      currentRow?.classList.remove("in-view");
      nextRow?.classList.add("in-view");
      currentRow = nextRow;
    }
    if (reduceMotion) return;
    const bounds = hero.getBoundingClientRect();
    const leavingHero = progressFraction((headerHeight - bounds.top) / bounds.height);
    hero.style.setProperty("--hero-progress", leavingHero.toFixed(4));
  }

  if (new URLSearchParams(window.location.search).get("ecc") === "original") {
    campus.src = new URL("ecc-original-linework.webp", campus.src).href;
    campus.alt = "Line drawing of two roofs framing the glass-lined central walkway of the Ewha Campus Complex.";
  }
  return updateHome;
}

function initializeReadingProgress(header, updateHome, reducedMotion) {
  const illustrations = Array.from(
    document.querySelectorAll(".campus-drawing img, .area-list .research-mark, .area-illustration, .contact-art img"),
    image => ({ image, progress: 0 })
  );
  let previousY = Math.max(0, window.scrollY);
  let frame = 0;

  function draw() {
    frame = 0;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const y = Math.max(0, Math.min(window.scrollY, total));
    const downTravel = Math.max(0, y - previousY);
    previousY = y;
    header.style.setProperty("--reading-progress", total > 0 ? y / total : 0);
    const headerHeight = header.offsetHeight;
    if (updateHome) updateHome(headerHeight, reducedMotion.matches);
    updateIllustrationLifts(illustrations, downTravel, headerHeight, reducedMotion.matches);
  }

  function queueDrawing() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  window.addEventListener("scroll", queueDrawing, { passive: true });
  window.addEventListener("resize", queueDrawing);
  window.addEventListener("load", queueDrawing);
  reducedMotion.addEventListener("change", queueDrawing);
  if ("ResizeObserver" in window) {
    // Filtering the publication list can change the scroll range without a scroll event.
    new ResizeObserver(queueDrawing).observe(document.querySelector("main"));
  }
  draw();
}

function initializeDesign() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  initializeMenu();
  markVisibleOnce(".area-list li, .news-list li, .people-section .person-card");
  initializePublicationMotion(reducedMotion);
  const updateHome = initializeHomeMotion();
  initializeReadingProgress(document.querySelector(".masthead"), updateHome, reducedMotion);
}

initializeDesign();
