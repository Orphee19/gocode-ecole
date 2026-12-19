(function () {
  function atelierHref(toolId, opts) {
    const prefix = opts && opts.lms ? "" : "cours/";
    return prefix + "atelier.html?tool=" + encodeURIComponent(toolId);
  }

  function chipHtml(tool, href) {
    const ink = tool.ink || "#fff";
    return (
      '<a class="tool-chip" href="' + href + '">' +
        '<span class="tool-chip-mark" style="background:' + tool.tone + ";color:" + ink + '">' + tool.mark + "</span>" +
        "<span>" + tool.name + "</span>" +
        '<small>Ouvrir</small>' +
      "</a>"
    );
  }

  function render(host, courseId, opts) {
    if (!host || !window.GOCODE_TOOLS) return;
    const list = window.GOCODE_TOOLS.listFor(courseId);
    const title = (opts && opts.title) || "Les outils du programme.";
    const lede = (opts && opts.lede) || "Chaque outil s’ouvre dans l’atelier GocodE : vous pratiquez ici, sans installer 20 logiciels.";
    host.innerHTML =
      '<p class="eyebrow">Vos outils</p>' +
      "<h2>" + title + "</h2>" +
      "<p class=\"tools-lede\">" + lede + "</p>" +
      '<div class="tools-chips" role="list">' +
        list.map((tool) => chipHtml(tool, atelierHref(tool.id, opts))).join("") +
      "</div>";
  }

  window.GocodEToolsUI = { render, atelierHref };
})();
