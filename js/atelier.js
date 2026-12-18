(function () {
  const api = window.GocodEApi;
  const codeBox = document.getElementById("atelier-code");
  const processBox = document.getElementById("atelier-process");
  const editor = document.getElementById("code-editor");
  const lines = document.getElementById("atelier-lines");
  const preview = document.getElementById("preview");
  const status = document.getElementById("atelier-status");
  const tip = document.getElementById("code-def-tip");
  let learner = null;

  const DEFS = {
    fr: {
      html: "Balise racine du document HTML.",
      head: "En-tête : titre, liens CSS, meta.",
      body: "Contenu visible de la page.",
      h1: "Titre principal de la page (un seul recommandé).",
      h2: "Sous-titre de section.",
      h3: "Titre de sous-section.",
      p: "Paragraphe de texte.",
      a: "Lien hypertexte (attribut href).",
      button: "Bouton cliquable.",
      div: "Conteneur générique sans sens sémantique.",
      span: "Petit fragment de texte en ligne.",
      img: "Image (attributs src et alt).",
      ul: "Liste à puces.",
      ol: "Liste numérotée.",
      li: "Élément d’une liste.",
      input: "Champ de saisie.",
      form: "Formulaire à envoyer.",
      script: "Code JavaScript.",
      style: "Styles CSS embarqués.",
      class: "Classe CSS pour styler plusieurs éléments.",
      id: "Identifiant unique d’un élément.",
      onclick: "Événement au clic (souvent en JS).",
      href: "Adresse de destination d’un lien.",
      src: "Source d’une image ou d’un script."
    },
    en: {
      html: "Root element of an HTML document.",
      head: "Document head: title, CSS, meta.",
      body: "Visible page content.",
      h1: "Main page heading (prefer one).",
      h2: "Section heading.",
      h3: "Subsection heading.",
      p: "Text paragraph.",
      a: "Hyperlink (href attribute).",
      button: "Clickable button.",
      div: "Generic container.",
      span: "Inline text fragment.",
      img: "Image (src and alt).",
      ul: "Bulleted list.",
      ol: "Numbered list.",
      li: "List item.",
      input: "Input field.",
      form: "Form to submit.",
      script: "JavaScript code.",
      style: "Embedded CSS.",
      class: "CSS class name.",
      id: "Unique element id.",
      onclick: "Click event handler.",
      href: "Link destination URL.",
      src: "Image or script source."
    }
  };

  function lang() {
    return window.GocodEI18n?.lang?.() === "en" ? "en" : "fr";
  }

  function syncLines() {
    if (!editor || !lines) return;
    const count = Math.max(1, editor.value.split("\n").length);
    let html = "";
    for (let i = 1; i <= count; i += 1) html += i + (i === count ? "" : "\n");
    lines.textContent = html;
    lines.scrollTop = editor.scrollTop;
  }

  function renderPreview() {
    const source = editor.value;
    preview.srcdoc = source.includes("<html")
      ? source
      : "<!DOCTYPE html><html><body>" + source + "</body></html>";
  }

  function wordAt(text, index) {
    const left = text.slice(0, index).search(/[A-Za-z0-9_-]+$/);
    const start = left < 0 ? index : left;
    const right = text.slice(index).match(/^[A-Za-z0-9_-]+/);
    const end = index + (right ? right[0].length : 0);
    if (end <= start) return "";
    return text.slice(start, end).toLowerCase();
  }

  function showTip(word, clientX, clientY) {
    const pack = DEFS[lang()] || DEFS.fr;
    const def = pack[word];
    if (!def || !tip) {
      tip.hidden = true;
      return;
    }
    tip.hidden = false;
    tip.innerHTML = "<strong>&lt;" + word + "&gt;</strong> — " + def;
    tip.style.left = Math.min(window.innerWidth - 280, Math.max(12, clientX + 14)) + "px";
    tip.style.top = Math.min(window.innerHeight - 80, Math.max(12, clientY + 16)) + "px";
  }

  function renderProcess(running, alarm) {
    const t = window.GocodEI18n?.t || ((k) => k);
    document.getElementById("proc-state").textContent = alarm
      ? t("atelier.stateAlarm")
      : running ? t("atelier.stateRun") : t("atelier.stateStop");
    const box = document.getElementById("proc-io");
    box.innerHTML = `
      <article class="stat"><b>${running ? "1" : "0"}</b><span>${t("atelier.sensor")}</span></article>
      <article class="stat"><b>${running && !alarm ? "ON" : "OFF"}</b><span>${t("atelier.motor")}</span></article>
      <article class="stat"><b>${running && !alarm ? "VERT" : "ROUGE"}</b><span>${t("atelier.lamp")}</span></article>
    `;
  }

  let running = false;
  let alarm = false;
  document.getElementById("proc-start")?.addEventListener("click", () => {
    if (!alarm) running = true;
    renderProcess(running, alarm);
  });
  document.getElementById("proc-stop")?.addEventListener("click", () => {
    running = false;
    renderProcess(running, alarm);
  });
  document.getElementById("proc-reset")?.addEventListener("click", () => {
    alarm = false;
    running = false;
    renderProcess(running, alarm);
  });

  editor?.addEventListener("input", () => {
    syncLines();
    renderPreview();
  });
  editor?.addEventListener("scroll", () => {
    if (lines) lines.scrollTop = editor.scrollTop;
  });
  function indexFromPoint(clientX, clientY) {
    const style = getComputedStyle(editor);
    const rect = editor.getBoundingClientRect();
    const lineHeight = parseFloat(style.lineHeight) || 21.6;
    const paddingTop = parseFloat(style.paddingTop) || 0;
    const paddingLeft = parseFloat(style.paddingLeft) || 0;
    const font = style.font || (style.fontSize + " " + style.fontFamily);
    const canvas = indexFromPoint._c || (indexFromPoint._c = document.createElement("canvas"));
    const ctx = canvas.getContext("2d");
    ctx.font = font;
    const y = clientY - rect.top - paddingTop + editor.scrollTop;
    const x = clientX - rect.left - paddingLeft + editor.scrollLeft;
    const lineNo = Math.max(0, Math.floor(y / lineHeight));
    const rows = editor.value.split("\n");
    if (!rows.length) return 0;
    const safeLine = Math.min(lineNo, rows.length - 1);
    let index = 0;
    for (let i = 0; i < safeLine; i += 1) index += rows[i].length + 1;
    const row = rows[safeLine] || "";
    let col = 0;
    let width = 0;
    while (col < row.length) {
      const next = width + ctx.measureText(row[col]).width;
      if (next >= x) break;
      width = next;
      col += 1;
    }
    return index + col;
  }

  editor?.addEventListener("mousemove", (event) => {
    const pos = indexFromPoint(event.clientX, event.clientY);
    const word = wordAt(editor.value, pos);
    if (word) showTip(word, event.clientX, event.clientY);
    else if (tip) tip.hidden = true;
  });
  editor?.addEventListener("click", (event) => {
    const pos = indexFromPoint(event.clientX, event.clientY);
    showTip(wordAt(editor.value, pos), event.clientX, event.clientY);
  });
  editor?.addEventListener("blur", () => {
    if (tip) tip.hidden = true;
  });
  editor?.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
      event.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.value = editor.value.slice(0, start) + "  " + editor.value.slice(end);
      editor.selectionStart = editor.selectionEnd = start + 2;
      syncLines();
      renderPreview();
    }
  });

  document.getElementById("atelier-save")?.addEventListener("click", async () => {
    if (!learner) return;
    const course = learner.niveau || "";
    const moduleId = (course.replace(/[^a-z0-9]/g, "") || "atelier") + "m1";
    try {
      await api.request("/api/lms/progress", {
        method: "POST",
        body: { action: "practice", moduleId, labId: "atelier", score: 100, passed: true }
      });
      status.textContent = window.GocodEI18n?.t("atelier.saved") || "Pratique enregistrée.";
    } catch (error) {
      status.textContent = error.message || "Enregistrement impossible.";
    }
  });

  async function boot() {
    if (!api?.getToken()) {
      location.href = "index.html";
      return;
    }
    try {
      const data = await api.request("/api/lms/me");
      learner = data.learner;
    } catch (_) {
      location.href = "index.html";
      return;
    }
    const niveau = learner.niveau || "";
    if (niveau.startsWith("auto")) {
      processBox.hidden = false;
      const help = document.getElementById("atelier-help");
      if (help) help.textContent = window.GocodEI18n?.t("atelier.helpProcess") || help.textContent;
      renderProcess(false, false);
    } else {
      codeBox.hidden = false;
      editor.value = niveau.startsWith("js")
        ? "<h1>GocodE</h1>\n<p id=\"out\">Cliquez</p>\n<button onclick=\"document.getElementById('out').textContent='JavaScript actif'\">Tester</button>"
        : "<h1>Ma page GocodE</h1>\n<p>Modifiez ce texte : l'aperçu change tout de suite.</p>";
      syncLines();
      renderPreview();
    }
  }

  document.addEventListener("gocode:lang", () => {
    if (!processBox.hidden) renderProcess(running, alarm);
  });

  boot();
})();
