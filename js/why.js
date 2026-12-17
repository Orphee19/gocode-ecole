(function () {
  const root = document.getElementById("pourquoi");
  if (!root) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const words = Array.from(root.querySelectorAll("[data-why-word]"));
  const panels = Array.from(root.querySelectorAll("[data-why-panel]"));
  let index = 0;
  let timer = 0;

  function show(next) {
    index = (next + words.length) % words.length;
    words.forEach((word, i) => {
      const on = i === index;
      word.classList.toggle("is-on", on);
      word.setAttribute("aria-pressed", on ? "true" : "false");
    });
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
    });
  }

  function play() {
    if (reduce || words.length < 2) return;
    window.clearInterval(timer);
    timer = window.setInterval(() => show(index + 1), 2800);
  }

  words.forEach((word, i) => {
    word.addEventListener("click", () => {
      show(i);
      play();
    });
  });

  root.addEventListener("mouseenter", () => window.clearInterval(timer));
  root.addEventListener("mouseleave", play);
  root.addEventListener("focusin", () => window.clearInterval(timer));
  root.addEventListener("focusout", play);

  show(0);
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
