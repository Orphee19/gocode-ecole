(function () {
  const api = window.GocodEApi;
  const sec = window.GocodESecurity;
  const stage = document.getElementById("atelier-stage");
  const switcher = document.getElementById("atelier-switch");
  const status = document.getElementById("atelier-status");
  const titleEl = document.getElementById("atelier-title");
  const helpEl = document.getElementById("atelier-help");
  const tip = document.getElementById("code-def-tip");
  let learner = null;
  let toolId = "";
  let pyodide = null;
  let processTimer = 0;

  const DEFS = {
    html: "Balise racine du document HTML.",
    body: "Contenu visible de la page.",
    h1: "Titre principal.",
    p: "Paragraphe.",
    button: "Bouton cliquable.",
    div: "Conteneur.",
    script: "Code JavaScript.",
    style: "Styles CSS."
  };

  function courseId() {
    return learner?.niveau || "";
  }

  function toolsForCourse() {
    return window.GOCODE_TOOLS?.listFor(courseId()) || [];
  }

  function defaultTool() {
    const requested = sec?.safeToolId?.() || "";
    const allowed = window.GOCODE_TOOLS?.idsFor(courseId()) || [];
    if (requested && allowed.includes(requested)) return requested;
    if (courseId().startsWith("auto")) return allowed[0] || "process";
    return allowed[0] || "html";
  }

  function setStatus(text) {
    if (status) status.textContent = text || "";
  }

  function editorShell(value, label) {
    return `
      <section class="lab-pane">
        <header><strong>${label || "Code"}</strong><span>Éditeur</span></header>
        <div class="editor-shell">
          <pre id="atelier-lines" class="line-numbers" aria-hidden="true">1</pre>
          <textarea id="code-editor" spellcheck="false" aria-label="Éditeur"></textarea>
        </div>
      </section>`;
  }

  function bindEditor(onChange) {
    const editor = document.getElementById("code-editor");
    const lines = document.getElementById("atelier-lines");
    if (!editor) return null;
    function sync() {
      const count = Math.max(1, editor.value.split("\n").length);
      let html = "";
      for (let i = 1; i <= count; i += 1) html += i + (i === count ? "" : "\n");
      if (lines) lines.textContent = html;
    }
    editor.addEventListener("input", () => {
      sync();
      onChange?.(editor.value);
    });
    editor.addEventListener("keydown", (event) => {
      if (event.key === "Tab") {
        event.preventDefault();
        const start = editor.selectionStart;
        editor.value = editor.value.slice(0, start) + "  " + editor.value.slice(editor.selectionEnd);
        editor.selectionStart = editor.selectionEnd = start + 2;
        sync();
        onChange?.(editor.value);
      }
    });
    sync();
    return editor;
  }

  function htmlPreview(source) {
    return source.includes("<html") ? source : "<!DOCTYPE html><html><body>" + source + "</body></html>";
  }

  function mountCodePreview(starter, help) {
    stage.innerHTML = `<div class="lab-layout">${editorShell(starter, "Code")}
      <section class="lab-pane">
        <header><strong>Aperçu</strong><span>Live</span></header>
        <iframe id="preview" class="atelier-preview" title="Aperçu"></iframe>
      </section></div>`;
    helpEl.textContent = help;
    const preview = document.getElementById("preview");
    const editor = bindEditor((value) => {
      preview.srcdoc = htmlPreview(value);
    });
    editor.value = starter;
    preview.srcdoc = htmlPreview(starter);
    editor.dispatchEvent(new Event("input"));
    editor.addEventListener("mousemove", (event) => {
      const word = (event.target.value.slice(event.target.selectionStart).match(/^[A-Za-z0-9]+/) || [])[0];
      if (!tip) return;
      const key = String(word || "").toLowerCase();
      if (!DEFS[key]) {
        tip.hidden = true;
        return;
      }
      tip.hidden = false;
      tip.innerHTML = "<strong>" + key + "</strong> — " + DEFS[key];
      tip.style.left = Math.min(window.innerWidth - 280, event.clientX + 12) + "px";
      tip.style.top = Math.min(window.innerHeight - 80, event.clientY + 16) + "px";
    });
  }

  async function loadPyodideOnce() {
    if (pyodide) return pyodide;
    if (!window.loadPyodide) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
      });
    }
    pyodide = await window.loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" });
    return pyodide;
  }

  function mountPython(notebook) {
    const starter = notebook
      ? 'notes = [12, 9, 15]\nprint("Moyenne", sum(notes) / len(notes))'
      : 'print("Bienvenue a GocodE")';
    stage.innerHTML = `<div class="lab-layout">${editorShell(starter, notebook ? "Carnet" : "Python")}
      <section class="lab-pane">
        <header><strong>Console</strong><span>Résultat</span></header>
        <pre id="py-out" class="atelier-console">(cliquez Exécuter)</pre>
        <div class="lab-actions"><button class="btn btn-primary btn-sm" id="py-run" type="button">Exécuter</button></div>
      </section></div>`;
    helpEl.textContent = "Écrivez du Python, puis Exécuter. Rien à installer.";
    const editor = bindEditor();
    editor.value = starter;
    editor.dispatchEvent(new Event("input"));
    const out = document.getElementById("py-out");
    document.getElementById("py-run").addEventListener("click", async () => {
      out.textContent = "Chargement de Python…";
      try {
        const py = await loadPyodideOnce();
        py.runPython("import sys, io\nsys.stdout = io.StringIO()");
        py.runPython(editor.value);
        out.textContent = py.runPython("sys.stdout.getvalue()") || "(aucune sortie)";
      } catch (err) {
        out.textContent = String(err.message || err);
      }
    });
  }

  async function loadAlasql() {
    if (window.alasql) return window.alasql;
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/alasql@4.6.6/dist/alasql.min.js";
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    window.alasql("DROP TABLE IF EXISTS ventes");
    window.alasql("CREATE TABLE ventes (ville STRING, produit STRING, montant INT)");
    window.alasql('INSERT INTO ventes VALUES ("Libreville","Cahier",12000),("Libreville","Stylo",2500),("Franceville","Cahier",8000),("Oyem","Classeur",15000)');
    return window.alasql;
  }

  function mountSql() {
    const starter = "SELECT ville, SUM(montant) AS total\nFROM ventes\nGROUP BY ville";
    stage.innerHTML = `<div class="lab-layout">${editorShell(starter, "SQL")}
      <section class="lab-pane">
        <header><strong>Résultat</strong><span>Table ventes</span></header>
        <pre id="sql-out" class="atelier-console">Table ventes : ville, produit, montant (FCFA).</pre>
        <div class="lab-actions"><button class="btn btn-primary btn-sm" id="sql-run" type="button">Exécuter</button></div>
      </section></div>`;
    helpEl.textContent = "Interrogez la table ventes. Exemple : GROUP BY ville.";
    const editor = bindEditor();
    editor.value = starter;
    editor.dispatchEvent(new Event("input"));
    document.getElementById("sql-run").addEventListener("click", async () => {
      const out = document.getElementById("sql-out");
      try {
        const alasql = await loadAlasql();
        const rows = alasql(editor.value);
        out.textContent = JSON.stringify(rows, null, 2);
      } catch (err) {
        out.textContent = String(err.message || err);
      }
    });
  }

  function colName(index) {
    return String.fromCharCode(65 + index);
  }

  function evalSheet(grid, raw) {
    const text = String(raw || "").trim();
    if (!text.startsWith("=")) return text;
    const expr = text.slice(1).toUpperCase().replace(/\s+/g, "");
    const range = expr.match(/^(SUM|AVG)\(([A-Z])(\d+):([A-Z])(\d+)\)$/);
    const read = (col, row) => {
      const cell = grid[row - 1]?.[col.charCodeAt(0) - 65];
      const value = evalSheet(grid, cell);
      const num = Number(String(value).replace(/\s/g, "").replace(",", "."));
      return Number.isFinite(num) ? num : 0;
    };
    if (range) {
      const [, fn, c1, r1, c2, r2] = range;
      let total = 0;
      let count = 0;
      for (let r = Number(r1); r <= Number(r2); r += 1) {
        for (let c = c1.charCodeAt(0); c <= c2.charCodeAt(0); c += 1) {
          total += read(String.fromCharCode(c), r);
          count += 1;
        }
      }
      return fn === "AVG" ? (count ? total / count : 0) : total;
    }
    const math = expr.replace(/[A-Z]\d+/g, (ref) => String(read(ref[0], Number(ref.slice(1)))));
    if (!/^[\d.+\-*/()]+$/.test(math)) return "#ERR";
    try {
      return Function('"use strict"; return (' + math + ")")();
    } catch (_) {
      return "#ERR";
    }
  }

  function mountExcel() {
    const rows = 8;
    const cols = 6;
    const grid = Array.from({ length: rows }, () => Array(cols).fill(""));
    grid[0] = ["Article", "Qté", "PU", "Total", "", ""];
    grid[1] = ["Cahier", "4", "1500", "=B2*C2", "", ""];
    grid[2] = ["Stylo", "10", "250", "=B3*C3", "", ""];
    grid[3] = ["Total", "", "", "=SUM(D2:D3)", "", ""];
    stage.innerHTML = `<div class="sheet-wrap panel">
      <p class="atelier-hint">Formules : =B2*C2, =SUM(D2:D3), =AVG(B2:B3). Montants en FCFA.</p>
      <div class="sheet-scroll"><table class="sheet-grid" id="sheet-grid"></table></div>
    </div>`;
    helpEl.textContent = "Tableur GocodE : saisissez des valeurs et des formules, le résultat se calcule tout de suite.";
    const table = document.getElementById("sheet-grid");
    function paint() {
      let html = "<thead><tr><th></th>" + Array.from({ length: cols }, (_, i) => "<th>" + colName(i) + "</th>").join("") + "</tr></thead><tbody>";
      for (let r = 0; r < rows; r += 1) {
        html += "<tr><th>" + (r + 1) + "</th>";
        for (let c = 0; c < cols; c += 1) {
          const shown = evalSheet(grid, grid[r][c]);
          const formula = String(grid[r][c]);
          const display = formula.startsWith("=") ? String(shown) : formula;
          html += '<td><input data-r="' + r + '" data-c="' + c + '" data-formula="' + formula.replace(/"/g, "&quot;") + '" value="' + display.replace(/"/g, "&quot;") + '" title="' + formula.replace(/"/g, "&quot;") + '"></td>';
        }
        html += "</tr>";
      }
      table.innerHTML = html + "</tbody>";
      table.querySelectorAll("input").forEach((input) => {
        input.addEventListener("focus", () => {
          input.value = input.dataset.formula || "";
        });
        input.addEventListener("blur", () => {
          grid[Number(input.dataset.r)][Number(input.dataset.c)] = input.value;
          paint();
        });
        input.addEventListener("keydown", (event) => {
          if (event.key === "Enter") input.blur();
        });
      });
    }
    paint();
  }

  function mountWord() {
    stage.innerHTML = `<div class="doc-atelier panel">
      <div class="doc-toolbar">
        <button type="button" data-cmd="bold"><b>G</b></button>
        <button type="button" data-cmd="italic"><i>I</i></button>
        <button type="button" data-cmd="insertUnorderedList">Liste</button>
      </div>
      <div id="doc-page" class="doc-page" contenteditable="true"><h2>CV — Amina M.</h2><p>Libreville · bureautique GocodE</p><ul><li>Accueil et dossiers</li><li>Tableaux de suivi</li></ul></div>
    </div>`;
    helpEl.textContent = "Rédigez un document : titres, listes, mise en forme. Le texte reste dans cette page.";
    document.querySelectorAll(".doc-toolbar button").forEach((btn) => {
      btn.addEventListener("click", () => document.execCommand(btn.dataset.cmd, false));
    });
  }

  function mountSlides() {
    const slides = [
      { title: "GocodE", body: "Apprendre en pratiquant." },
      { title: "Projet", body: "Dossier pro : CV, suivi, présentation." }
    ];
    let index = 0;
    stage.innerHTML = `<div class="slides-atelier">
      <div class="slides-edit panel">
        <label class="field"><span>Titre</span><input id="slide-title"></label>
        <label class="field"><span>Texte</span><textarea id="slide-body" rows="4"></textarea></label>
        <div class="hero-actions">
          <button class="btn btn-ghost btn-sm" id="slide-prev" type="button">Précédente</button>
          <button class="btn btn-ghost btn-sm" id="slide-next" type="button">Suivante</button>
          <button class="btn btn-primary btn-sm" id="slide-add" type="button">Ajouter</button>
        </div>
      </div>
      <div class="slide-stage" id="slide-stage"></div>
    </div>`;
    helpEl.textContent = "Montez une présentation : une diapo à la fois, aperçu immédiat.";
    const title = document.getElementById("slide-title");
    const body = document.getElementById("slide-body");
    const preview = document.getElementById("slide-stage");
    function paint() {
      title.value = slides[index].title;
      body.value = slides[index].body;
      preview.innerHTML = "<p class='eyebrow'>Diapo " + (index + 1) + " / " + slides.length + "</p><h2></h2><p></p>";
      preview.querySelector("h2").textContent = slides[index].title;
      preview.querySelector("p:last-child").textContent = slides[index].body;
    }
    title.addEventListener("input", () => { slides[index].title = title.value; paint(); });
    body.addEventListener("input", () => { slides[index].body = body.value; paint(); });
    document.getElementById("slide-prev").onclick = () => { index = Math.max(0, index - 1); paint(); };
    document.getElementById("slide-next").onclick = () => { index = Math.min(slides.length - 1, index + 1); paint(); };
    document.getElementById("slide-add").onclick = () => { slides.push({ title: "Nouvelle diapo", body: "" }); index = slides.length - 1; paint(); };
    paint();
  }

  function mountCsv() {
    stage.innerHTML = `<div class="lab-layout">
      <section class="lab-pane">
        <header><strong>CSV</strong><span>Coller</span></header>
        <textarea id="csv-in" class="csv-in">ville,montant
Libreville,12000
Oyem,8000
Libreville,2500</textarea>
        <div class="lab-actions">
          <input id="csv-filter" placeholder="Filtrer (ex. Libreville)">
          <button class="btn btn-primary btn-sm" id="csv-run" type="button">Afficher</button>
        </div>
      </section>
      <section class="lab-pane"><header><strong>Table</strong><span>Aperçu</span></header><div id="csv-out" class="csv-out"></div></section>
    </div>`;
    helpEl.textContent = "Collez un CSV, filtrez une ville, lisez le tableau.";
    function paint() {
      const raw = document.getElementById("csv-in").value.trim();
      const filter = document.getElementById("csv-filter").value.trim().toLowerCase();
      const lines = raw.split(/\r?\n/).filter(Boolean);
      const rows = lines.map((line) => line.split(","));
      const body = rows.slice(1).filter((row) => !filter || row.join(" ").toLowerCase().includes(filter));
      document.getElementById("csv-out").innerHTML =
        "<table class='csv-table'><thead><tr>" + (rows[0] || []).map((c) => "<th>" + c + "</th>").join("") +
        "</tr></thead><tbody>" + body.map((row) => "<tr>" + row.map((c) => "<td>" + c + "</td>").join("") + "</tr>").join("") +
        "</tbody></table>";
    }
    document.getElementById("csv-run").onclick = paint;
    paint();
  }

  function mountDash() {
    mountCsv();
    helpEl.textContent = "À partir du CSV, le tableau de bord calcule total et moyenne.";
    const pane = stage.querySelector(".lab-pane:last-child");
    const kpi = document.createElement("div");
    kpi.className = "dash-kpis";
    kpi.id = "dash-kpis";
    pane.append(kpi);
    const run = document.getElementById("csv-run");
    const extra = () => {
      const rows = document.getElementById("csv-in").value.trim().split(/\r?\n/).slice(1);
      const nums = rows.map((line) => Number(line.split(",")[1])).filter((n) => Number.isFinite(n));
      const total = nums.reduce((a, b) => a + b, 0);
      kpi.innerHTML = "<article><b>" + total.toLocaleString("fr-FR") + "</b><span>Total FCFA</span></article><article><b>" + (nums.length ? Math.round(total / nums.length).toLocaleString("fr-FR") : "—") + "</b><span>Moyenne</span></article><article><b>" + nums.length + "</b><span>Lignes</span></article>";
    };
    run.addEventListener("click", extra);
    extra();
  }

  function mountFiles() {
    let items = ["CV.docx", "Suivi.xlsx", "Photos/"];
    stage.innerHTML = `<div class="files-atelier panel">
      <div class="hero-actions">
        <input id="file-name" placeholder="Nouveau fichier ou dossier/">
        <button class="btn btn-primary btn-sm" id="file-add" type="button">Créer</button>
      </div>
      <ul id="file-list" class="file-list"></ul>
    </div>`;
    helpEl.textContent = "Organisez un dossier : créez, renommez (double-clic), supprimez.";
    const list = document.getElementById("file-list");
    function paint() {
      list.innerHTML = "";
      items.forEach((name, index) => {
        const li = document.createElement("li");
        li.innerHTML = "<strong></strong> <button type='button'>Supprimer</button>";
        li.querySelector("strong").textContent = name;
        li.querySelector("strong").ondblclick = () => {
          const next = prompt("Renommer", name);
          if (next) { items[index] = next.trim(); paint(); }
        };
        li.querySelector("button").onclick = () => { items.splice(index, 1); paint(); };
        list.append(li);
      });
    }
    document.getElementById("file-add").onclick = () => {
      const name = document.getElementById("file-name").value.trim();
      if (!name) return;
      items.push(name);
      document.getElementById("file-name").value = "";
      paint();
    };
    paint();
  }

  function mountDesign(wire) {
    const blocks = wire
      ? [{ x: 24, y: 24, w: 220, h: 36, t: "En-tête" }, { x: 24, y: 76, w: 140, h: 160, t: "Menu" }, { x: 180, y: 76, w: 220, h: 160, t: "Contenu" }]
      : [{ x: 40, y: 40, w: 180, h: 48, t: "Bouton S'inscrire" }];
    stage.innerHTML = `<div class="design-atelier">
      <div class="hero-actions">
        <button class="btn btn-ghost btn-sm" id="design-add" type="button">Ajouter un bloc</button>
      </div>
      <div id="design-board" class="design-board"></div>
    </div>`;
    helpEl.textContent = wire ? "Posez la structure de l’écran avant les couleurs." : "Composez une maquette : blocs, titres, positions.";
    const board = document.getElementById("design-board");
    function paint() {
      board.innerHTML = "";
      blocks.forEach((block, index) => {
        const node = document.createElement("div");
        node.className = "design-block";
        node.style.left = block.x + "px";
        node.style.top = block.y + "px";
        node.style.width = block.w + "px";
        node.style.height = block.h + "px";
        node.contentEditable = "true";
        node.textContent = block.t;
        node.addEventListener("input", () => { block.t = node.textContent; });
        let drag = null;
        node.addEventListener("pointerdown", (event) => {
          if (event.target !== node) return;
          drag = { x: event.clientX - block.x, y: event.clientY - block.y };
          node.setPointerCapture(event.pointerId);
        });
        node.addEventListener("pointermove", (event) => {
          if (!drag) return;
          block.x = Math.max(0, event.clientX - drag.x);
          block.y = Math.max(0, event.clientY - drag.y);
          node.style.left = block.x + "px";
          node.style.top = block.y + "px";
        });
        node.addEventListener("pointerup", () => { drag = null; });
        board.append(node);
      });
    }
    document.getElementById("design-add").onclick = () => {
      blocks.push({ x: 32, y: 32 + blocks.length * 12, w: 160, h: 48, t: "Bloc" });
      paint();
    };
    paint();
  }

  function mountProcess() {
    stage.innerHTML = `<div class="panel">
      <div class="hero-actions">
        <button class="btn btn-primary" id="proc-start" type="button">Marche</button>
        <button class="btn btn-ghost" id="proc-stop" type="button">Arrêt</button>
        <button class="btn btn-ghost" id="proc-reset" type="button">Réarmer</button>
      </div>
      <p id="proc-state" class="panel" style="margin-top:16px">État : arrêt</p>
      <div class="stats" id="proc-io"></div>
    </div>`;
    helpEl.textContent = "Pilotez la machine simulée : marche, arrêt, voyant et moteur.";
    let running = false;
    function paint() {
      document.getElementById("proc-state").textContent = running ? "État : marche" : "État : arrêt";
      document.getElementById("proc-io").innerHTML =
        `<article class="stat"><b>${running ? "1" : "0"}</b><span>Capteur</span></article>
         <article class="stat"><b>${running ? "ON" : "OFF"}</b><span>Moteur</span></article>
         <article class="stat"><b>${running ? "VERT" : "ROUGE"}</b><span>Voyant</span></article>`;
    }
    document.getElementById("proc-start").onclick = () => { running = true; paint(); };
    document.getElementById("proc-stop").onclick = () => { running = false; paint(); };
    document.getElementById("proc-reset").onclick = () => { running = false; paint(); };
    paint();
  }

  function mountGrafcet() {
    const steps = ["Repos", "Pièce détectée", "Serrage", "Évacuation"];
    let current = 0;
    stage.innerHTML = `<div class="grafcet panel">
      <ol id="grafcet-steps"></ol>
      <button class="btn btn-primary" id="grafcet-next" type="button">Franchir la transition</button>
    </div>`;
    helpEl.textContent = "Un GRAFCET avance d’étape en étape quand la transition est vraie.";
    function paint() {
      document.getElementById("grafcet-steps").innerHTML = steps.map((step, i) =>
        "<li class='" + (i === current ? "is-on" : "") + "'><b>" + (i + 1) + "</b> " + step + "</li>"
      ).join("");
    }
    document.getElementById("grafcet-next").onclick = () => {
      current = (current + 1) % steps.length;
      paint();
    };
    paint();
  }

  function mountPlc() {
    const io = { start: false, stop: false, motor: false };
    stage.innerHTML = `<div class="plc panel">
      <div class="hero-actions">
        <button class="btn btn-primary" id="plc-start" type="button">Entrée Start</button>
        <button class="btn btn-ghost" id="plc-stop" type="button">Entrée Stop</button>
      </div>
      <p id="plc-out" class="lede"></p>
    </div>`;
    helpEl.textContent = "Automate : Start mémorise la marche, Stop coupe le moteur.";
    function paint() {
      if (io.stop) io.motor = false;
      else if (io.start) io.motor = true;
      io.start = false;
      io.stop = false;
      document.getElementById("plc-out").textContent = "Sortie moteur : " + (io.motor ? "ON" : "OFF");
    }
    document.getElementById("plc-start").onclick = () => { io.start = true; paint(); };
    document.getElementById("plc-stop").onclick = () => { io.stop = true; paint(); };
    paint();
  }

  function mountAlgo() {
    const starter = "notes = [12, 9, 15]\nmoyenne = (12 + 9 + 15) / 3\nafficher moyenne";
    stage.innerHTML = `<div class="lab-layout">${editorShell(starter, "Pseudocode")}
      <section class="lab-pane">
        <header><strong>Trace</strong><span>Pas à pas</span></header>
        <pre id="algo-out" class="atelier-console"></pre>
        <div class="lab-actions"><button class="btn btn-primary btn-sm" id="algo-run" type="button">Exécuter</button></div>
      </section></div>`;
    helpEl.textContent = "Pseudocode GocodE : affectations, puis afficher.";
    const editor = bindEditor();
    editor.value = starter;
    editor.dispatchEvent(new Event("input"));
    document.getElementById("algo-run").onclick = () => {
      const vars = {};
      const lines = editor.value.split("\n");
      const trace = [];
      lines.forEach((line) => {
        const text = line.trim();
        if (!text) return;
        if (text.startsWith("afficher ")) {
          const key = text.slice(9).trim();
          trace.push("afficher " + key + " → " + (vars[key] ?? key));
          return;
        }
        const assign = text.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/);
        if (!assign) {
          trace.push("ignoré : " + text);
          return;
        }
        let expr = assign[2];
        Object.keys(vars).forEach((name) => {
          expr = expr.replace(new RegExp("\\b" + name + "\\b", "g"), JSON.stringify(vars[name]));
        });
        try {
          vars[assign[1]] = Function('"use strict"; return (' + expr.replace(/\[/g, "[").replace(/\]/g, "]") + ")")();
          if (typeof vars[assign[1]] === "object") {
            // keep arrays from literal
          }
          trace.push(assign[1] + " = " + JSON.stringify(vars[assign[1]]));
        } catch (_) {
          try {
            vars[assign[1]] = JSON.parse(assign[2].replace(/'/g, '"'));
            trace.push(assign[1] + " = " + JSON.stringify(vars[assign[1]]));
          } catch (err) {
            trace.push("erreur : " + text);
          }
        }
      });
      document.getElementById("algo-out").textContent = trace.join("\n") || "(vide)";
    };
  }

  function mountGit() {
    const state = { files: { "README.md": "Projet GocodE" }, staged: [], commits: [], log: [] };
    stage.innerHTML = `<div class="lab-layout">
      <section class="lab-pane">
        <header><strong>Dépôt</strong><span>Fichiers</span></header>
        <div id="git-files" class="git-files"></div>
        <div class="lab-actions">
          <input id="git-cmd" placeholder="git status | git add README.md | git commit -m ok | git log">
          <button class="btn btn-primary btn-sm" id="git-run" type="button">OK</button>
        </div>
      </section>
      <section class="lab-pane"><header><strong>Terminal</strong><span>Git</span></header><pre id="git-out" class="atelier-console">Tapez git status</pre></section>
    </div>`;
    helpEl.textContent = "Git local simulé : status, add, commit, log.";
    function paintFiles() {
      document.getElementById("git-files").innerHTML = Object.keys(state.files).map((name) => "<p>" + name + (state.staged.includes(name) ? " · indexé" : "") + "</p>").join("");
    }
    document.getElementById("git-run").onclick = () => {
      const cmd = document.getElementById("git-cmd").value.trim();
      let out = "";
      if (cmd === "git status") {
        const dirty = Object.keys(state.files).filter((f) => !state.staged.includes(f));
        out = "Sur la branche main\nModifiés : " + (dirty.join(", ") || "aucun") + "\nIndex : " + (state.staged.join(", ") || "vide");
      } else if (cmd.startsWith("git add ")) {
        const file = cmd.slice(8).trim();
        if (!state.files[file]) out = "fichier introuvable";
        else { if (!state.staged.includes(file)) state.staged.push(file); out = "indexé " + file; }
      } else if (cmd.startsWith("git commit")) {
        const msg = (cmd.match(/-m\s+(.+)$/) || [])[1] || "commit";
        if (!state.staged.length) out = "rien à valider";
        else { state.commits.push(msg); state.staged = []; out = "commit créé : " + msg; }
      } else if (cmd === "git log") {
        out = state.commits.map((c, i) => (i + 1) + "  " + c).join("\n") || "aucun commit";
      } else out = "Commandes : git status, git add FICHIER, git commit -m MESSAGE, git log";
      document.getElementById("git-out").textContent = out;
      paintFiles();
    };
    paintFiles();
  }

  function mountTool(id) {
    toolId = id;
    const tool = window.GOCODE_TOOLS.get(id);
    titleEl.textContent = tool ? tool.name + " — atelier GocodE" : "Atelier";
    history.replaceState(null, "", "atelier.html?tool=" + encodeURIComponent(id));
    switcher.querySelectorAll(".tool-chip").forEach((chip) => {
      chip.classList.toggle("is-on", chip.dataset.tool === id);
    });
    if (id === "html" || (id === "vscode" && !/^(py|algo|dj|n1|n2)/.test(courseId()))) {
      mountCodePreview("<h1>Ma page GocodE</h1>\n<p>Modifiez ce texte : l'aperçu change tout de suite.</p>", "HTML : l’aperçu suit votre code.");
    } else if (id === "css") {
      mountCodePreview("<style>\nbody{font-family:sans-serif;background:#f7f5f0}\nh1{color:#e30613}\n</style>\n<h1>GocodE</h1>\n<p>Le CSS change l’apparence.</p>", "CSS + HTML, aperçu live.");
    } else if (id === "js") {
      mountCodePreview("<h1>GocodE</h1>\n<p id=\"out\">Cliquez</p>\n<button onclick=\"document.getElementById('out').textContent='JavaScript actif'\">Tester</button>", "JavaScript dans la page, résultat immédiat.");
    } else if (id === "python" || id === "notebook" || (id === "vscode" && /^(py|algo|dj|n1|n2)/.test(courseId()))) {
      mountPython(id === "notebook");
    } else if (id === "sql") mountSql();
    else if (id === "excel") mountExcel();
    else if (id === "word") mountWord();
    else if (id === "slides") mountSlides();
    else if (id === "csv") mountCsv();
    else if (id === "dash") mountDash();
    else if (id === "files") mountFiles();
    else if (id === "design") mountDesign(false);
    else if (id === "wire") mountDesign(true);
    else if (id === "process") mountProcess();
    else if (id === "grafcet") mountGrafcet();
    else if (id === "plc") mountPlc();
    else if (id === "algo") mountAlgo();
    else if (id === "git") mountGit();
    else mountCodePreview("<h1>GocodE</h1>", "Atelier.");
  }

  function renderSwitch() {
    switcher.replaceChildren();
    toolsForCourse().forEach((tool) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tool-chip";
      btn.dataset.tool = tool.id;
      btn.innerHTML = '<span class="tool-chip-mark" style="background:' + tool.tone + ";color:" + (tool.ink || "#fff") + '">' + tool.mark + "</span><span>" + tool.name + "</span>";
      btn.addEventListener("click", () => mountTool(tool.id));
      switcher.append(btn);
    });
  }

  document.getElementById("atelier-save")?.addEventListener("click", async () => {
    if (!learner) return;
    const moduleId = (courseId().replace(/[^a-z0-9]/g, "") || "atelier") + "m1";
    try {
      await api.request("/api/lms/progress", {
        method: "POST",
        body: { action: "practice", moduleId, labId: "atelier", score: 100, passed: true }
      });
      setStatus("Pratique enregistrée.");
    } catch (error) {
      setStatus(error.message || "Enregistrement impossible.");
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
    renderSwitch();
    mountTool(defaultTool());
  }

  boot();
})();
