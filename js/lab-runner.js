(function () {
  const sec = window.GocodESecurity;
  const labs = window.LAB_DATA;
  if (!sec || !labs) return;

  const KEY = "gocode.lms.v1";
  const SESSION = "gocode.lms.session";
  let pyodide = null;
  let loading = null;

  const editor = document.getElementById("lab-editor");
  const output = document.getElementById("lab-output");
  const testsBox = document.getElementById("lab-tests");
  const status = document.getElementById("lab-status");
  const runBtn = document.getElementById("lab-run");
  const submitBtn = document.getElementById("lab-submit");
  const resetBtn = document.getElementById("lab-reset");
  const hintBtn = document.getElementById("lab-hint");

  const labId = sec.safeLabId();
  const lab = labs.byId[labId];

  function sessionCode() {
    try { return JSON.parse(sessionStorage.getItem(SESSION))?.code || ""; }
    catch { return ""; }
  }

  function requireAuth() {
    const code = sec.safeAccessCode(sessionCode());
    if (!code) {
      location.href = "index.html";
      return false;
    }
    return code;
  }

  function loadDb() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { learners: {} }; }
    catch { return { learners: {} }; }
  }

  function saveProgress(labIdValue, score, passed) {
    const code = requireAuth();
    if (!code) return;
    const db = loadDb();
    const learner = db.learners[code];
    if (!learner) return;
    const moduleId = lab.moduleId;
    const progress = learner.progress[moduleId] || {
      lessonsDone: [],
      labsDone: [],
      quizScore: null,
      quizPassed: false,
      validationScore: null,
      validationPassed: false
    };
    progress.labsDone = Array.isArray(progress.labsDone) ? progress.labsDone : [];
    progress.labScores = progress.labScores || {};
    progress.labScores[labIdValue] = score;
    if (passed && !progress.labsDone.includes(labIdValue)) progress.labsDone.push(labIdValue);
    learner.progress[moduleId] = progress;
    learner.updatedAt = new Date().toISOString();
    localStorage.setItem(KEY, JSON.stringify(db));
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
    saveProgress(lab.id, score, success);
    status.textContent = success
      ? "Exercice validé. Votre progression est enregistrée."
      : "Pas encore validé. Relisez l'énoncé ou utilisez l'indice.";
    return { score, success };
  }

  function renderShell() {
    if (!requireAuth()) return;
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
    document.getElementById("back-module").href = "module.html?id=" + encodeURIComponent(lab.moduleId);
  }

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
    editor.value = lab.starter;
    setOutput("Éditeur réinitialisé.", "ok");
  });

  hintBtn?.addEventListener("click", () => {
    setOutput("Indice : " + lab.hint, "ok");
  });

  renderShell();
  ensurePyodide().catch(() => {});
})();
