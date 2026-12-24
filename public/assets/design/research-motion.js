"use strict";

function initializeResearchIllustration(row, preferences, options) {
  const frame = row.querySelector(".research-motion-frame");
  const svg = frame.querySelector(".research-overlay");
  const controls = row.querySelector(".motion-controls");
  const modes = controls.querySelectorAll("[data-mode]");
  const replay = controls.querySelector("[data-replay]");
  let motion = options.get("motion") !== "original";
  let visible = false;

  function update() {
    const show = motion && visible;
    svg.pauseAnimations();
    svg.toggleAttribute("data-visible", show);
    if (show) {
      // All three studies settle by 3.6s. Reduced motion shows that still frame.
      svg.setCurrentTime(preferences.matches ? 3.6 : 0);
      if (!preferences.matches) svg.unpauseAnimations();
    }
    for (const button of modes) {
      button.setAttribute("aria-pressed", String((button.dataset.mode === "motion") === motion));
    }
    replay.hidden = !motion || preferences.matches;
  }

  if (options.get("compare") === "1") {
    controls.hidden = false;
    for (const button of modes) {
      button.addEventListener("click", () => {
        motion = button.dataset.mode === "motion";
        update();
      });
    }
    replay.addEventListener("click", update);
  }

  const observer = new IntersectionObserver(([entry]) => {
    // Start on entry, and re-arm only after the illustration leaves completely.
    if (entry.intersectionRatio >= .5 && !visible) {
      visible = true;
      update();
    } else if (!entry.isIntersecting && visible) {
      visible = false;
      update();
    }
  }, { threshold: [0, .5] });
  preferences.addEventListener("change", update);
  update();
  frame.querySelector("img").decode().then(() => observer.observe(frame)).catch(() => {
    controls.hidden = true;
  });
}

function initializeResearchMotion() {
  if (!("IntersectionObserver" in window) || !SVGSVGElement.prototype.setCurrentTime) return;
  const preferences = matchMedia("(prefers-reduced-motion: reduce)");
  const options = new URLSearchParams(location.search);
  for (const scene of document.querySelectorAll(".research-overlay")) {
    const row = scene.closest(".research-area-row");
    initializeResearchIllustration(row, preferences, options);
  }
}

initializeResearchMotion();
