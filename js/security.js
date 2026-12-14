window.GocodESecurity = (function () {
  const MODULE_IDS = new Set(["m1", "m2", "m3"]);
  const LESSON_IDS = new Set(["l1", "l2", "l3"]);
  const LAB_IDS = new Set(["lab1", "lab2", "lab3", "lab4", "lab5", "lab6", "lab7", "lab8"]);
  const EXERCISE_TYPES = new Set(["quiz", "validation"]);
  const NIVEAUX = new Set(["n1", "n2", "complet"]);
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
    // Refuse characters typical of injection / path tricks. No SQL backend: whitelist only.
    if (/[<>"'`;\\]|--|\/\*|\*\//.test(raw)) return "";
    return cleanText(raw, 64);
  }

  function safeModuleId() {
    const id = param("id") || param("module");
    return MODULE_IDS.has(id) ? id : "";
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
    return NIVEAUX.has(value) ? value : "";
  }

  function safeAccessCode(value) {
    // Normalise tirets typographiques / espaces (copie WhatsApp, Word…).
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
    safeAccessCode,
    sha256
  };
})();
