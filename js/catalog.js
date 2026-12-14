(function () {
  const grid = document.getElementById("course-grid");
  const search = document.getElementById("course-search");
  const count = document.getElementById("catalog-count");
  const chips = Array.from(document.querySelectorAll(".chip[data-filter]"));
  if (!grid || !search || !chips.length) return;

  let filter = "all";

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function render() {
    const query = normalize(search.value.trim());
    let visible = 0;
    grid.querySelectorAll(".course-card").forEach((card) => {
      const tags = normalize(card.dataset.tags || "");
      const title = normalize(card.dataset.title || card.textContent);
      const matchFilter = filter === "all" || tags.includes(filter);
      const matchQuery = !query || title.includes(query) || tags.includes(query);
      const show = matchFilter && matchQuery;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (count) {
      count.textContent = visible + " formation" + (visible > 1 ? "s" : "") + " correspondant à votre sélection";
    }
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      filter = chip.dataset.filter || "all";
      chips.forEach((item) => item.setAttribute("aria-pressed", item === chip ? "true" : "false"));
      render();
    });
  });

  search.addEventListener("input", render);
  render();
})();
