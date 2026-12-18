(function () {
  const root = document.getElementById("pourquoi");
  if (!root) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = root.querySelector(".why-hero");
  const spotlight = root.querySelector(".why-spotlight");
  const spotlightLabel = root.querySelector(".why-spotlight-label");
  const words = Array.from(root.querySelectorAll("[data-why-word]"));
  const panels = Array.from(root.querySelectorAll("[data-why-panel]"));
  let index = 0;
  let timer = 0;
  let spotlightOn = false;

  function placeSpotlight(word) {
    if (!hero || !spotlight || !word) return;
    const heroBox = hero.getBoundingClientRect();
    const wordBox = word.getBoundingClientRect();
    const x = wordBox.left + wordBox.width / 2 - heroBox.left;
    const y = wordBox.top + wordBox.height / 2 - heroBox.top;
    spotlight.style.setProperty("--sx", x + "px");
    spotlight.style.setProperty("--sy", y + "px");
    if (spotlightLabel) spotlightLabel.textContent = word.textContent.trim();
  }

  function openSpotlight(word) {
    placeSpotlight(word);
    spotlightOn = true;
    spotlight?.classList.add("is-on");
  }

  function closeSpotlight() {
    spotlightOn = false;
    spotlight?.classList.remove("is-on");
  }

  function show(next, opts) {
    index = (next + words.length) % words.length;
    words.forEach((word, i) => {
      const on = i === index;
      word.classList.toggle("is-on", on);
      word.setAttribute("aria-pressed", on ? "true" : "false");
    });
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
    });
    const active = words[index];
    if (opts?.spotlight !== false && active) openSpotlight(active);
  }

  function play() {
    if (reduce || words.length < 2) return;
    window.clearInterval(timer);
    timer = window.setInterval(() => show(index + 1), 3200);
  }

  words.forEach((word, i) => {
    word.addEventListener("click", () => {
      show(i);
      play();
    });
    word.addEventListener("pointerenter", () => {
      window.clearInterval(timer);
      show(i, { spotlight: true });
    });
    word.addEventListener("focus", () => {
      window.clearInterval(timer);
      show(i, { spotlight: true });
    });
  });

  const wordsWrap = root.querySelector(".why-words");
  wordsWrap?.addEventListener("pointerleave", () => {
    if (!reduce) closeSpotlight();
    play();
  });

  root.addEventListener("mouseenter", () => window.clearInterval(timer));
  root.addEventListener("mouseleave", () => {
    closeSpotlight();
    play();
  });
  root.addEventListener("focusin", () => window.clearInterval(timer));
  root.addEventListener("focusout", (event) => {
    if (root.contains(event.relatedTarget)) return;
    closeSpotlight();
    play();
  });

  window.addEventListener("resize", () => {
    if (spotlightOn) placeSpotlight(words[index]);
  }, { passive: true });

  show(0, { spotlight: !reduce });
  if (reduce) closeSpotlight();
  play();

  const meter = root.querySelector("[data-why-meter]");
  if (meter && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        meter.classList.add("is-live");
        observer.disconnect();
      });
    }, { threshold: 0.4 });
    observer.observe(meter);
  } else if (meter) {
    meter.classList.add("is-live");
  }
})();
