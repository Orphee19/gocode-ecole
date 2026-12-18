(function () {
  /**
   * Turn lesson text into speech that sounds like a real IT / office / data teacher.
   * Subtitles keep the original; only the spoken string is normalized.
   */
  function domainFromCourse(course) {
    const id = String(course?.id || course?.aliasOf || "").toLowerCase();
    const title = String(course?.title || "").toLowerCase();
    if (/^bur|bureautique|excel|word|powerpoint/.test(id + title)) return "office";
    if (/^data|donnees|sql|big ?data|pandas/.test(id + title)) return "data";
    if (/auto|industrie|grafcet/.test(id + title)) return "industry";
    if (/ux|figma|design/.test(id + title)) return "design";
    if (/html|css|js|dj|django|web|python|py|algo/.test(id + title)) return "code";
    return "code";
  }

  function speakIdentifier(name, lang, domain) {
    const parts = String(name).split("_").filter(Boolean);
    if (parts.length < 2) return name;
    if (lang === "en") {
      return parts.join(" ") + ", written with underscores";
    }
    // IT courses: teach the word "underscore" once the name is clear
    if (domain === "code" || domain === "data") {
      return parts.join(" ") + ", écrit avec un underscore entre les mots";
    }
    // Office: don't lecture on underscores
    return parts.join(" ");
  }

  function replaceSnakeCase(text, lang, domain) {
    return String(text).replace(/\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b/gi, (id) => {
      return speakIdentifier(id, lang, domain);
    });
  }

  function normalizeSpeakable(raw, opts) {
    const lang = opts?.lang === "en" ? "en" : "fr";
    const domain = opts?.domain || "code";
    let text = String(raw || "");

    // Keep human meaning; strip symbols TTS misreads
    text = text
      .replace(/→/g, lang === "en" ? ", then, " : ", puis, ")
      .replace(/⇒/g, lang === "en" ? ", so, " : ", donc, ")
      .replace(/×/g, lang === "en" ? " times " : " fois ")
      .replace(/÷/g, lang === "en" ? " divided by " : " divisé par ")
      .replace(/≠/g, lang === "en" ? " is not equal to " : " est différent de ")
      .replace(/≤/g, lang === "en" ? " less or equal " : " inférieur ou égal ")
      .replace(/≥/g, lang === "en" ? " greater or equal " : " supérieur ou égal ")
      .replace(/…/g, ",")
      .replace(/\.{3}/g, ",")
      .replace(/—|–/g, ", ")
      .replace(/\s*\/\s*/g, lang === "en" ? " or " : " ou ")
      .replace(/&/g, lang === "en" ? " and " : " et ")
      .replace(/@/g, " at ")
      .replace(/#/g, lang === "en" ? " number " : " numéro ")
      .replace(/%/g, lang === "en" ? " percent" : " pour cent")
      .replace(/\*/g, lang === "en" ? " times " : " fois ")
      .replace(/\+/g, lang === "en" ? " plus " : " plus ")
      .replace(/(?<![A-Za-z0-9])-(?![A-Za-z0-9])/g, " ")
      .replace(/[{}[\]<>]/g, " ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/"([^"]+)"/g, lang === "en" ? ", quote $1 end quote, " : ", guillemets $1, ")
      .replace(/'([^']+)'/g, "$1");

    // snake_case before leftover underscores
    text = replaceSnakeCase(text, lang, domain);

    // Remaining lone underscores (e.g. teaching the character)
    if (lang === "fr") {
      text = text
        .replace(/underscore/gi, "underscore")
        .replace(/_/g, domain === "office" ? " " : " underscore ")
        .replace(/\bFCFA\b/gi, "francs C F A")
        .replace(/\bQCM\b/g, "Q C M")
        .replace(/\bHTML\b/g, "H T M L")
        .replace(/\bCSS\b/g, "C S S")
        .replace(/\bSQL\b/g, "S Q L")
        .replace(/\bAPI\b/g, "A P I")
        .replace(/\bCSV\b/g, "C S V")
        .replace(/\bPDF\b/g, "P D F")
        .replace(/\bVBA\b/g, "V B A")
        .replace(/\bGRAFCET\b/gi, "grafcet")
        .replace(/\bint\s*\(\s*\.\.\.\s*\)/gi, "la fonction int")
        .replace(/\bint\s*\(/gi, "int de ")
        .replace(/\bstr\b/g, "string")
        .replace(/\bfloat\b/g, "float")
        .replace(/\bbool\b/g, "booléen")
        .replace(/\bprint\b/g, "print")
        .replace(/\binput\b/g, "input")
        .replace(/\bdef\b/g, "def")
        .replace(/\bNameError\b/g, "Name Error")
        .replace(/\b(\d)\.(\d+)/g, "$1 virgule $2"); // 0.18 → spoken decimal
    } else {
      text = text
        .replace(/_/g, domain === "office" ? " " : " underscore ")
        .replace(/\bFCFA\b/gi, "C F A francs")
        .replace(/\bint\s*\(\s*\.\.\.\s*\)/gi, "the int function")
        .replace(/\bint\s*\(/gi, "int of ");
    }

    // Soften colon lists for TTS
    text = text
      .replace(/:\s*/g, ", ")
      .replace(/\(\s*/g, ", ")
      .replace(/\s*\)/g, ",")
      .replace(/\s{2,}/g, " ")
      .replace(/\s+,/g, ",")
      .replace(/,\s*,+/g, ",")
      .replace(/^\s*,\s*|\s*,\s*$/g, "")
      .trim();

    return text;
  }

  function voiceTuning(lang, domain) {
    // Slightly slower + warm for teaching; office even calmer
    if (lang === "en") {
      return { rate: domain === "office" ? 0.95 : 0.98, pitch: 1 };
    }
    return {
      rate: domain === "office" ? 0.9 : domain === "data" ? 0.92 : 0.93,
      pitch: 1.02
    };
  }

  /** Mark key terms with **like this** — spoken slower and slightly higher for emphasis. */
  function splitEmphasis(text) {
    const raw = String(text || "");
    const parts = [];
    const re = /\*\*([^*]+)\*\*/g;
    let last = 0;
    let m;
    while ((m = re.exec(raw))) {
      if (m.index > last) {
        parts.push({ text: raw.slice(last, m.index), emphasize: false });
      }
      parts.push({ text: m[1], emphasize: true });
      last = m.index + m[0].length;
    }
    if (last < raw.length) parts.push({ text: raw.slice(last), emphasize: false });
    if (!parts.length) parts.push({ text: raw, emphasize: false });
    return parts.filter((p) => p.text && p.text.trim());
  }

  function stripEmphasisMarks(text) {
    return String(text || "").replace(/\*\*([^*]+)\*\*/g, "$1");
  }

  /** One continuous utterance — no micro-pauses between word chunks. */
  function speakFluent(text, opts) {
    return new Promise((resolve) => {
      if (!window.speechSynthesis || !text) {
        resolve();
        return;
      }
      const lang = opts?.lang === "en" ? "en" : "fr";
      const domain = opts?.domain || "code";
      const base = voiceTuning(lang, domain);
      const voice = opts?.voice || null;
      const volume = typeof opts?.volume === "number" ? opts.volume : 1;
      const plain = stripEmphasisMarks(text);
      const spoken = normalizeSpeakable(plain, { lang, domain });
      if (!spoken.trim()) {
        resolve();
        return;
      }

      // Estimate duration for progress (~14 chars/sec FR pedagogical)
      const estMs = Math.max(1800, Math.round((spoken.length / 13.5) * 1000 / base.rate));
      const started = performance.now();
      let raf = 0;
      const onProgress = typeof opts?.onProgress === "function" ? opts.onProgress : null;

      function tick() {
        if (onProgress) {
          const t = Math.min(1, (performance.now() - started) / estMs);
          onProgress(t);
        }
        raf = requestAnimationFrame(tick);
      }
      if (onProgress) raf = requestAnimationFrame(tick);

      const utter = new SpeechSynthesisUtterance(spoken);
      utter.lang = lang === "en" ? "en-US" : "fr-FR";
      if (voice) utter.voice = voice;
      utter.rate = base.rate;
      utter.pitch = base.pitch;
      utter.volume = Math.max(0, Math.min(1, volume));
      utter.onboundary = () => {
        if (onProgress) {
          const t = Math.min(0.98, (performance.now() - started) / estMs);
          onProgress(t);
        }
      };
      utter.onend = () => {
        if (raf) cancelAnimationFrame(raf);
        if (onProgress) onProgress(1);
        resolve();
      };
      utter.onerror = () => {
        if (raf) cancelAnimationFrame(raf);
        resolve();
      };
      // Avoid cancel→speak race that causes stutter
      window.setTimeout(() => speechSynthesis.speak(utter), 20);
    });
  }

  function estimateMs(text, lang, domain) {
    const plain = stripEmphasisMarks(text || "");
    const spoken = normalizeSpeakable(plain, { lang: lang || "fr", domain: domain || "code" });
    const rate = voiceTuning(lang || "fr", domain || "code").rate;
    return Math.max(1800, Math.round((spoken.length / 13.5) * 1000 / rate));
  }

  window.GocodESpeak = {
    domainFromCourse,
    normalizeSpeakable,
    voiceTuning,
    speakIdentifier,
    splitEmphasis,
    stripEmphasisMarks,
    speakFluent,
    estimateMs
  };
})();