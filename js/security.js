window.GocodESecurity = (function () {
  const MODULE_RE = /^[a-z0-9]{2,20}$/;
  const LESSON_IDS = new Set(["l1", "l2", "l3"]);
  const LAB_IDS = new Set(["lab1", "lab2", "lab3", "lab4", "lab5", "lab6", "lab7", "lab8"]);
  const EXERCISE_TYPES = new Set(["quiz", "validation"]);
  const NIVEAU_RE = /^[a-z0-9-]{2,24}$/;
  const SCHOOL_IDS = new Set(["bureautique", "industrie", "design", "web", "python", "donnees", "algo"]);
  const TOOL_IDS = new Set([
    "html", "css", "js", "python", "sql", "git", "vscode", "excel", "word", "slides",
    "csv", "dash", "files", "design", "wire", "process", "grafcet", "plc", "algo", "notebook"
  ]);
  // Codes d'accès : lettres, chiffres et tirets.
  const CODE_RE = /^[A-Z0-9-]{6,32}$/;

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function cleanText(value, max) {
    return String(value ?? "")
      .replace(/[\u0000-\u001F\u007F]/g, "")
      .trim()
      .slice(0, max || 200);
  }

  function param(name) {
    const raw = new URLSearchParams(location.search).get(name);
    if (raw == null) return "";
    if (/[<>"'`;\\]|--|\/\*|\*\//.test(raw)) return "";
    return cleanText(raw, 64);
  }

  function safeModuleId() {
    const id = param("id") || param("module");
    return MODULE_RE.test(id) ? id : "";
  }

  function safeLessonId() {
    const id = param("lecon");
    return LESSON_IDS.has(id) ? id : "";
  }

  function safeLabId() {
    const id = param("lab");
    return LAB_IDS.has(id) ? id : "";
  }

  function safeExerciseType() {
    const type = param("type");
    return EXERCISE_TYPES.has(type) ? type : "quiz";
  }

  function safeNiveau(value) {
    const id = value == null || value === "" ? param("niveau") || param("id") : cleanText(value, 32);
    return NIVEAU_RE.test(id) ? id : "";
  }

  function safeSchoolId(value) {
    const id = value == null || value === "" ? param("id") || param("ecole") : cleanText(value, 32);
    return SCHOOL_IDS.has(id) ? id : "";
  }

  function safeCourseId(value) {
    const id = value == null || value === "" ? param("id") || param("cours") || param("niveau") : cleanText(value, 32);
    return NIVEAU_RE.test(id) ? id : "";
  }

  function safeToolId(value) {
    const id = value == null || value === "" ? param("tool") : cleanText(value, 24).toLowerCase();
    return TOOL_IDS.has(id) ? id : "";
  }

  function safeAccessCode(value) {
    const code = cleanText(value, 40)
      .replace(/[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g, "-")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .toUpperCase()
      .slice(0, 32);
    return CODE_RE.test(code) ? code : "";
  }

  async function sha256(text) {
    const data = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  return {
    escapeHtml,
    cleanText,
    param,
    safeModuleId,
    safeLessonId,
    safeLabId,
    safeExerciseType,
    safeNiveau,
    safeSchoolId,
    safeCourseId,
    safeToolId,
    safeAccessCode,
    sha256
  };
})();
