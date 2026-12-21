(function () {
  const sec = window.GocodESecurity;
  const labs = window.LAB_DATA;
  if (!sec || !labs) return;

  const api = window.GocodEApi;
  let learnerCache = null;
  let pyodide = null;
  let loading = null;

  const editor = document.getElementById("lab-editor");
  const lineNumbers = document.getElementById("line-numbers");
  const output = document.getElementById("lab-output");
  const testsBox = document.getElementById("lab-tests");
  const status = document.getElementById("lab-status");
  const runBtn = document.getElementById("lab-run");
  const submitBtn = document.getElementById("lab-submit");
  const resetBtn = document.getElementById("lab-reset");
  const hintBtn = document.getElementById("lab-hint");
  const helpBtn = document.getElementById("lab-help");
  const helpPanel = document.getElementById("lab-help-panel");
  const helpText = document.getElementById("help-text");
  const helpStepLabel = document.getElementById("help-step-label");
  const helpPrev = document.getElementById("help-prev");
  const helpNext = document.getElementById("help-next");

  const labId = sec.safeLabId();
  const lab = labs.byId[labId];
  let helpStep = 0;

  function syncLineNumbers() {
    if (!editor || !lineNumbers) return;
    const count = Math.max(1, editor.value.split("\n").length);
    let html = "";
    for (let i = 1; i <= count; i += 1) html += i + (i === count ? "" : "\n");
    lineNumbers.textContent = html;
    lineNumbers.scrollTop = editor.scrollTop;
  }

  function showHelpStep() {
    if (!lab || !helpPanel) return;
    const steps = lab.help && lab.help.length ? lab.help : [lab.hint || "Relisez l'énoncé attentivement."];
    helpStep = Math.max(0, Math.min(helpStep, steps.length - 1));
    helpPanel.hidden = false;
    helpText.textContent = steps[helpStep];
    helpStepLabel.textContent = "Étape " + (helpStep + 1) + " / " + steps.length;
    helpPrev.disabled = helpStep === 0;
    helpNext.textContent = helpStep >= steps.length - 1 ? "Revenir au début" : "Étape suivante";
  }

  function requireAuth() {
    if (!learnerCache) {
      location.href = "index.html";
      return false;
    }
    return learnerCache.code;
  }

  function requirePaidLabAccess() {
    const code = requireAuth();
    if (!code) return false;
    const learner = learnerCache;
    const paidMonths = typeof learner?.paidMonths === "number" ? learner.paidMonths : (learner?.paidMonth ? 99 : 0);
    const openMonth = typeof learner?.calendarMonth === "number" ? learner.calendarMonth : 1;
    const monthMatch = String(lab?.moduleId || "").match(/m(\d+)$/);
    const monthNumber = monthMatch ? Number(monthMatch[1]) : 1;
    if (paidMonths >= monthNumber && openMonth >= monthNumber) return true;
    const root = document.getElementById("lab-root");
    if (root) {
      root.innerHTML = `
        <div class="panel paywall-panel">
          <p class="eyebrow">Accès gratuit terminé</p>
          <h1>Lab réservé au mois payé</h1>
          <p>Ce lab s'ouvre quand le mois correspondant est payé et que le calendrier l'a ouvert.</p>
          <a class="btn btn-primary" href="index.html">Retour à mes cours</a>
        </div>`;
    }
    return false;
  }

  async function saveProgress(labIdValue, score, passed) {
    if (!requireAuth() || !api) return;
    try {
      const data = await api.request("/api/lms/progress", {
        method: "POST",
        body: { action: "lab", moduleId: lab.moduleId, labId: labIdValue, score, passed }
      });
      learnerCache = data.learner;
    } catch (error) {
      status.textContent = error.message || "Progression non enregistrée.";
    }
  }

  function setOutput(text, kind) {
    output.textContent = text;
    output.dataset.kind = kind || "ok";
  }

  function indentBlock(source) {
    return String(source || "")
      .replace(/\r/g, "")
      .split("\n")
      .map((line) => "    " + line)
      .join("\n");
  }

  async function ensurePyodide() {
    if (pyodide) return pyodide;
    if (loading) return loading;
    status.textContent = "Chargement de Python dans le navigateur…";
    loading = loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" })
      .then((api) => {
        pyodide = api;
        status.textContent = "Python prêt. Écrivez votre code, puis Exécuter.";
        return api;
      })
      .catch((error) => {
        status.textContent = "Impossible de charger Python. Vérifiez votre connexion.";
        throw error;
      });
    return loading;
  }

  async function runStudent(code, setup) {
    const api = await ensurePyodide();
    const source = JSON.stringify(String(setup || "") + "\n" + String(code || ""));
    const runner = `
import sys
from io import StringIO
__student_src = ${source}
__out = ""
__error = None
__ns = {"__name__": "__main__"}
_buf = StringIO()
_old = sys.stdout
try:
    sys.stdout = _buf
    exec(__student_src, __ns, __ns)
    __out = _buf.getvalue()
except Exception as e:
    __error = f"{type(e).__name__}: {e}"
    __out = _buf.getvalue()
finally:
    sys.stdout = _old
`;
    await api.runPythonAsync(runner);
    const err = api.globals.get("__error");
    const out = api.globals.get("__out");
    return {
      out: out == null ? "" : String(out),
      error: err && String(err) !== "None" ? String(err) : null
    };
  }

  async function evalExpr(code, expr) {
    const api = await ensurePyodide();
    const source = JSON.stringify(String(code || ""));
    const expression = JSON.stringify(String(expr || "False"));
    const runner = `
__student_src = ${source}
__expr_src = ${expression}
__lab_ok = False
__ns = {"__name__": "__main__"}
try:
    exec(__student_src, __ns, __ns)
    __lab_ok = bool(eval(__expr_src, __ns, __ns))
except Exception:
    __lab_ok = False
`;
    await api.runPythonAsync(runner);
    return Boolean(api.globals.get("__lab_ok"));
  }

  function normalizeStdout(value) {
    return String(value || "").replace(/\r/g, "").trimEnd();
  }

  async function executeOnly() {
    const result = await runStudent(editor.value, "");
    if (result.error) {
      setOutput(result.error, "err");
      return null;
    }
    setOutput(result.out || "(aucune sortie)", "ok");
    return result;
  }

  async function runTests() {
    const code = editor.value;
    const rows = [];
    let passed = 0;

    for (const test of lab.tests) {
      let ok = false;
      let detail = "";
      try {
        if (test.check === "stdout" || test.check === "stdout_number" || test.check === "reexec") {
          const result = await runStudent(code, test.setup || "");
          if (result.error) detail = result.error;
          else if (test.check === "stdout_number") {
            const num = Number(String(result.out).trim().replace(",", "."));
            ok = num === Number(test.expected);
            detail = ok ? "OK" : "Obtenu : " + String(result.out).trim();
          } else {
            ok = normalizeStdout(result.out) === normalizeStdout(test.expected);
            detail = ok ? "OK" : "Obtenu : " + JSON.stringify(normalizeStdout(result.out));
          }
        } else if (test.check === "expr") {
          ok = await evalExpr(code, test.expr);
          detail = ok ? "OK" : "Assertion échouée";
        }
      } catch (error) {
        detail = String(error.message || error);
      }
      if (ok) passed += 1;
      rows.push({ name: test.name, ok, detail });
    }

    const score = Math.round((passed / lab.tests.length) * 100);
    const success = score === 100;
    testsBox.replaceChildren();
    rows.forEach((row) => {
      const li = document.createElement("li");
      li.className = row.ok ? "is-pass" : "is-fail";
      const title = document.createElement("strong");
      title.textContent = row.name;
      const info = document.createElement("span");
      info.textContent = row.detail;
      li.append(title, info);
      testsBox.append(li);
    });

    setOutput(
      success
        ? `Bravo. ${passed}/${lab.tests.length} tests réussis · Score ${score}%`
        : `${passed}/${lab.tests.length} tests réussis · Score ${score}% — corrigez puis soumettez à nouveau.`,
      success ? "ok" : "err"
    );
    await saveProgress(lab.id, score, success);
    status.textContent = success
      ? "Exercice validé. Votre progression est enregistrée."
      : "Pas encore validé. Relisez l'énoncé ou utilisez l'indice.";
    const continueLink = document.getElementById("lab-continue");
    if (continueLink) {
      continueLink.hidden = !success;
      if (success) continueLink.href = nextLabHref();
    }
    return { score, success };
  }

  function nextLabHref() {
    const siblings = labs.labs.filter((item) => item.moduleId === lab.moduleId);
    const index = siblings.findIndex((item) => item.id === lab.id);
    const next = siblings[index + 1];
    if (next) return "lab.html?lab=" + encodeURIComponent(next.id);
    return "exercice.html?module=" + encodeURIComponent(lab.moduleId) + "&type=quiz";
  }

  function renderShell() {
    if (!requirePaidLabAccess()) return;
    if (!lab) {
      document.getElementById("lab-root").textContent = "";
      const p = document.createElement("p");
      p.className = "empty panel";
      p.textContent = "Exercice introuvable ou identifiant non autorisé.";
      document.getElementById("lab-root").append(p);
      return;
    }
    document.getElementById("lab-title").textContent = lab.title;
    document.getElementById("lab-goal").textContent = lab.goal;
    document.getElementById("lab-prompt").textContent = lab.prompt;
    document.getElementById("lab-meta").textContent = lab.minutes + " min · niveau " + lab.level;
    editor.value = lab.starter;
    const moduleUrl = "module.html?id=" + encodeURIComponent(lab.moduleId);
    document.getElementById("back-module").href = moduleUrl;
    const backModule = document.getElementById("lab-back-module");
    if (backModule) backModule.href = moduleUrl;
    const finder = document.getElementById("lab-finder");
    if (finder) {
      const siblings = labs.labs.filter((item) => item.moduleId === lab.moduleId);
      finder.replaceChildren();
      siblings.forEach((item, index) => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = String(index + 1).padStart(2, "0") + " · " + item.title;
        if (item.id === lab.id) option.selected = true;
        finder.append(option);
      });
    }
    syncLineNumbers();
  }

  editor?.addEventListener("input", syncLineNumbers);
  editor?.addEventListener("scroll", () => {
    if (lineNumbers) lineNumbers.scrollTop = editor.scrollTop;
  });
  editor?.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    event.preventDefault();
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    editor.value = editor.value.slice(0, start) + "    " + editor.value.slice(end);
    editor.selectionStart = editor.selectionEnd = start + 4;
    syncLineNumbers();
  });

  runBtn?.addEventListener("click", async () => {
    runBtn.disabled = true;
    submitBtn.disabled = true;
    try { await executeOnly(); }
    finally {
      runBtn.disabled = false;
      submitBtn.disabled = false;
    }
  });

  submitBtn?.addEventListener("click", async () => {
    runBtn.disabled = true;
    submitBtn.disabled = true;
    status.textContent = "Correction en cours…";
    try { await runTests(); }
    finally {
      runBtn.disabled = false;
      submitBtn.disabled = false;
    }
  });

  resetBtn?.addEventListener("click", () => {
    if (!lab) return;
    editor.value = lab.starter;
    syncLineNumbers();
    setOutput("Éditeur réinitialisé.", "ok");
  });

  hintBtn?.addEventListener("click", () => {
    if (!lab) return;
    setOutput("Indice : " + lab.hint, "ok");
  });

  helpBtn?.addEventListener("click", () => {
    if (!lab) return;
    if (helpPanel && !helpPanel.hidden) {
      helpPanel.hidden = true;
      return;
    }
    helpStep = 0;
    showHelpStep();
  });

  helpPrev?.addEventListener("click", () => {
    if (!lab) return;
    helpStep -= 1;
    showHelpStep();
  });

  helpNext?.addEventListener("click", () => {
    if (!lab) return;
    const steps = lab.help && lab.help.length ? lab.help : [lab.hint];
    if (helpStep >= steps.length - 1) helpStep = 0;
    else helpStep += 1;
    showHelpStep();
  });

  document.getElementById("lab-finder")?.addEventListener("change", (event) => {
    const nextId = String(event.target.value || "");
    if (!labs.byId[nextId] || nextId === labId) return;
    location.href = "lab.html?lab=" + encodeURIComponent(nextId);
  });

  async function bootLab() {
    if (!api?.getToken()) {
      location.href = "index.html";
      return;
    }
    try {
      const data = await api.request("/api/lms/me");
      learnerCache = data.learner;
    } catch (_) {
      api.setToken("");
      location.href = "index.html";
      return;
    }
    renderShell();
    ensurePyodide().catch(() => {});
  }

  bootLab();
})();
