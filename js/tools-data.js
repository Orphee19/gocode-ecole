(function () {
  const tools = {
    html: { id: "html", name: "HTML", mark: "<>", tone: "#e44d26", blurb: "Structure d’une page web, aperçu en direct." },
    css: { id: "css", name: "CSS", mark: "#", tone: "#264de4", blurb: "Mise en forme : couleurs, grilles, typo." },
    js: { id: "js", name: "JavaScript", mark: "JS", tone: "#f0db4f", ink: "#111", blurb: "Comportement d’une page, bouton et résultat." },
    python: { id: "python", name: "Python", mark: "Py", tone: "#3776ab", blurb: "Scripts exécutés dans le navigateur." },
    sql: { id: "sql", name: "SQL", mark: "SQL", tone: "#336791", blurb: "Interroger une table de ventes GocodE." },
    git: { id: "git", name: "Git", mark: "⎇", tone: "#f05032", blurb: "add, commit, status — historique local." },
    vscode: { id: "vscode", name: "Atelier code", mark: "<>", tone: "#007acc", blurb: "Éditeur GocodE avec aperçu ou console, dans le navigateur." },
    excel: { id: "excel", name: "Tableur", mark: "Xl", tone: "#217346", blurb: "Cellules, formules SUM et calculs FCFA dans GocodE." },
    word: { id: "word", name: "Document", mark: "W", tone: "#2b579a", blurb: "Rédiger un CV ou une note dans l’atelier." },
    slides: { id: "slides", name: "Présentation", mark: "P", tone: "#d24726", blurb: "Diapositives : titre, points, aperçu immédiat." },
    csv: { id: "csv", name: "CSV", mark: "CSV", tone: "#0f766e", blurb: "Importer, filtrer et nettoyer un fichier." },
    dash: { id: "dash", name: "Tableau de bord", mark: "Σ", tone: "#7c3aed", blurb: "Indicateurs à partir d’un jeu de données." },
    files: { id: "files", name: "Fichiers", mark: "Dir", tone: "#475569", blurb: "Créer, renommer et organiser un dossier." },
    design: { id: "design", name: "Maquette", mark: "Ui", tone: "#a259ff", blurb: "Cadres, textes et blocs d’écran." },
    wire: { id: "wire", name: "Wireframe", mark: "Wf", tone: "#64748b", blurb: "Structure d’écran avant le visuel." },
    process: { id: "process", name: "Procédé", mark: "ON", tone: "#e30613", blurb: "Marche, arrêt, voyant et moteur simulés." },
    grafcet: { id: "grafcet", name: "GRAFCET", mark: "G7", tone: "#0ea5e9", blurb: "Étapes et transitions d’un cycle machine." },
    plc: { id: "plc", name: "Automate", mark: "API", tone: "#334155", blurb: "Entrées / sorties d’un automate simulé." },
    algo: { id: "algo", name: "Algo", mark: "Alg", tone: "#111827", blurb: "Pseudocode exécuté pas à pas." },
    notebook: { id: "notebook", name: "Carnet", mark: "Nb", tone: "#f37626", blurb: "Cellules Python + résultat, type notebook." }
  };

  const byCourse = {
    "bur-1": ["word", "excel", "slides", "files"],
    "bur-2": ["excel", "word", "csv", "files"],
    "bur-3": ["excel", "csv", "dash", "word"],
    "auto-1": ["process", "grafcet", "plc"],
    "auto-2": ["process", "grafcet", "plc"],
    "auto-3": ["process", "plc", "grafcet", "dash"],
    "algo-1": ["algo", "python", "vscode"],
    "algo-2": ["algo", "python", "git"],
    "algo-3": ["algo", "python", "git", "vscode"],
    ux: ["design", "wire", "html"],
    "html-1": ["html", "css", "vscode", "git"],
    "html-2": ["html", "css", "vscode", "git"],
    "html-3": ["html", "css", "js", "git", "vscode"],
    "js-1": ["js", "html", "css", "vscode", "git"],
    "js-2": ["js", "html", "css", "git", "vscode"],
    "js-3": ["js", "html", "css", "git", "vscode"],
    "dj-1": ["python", "html", "sql", "git", "vscode"],
    "dj-2": ["python", "html", "sql", "git", "vscode"],
    "dj-3": ["python", "html", "sql", "git", "vscode"],
    "py-1": ["python", "notebook", "vscode", "git"],
    "py-2": ["python", "notebook", "git", "vscode"],
    "py-3": ["python", "notebook", "git", "vscode"],
    "data-1": ["excel", "csv", "sql", "python"],
    "data-2": ["sql", "python", "csv", "excel"],
    "data-3": ["sql", "python", "csv", "git"],
    n1: ["python", "notebook", "vscode", "git"],
    n2: ["python", "notebook", "git", "vscode"]
  };

  function idsFor(courseId) {
    return (byCourse[courseId] || ["vscode"]).slice();
  }

  function listFor(courseId) {
    return idsFor(courseId).map((id) => tools[id]).filter(Boolean);
  }

  function get(id) {
    return tools[id] || null;
  }

  window.GOCODE_TOOLS = { tools, byCourse, idsFor, listFor, get };
})();
