(function () {
  if (!window.GOCODE) return;

  const KEY = "gocode.students.v1";
  const SESSION = "gocode.admin.ok";
  const BACKUP = "gocode.backupAt";

  const STATUSES = [
    { id: "nouveau", label: "Nouveau" },
    { id: "contacte", label: "Contacté" },
    { id: "whatsapp", label: "WhatsApp envoyé" },
    { id: "paiement", label: "Paiement reçu" },
    { id: "actif", label: "Accès ouvert" },
    { id: "suspendu", label: "Suspendu" }
  ];

  const LEVELS = {
    "bur-base": "Bureautique — Fondamentaux",
    "bur-adv": "Excel avancé",
    ux: "UX / UI Design",
    web: "Web HTML/CSS/JS",
    django: "Django",
    git: "Git & GitHub",
    algo: "Algorithmique",
    n1: "Python Niveau 1",
    n2: "Python Niveau 2",
    complet: "Parcours complet"
  };

  const PLANS = {
    comptant: "Comptant",
    deux: "2 versements",
    mensuel: "Mensuel",
    conseil: "À conseiller"
  };

  const gate = document.getElementById("gate");
  const app = document.getElementById("app");
  const dialog = document.getElementById("student-dialog");
  const studentForm = document.getElementById("student-form");

  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch { return []; }
  };
  const save = (list) => localStorage.setItem(KEY, JSON.stringify(list));

  const fcfa = (value) => new Intl.NumberFormat("fr-FR").format(value) + " FCFA";

  function expected(level, plan) {
    if (!level || !plan || plan === "conseil") return null;
    const fee = GOCODE.prices.inscription;
    const pack = GOCODE.prices[level];
    if (!pack || pack[plan] == null) return null;
    return fee + Number(pack[plan]);
  }

  function labelOf(list, id) {
    return list.find((item) => item.id === id)?.label || id || "—";
  }

  function openApp() {
    gate.hidden = true;
    app.hidden = false;
    const note = document.getElementById("security-note");
    if (note) note.hidden = false;
    fillFilters();
    render();
  }

  function fillFilters() {
    const filter = document.getElementById("filter-status");
    if (filter.options.length) return;
    const all = document.createElement("option");
    all.value = "";
    all.textContent = "Tous les statuts";
    filter.append(all);
    STATUSES.forEach((status) => {
      const option = document.createElement("option");
      option.value = status.id;
      option.textContent = status.label;
      filter.append(option);
    });
    ["niveau", "formule", "statut"].forEach((name) => {
      const select = studentForm.elements[name];
      const source = name === "niveau" ? LEVELS : name === "formule" ? PLANS : null;
      if (source) {
        Object.entries(source).forEach(([value, text]) => {
          const option = document.createElement("option");
          option.value = value;
          option.textContent = text;
          select.append(option);
        });
      }
      if (name === "statut") {
        STATUSES.forEach((status) => {
          const option = document.createElement("option");
          option.value = status.id;
          option.textContent = status.label;
          select.append(option);
        });
      }
    });
  }

  function render() {
    const students = load();
    const query = document.getElementById("search").value.trim().toLowerCase();
    const status = document.getElementById("filter-status").value;
    const visible = students.filter((student) => {
      const blob = [student.prenom, student.nom, student.email, student.telephone].join(" ").toLowerCase();
      const matchesQuery = !query || blob.includes(query);
      const matchesStatus = !status || student.statut === status;
      return matchesQuery && matchesStatus;
    });

    const counts = {
      total: students.length,
      attente: students.filter((s) => ["nouveau", "contacte", "whatsapp"].includes(s.statut)).length,
      payes: students.filter((s) => s.statut === "paiement" || s.statut === "actif").length,
      actifs: students.filter((s) => s.statut === "actif").length
    };

    const stats = document.getElementById("stats");
    stats.replaceChildren();
    [
      [counts.total, "Fiches"],
      [counts.attente, "En cours de contact"],
      [counts.payes, "Paiement reçu ou accès ouvert"],
      [counts.actifs, "Accès aux cours ouvert"]
    ].forEach(([value, text]) => {
      const card = document.createElement("article");
      card.className = "stat";
      const number = document.createElement("b");
      number.textContent = String(value);
      const label = document.createElement("span");
      label.textContent = text;
      card.append(number, label);
      stats.append(card);
    });

    const backup = document.getElementById("backup-note");
    const last = localStorage.getItem(BACKUP);
    if (!students.length) backup.hidden = true;
    else {
      backup.hidden = false;
      backup.textContent = last
        ? "Dernière sauvegarde : " + new Date(last).toLocaleString("fr-FR") + ". Les fiches restent dans ce navigateur."
        : "Ces fiches sont enregistrées uniquement dans ce navigateur. Téléchargez une sauvegarde JSON.";
    }

    const wrap = document.getElementById("table-wrap");
    wrap.replaceChildren();
    if (!visible.length) {
      const empty = document.createElement("p");
      empty.className = "empty panel";
      empty.textContent = students.length
        ? "Aucun dossier ne correspond à cette recherche."
        : "Aucune fiche pour l'instant. Les demandes arrivent sur " + GOCODE.email + ". Créez une fiche après chaque e-mail reçu.";
      wrap.append(empty);
      return;
    }

    const table = document.createElement("table");
    table.className = "sheet";
    const head = document.createElement("thead");
    const headRow = document.createElement("tr");
    ["Apprenant", "Formation", "Statut", "Montant indicatif", ""].forEach((title) => {
      const cell = document.createElement("th");
      cell.textContent = title;
      headRow.append(cell);
    });
    head.append(headRow);
    const body = document.createElement("tbody");

    visible.forEach((student) => {
      const row = document.createElement("tr");
      const who = document.createElement("td");
      const name = document.createElement("strong");
      name.textContent = (student.prenom || "") + " " + (student.nom || "");
      const meta = document.createElement("div");
      meta.textContent = [student.email, student.telephone].filter(Boolean).join(" · ");
      who.append(name, meta);

      const training = document.createElement("td");
      training.textContent = (LEVELS[student.niveau] || "—") + " · " + (PLANS[student.formule] || "—");

      const state = document.createElement("td");
      const select = document.createElement("select");
      select.setAttribute("aria-label", "Statut de " + name.textContent);
      STATUSES.forEach((item) => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = item.label;
        option.selected = item.id === student.statut;
        select.append(option);
      });
      select.addEventListener("change", () => {
        const list = load();
        const found = list.find((item) => item.id === student.id);
        if (!found) return;
        found.statut = select.value;
        found.updatedAt = new Date().toISOString();
        save(list);
        render();
      });
      state.append(select);

      const money = document.createElement("td");
      const amount = expected(student.niveau, student.formule);
      money.textContent = amount ? fcfa(amount) : "—";

      const actions = document.createElement("td");
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "linkish";
      edit.textContent = "Ouvrir";
      edit.addEventListener("click", () => openDialog(student.id));
      actions.append(edit);

      row.append(who, training, state, money, actions);
      body.append(row);
    });

    table.append(head, body);
    const scroller = document.createElement("div");
    scroller.className = "table-scroll panel";
    scroller.style.padding = "0";
    scroller.append(table);
    wrap.append(scroller);
  }

  function openDialog(id) {
    const student = id ? load().find((item) => item.id === id) : null;
    const defaults = { niveau: "n1", formule: "conseil", statut: "nouveau" };
    studentForm.reset();
    studentForm.elements.id.value = student?.id || "";
    ["prenom", "nom", "email", "telephone", "ville", "accessCode", "niveau", "formule", "statut", "notes"].forEach((name) => {
      if (studentForm.elements[name]) {
        studentForm.elements[name].value = student?.[name] || defaults[name] || "";
      }
    });
    document.getElementById("dialog-title").textContent = student ? "Dossier apprenant" : "Nouvelle fiche";
    document.getElementById("delete-student").hidden = !student;
    const hint = document.getElementById("amount-hint");
    const amount = expected(studentForm.elements.niveau.value, studentForm.elements.formule.value);
    hint.textContent = amount ? "Montant indicatif, frais d'inscription inclus : " + fcfa(amount) : "Le montant se calcule quand le niveau et la formule sont choisis.";
    dialog.showModal();
  }

  function updateHint() {
    const hint = document.getElementById("amount-hint");
    const amount = expected(studentForm.elements.niveau.value, studentForm.elements.formule.value);
    hint.textContent = amount ? "Montant indicatif, frais d'inscription inclus : " + fcfa(amount) : "Le montant se calcule quand le niveau et la formule sont choisis.";
  }

  document.getElementById("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = document.getElementById("password");
    const error = document.getElementById("login-error");
    const password = window.GocodESecurity
      ? await GocodESecurity.sha256(input.value)
      : input.value;
    const expected = GOCODE.adminPasswordHash || GOCODE.adminPassword;
    if (password === expected) {
      error.hidden = true;
      sessionStorage.setItem(SESSION, "1");
      openApp();
      return;
    }
    error.hidden = false;
    error.textContent = "Mot de passe incorrect.";
    input.value = "";
    input.focus();
  });

  document.getElementById("logout").addEventListener("click", () => {
    sessionStorage.removeItem(SESSION);
    location.reload();
  });

  document.getElementById("add-student").addEventListener("click", () => openDialog(null));
  document.getElementById("search").addEventListener("input", render);
  document.getElementById("filter-status").addEventListener("change", render);
  studentForm.elements.niveau.addEventListener("change", updateHint);
  studentForm.elements.formule.addEventListener("change", updateHint);

  studentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const raw = Object.fromEntries(new FormData(studentForm).entries());
    const clean = window.GocodESecurity?.cleanText || ((v) => String(v || "").trim());
    const data = {
      id: raw.id,
      prenom: clean(raw.prenom, 80),
      nom: clean(raw.nom, 80),
      email: clean(raw.email, 120),
      telephone: clean(raw.telephone, 40),
      ville: clean(raw.ville, 80),
      accessCode: (window.GocodESecurity?.safeAccessCode(raw.accessCode) || clean(raw.accessCode, 32).toUpperCase()),
      niveau: raw.niveau,
      formule: raw.formule,
      statut: raw.statut,
      notes: clean(raw.notes, 1000)
    };
    if (!data.prenom || !data.nom) return;
    if (raw.accessCode && !data.accessCode) {
      alert("Code d'accès invalide. Utilisez 6 à 32 caractères : lettres, chiffres, tirets.");
      return;
    }
    const list = load();
    const now = new Date().toISOString();
    if (data.id) {
      const found = list.find((item) => item.id === data.id);
      if (found) Object.assign(found, data, { updatedAt: now });
    } else {
      list.unshift({
        ...data,
        id: crypto.randomUUID(),
        statut: data.statut || "nouveau",
        createdAt: now,
        updatedAt: now
      });
    }
    save(list);
    dialog.close();
    render();
  });

  document.getElementById("delete-student").addEventListener("click", () => {
    const id = studentForm.elements.id.value;
    if (!id || !confirm("Supprimer cette fiche ?")) return;
    save(load().filter((item) => item.id !== id));
    dialog.close();
    render();
  });

  document.getElementById("close-dialog").addEventListener("click", () => dialog.close());

  function download(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    localStorage.setItem(BACKUP, new Date().toISOString());
    render();
  }

  document.getElementById("export-json").addEventListener("click", () => {
    const content = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), students: load() }, null, 2);
    download("gocode-apprenants.json", content, "application/json");
  });

  document.getElementById("export-csv").addEventListener("click", () => {
    const headers = ["prenom", "nom", "email", "telephone", "ville", "niveau", "formule", "statut", "notes", "createdAt"];
    const lines = [headers.join(";")];
    load().forEach((student) => {
      lines.push(headers.map((key) => {
        const value = String(student[key] ?? "");
        return /[";\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
      }).join(";"));
    });
    download("gocode-apprenants.csv", "\uFEFF" + lines.join("\n"), "text/csv");
  });

  document.getElementById("import-file").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incoming = Array.isArray(parsed) ? parsed : parsed.students;
      if (!Array.isArray(incoming)) throw new Error("format");
      const list = load();
      incoming.forEach((item) => {
        if (!item || !item.nom) return;
        list.push({ ...item, id: crypto.randomUUID(), importedAt: new Date().toISOString() });
      });
      save(list);
      render();
    } catch {
      alert("Ce fichier n'est pas une sauvegarde GocodE.");
    }
  });

  if (sessionStorage.getItem(SESSION) === "1") openApp();
})();
