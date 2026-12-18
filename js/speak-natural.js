(function () {
  /**
   * Pedagogical speech helpers: natural TTS text + one continuous timeline
   * synced to on-screen schemas (no stop/start gaps between steps).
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
    if (lang === "en") return parts.join(" ");
    // Prepared scripts already explain underscore — just say the words fluidly
    return parts.join(" ");
  }

  function replaceSnakeCase(text, lang, domain) {
    return String(text).replace(/\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b/gi, (id) => {
      return speakIdentifier(id, lang, domain);
    });
  }

  function stripEmphasisMarks(text) {
    return String(text || "").replace(/\*\*([^*]+)\*\*/g, "$1");
  }

  function normalizeSpeakable(raw, opts) {
    const lang = opts?.lang === "en" ? "en" : "fr";
    const domain = opts?.domain || "code";
    const light = opts?.light !== false; // default light for fluidity
    let text = stripEmphasisMarks(raw);

    text = text
      .replace(/→/g, lang === "en" ? ", then " : ", puis ")
      .replace(/×/g, lang === "en" ? " times " : " fois ")
      .replace(/—|–/g, ", ")
      .replace(/_/g, " ");

    text = replaceSnakeCase(text, lang, domain);

    if (!light) {
      text = text
        .replace(/"([^"]+)"/g, "$1")
        .replace(/\bFCFA\b/gi, lang === "en" ? "CFA francs" : "francs CFA")
        .replace(/\bQCM\b/g, "QCM");
    } else {
      // Light path: keep natural French, minimal interference
      text = text
        .replace(/\bFCFA\b/gi, lang === "en" ? "CFA francs" : "francs CFA")
        .replace(/"([^"]+)"/g, "$1");
    }

    text = text
      .replace(/\s{2,}/g, " ")
      .replace(/\s+,/g, ",")
      .replace(/,\s*,+/g, ",")
      .trim();

    return text;
  }

  function voiceTuning(lang, domain) {
    // Closer to 1.0 = more natural; avoid overly slow "robot teacher"
    if (lang === "en") return { rate: 1, pitch: 1 };
    return {
      rate: domain === "office" ? 0.98 : 1,
      pitch: 1
    };
  }

  function estimateMs(text, lang, domain) {
    const spoken = normalizeSpeakable(text || "", { lang: lang || "fr", domain: domain || "code", light: true });
    const rate = voiceTuning(lang || "fr", domain || "code").rate;
    // ~15 chars/sec at rate 1 for French TTS
    return Math.max(1200, Math.round((spoken.length / 15) * 1000 / rate));
  }

  function buildTimeline(beats, opts) {
    const lang = opts?.lang === "en" ? "en" : "fr";
    const domain = opts?.domain || "code";
    const segments = [];
    let full = "";

    (beats || []).forEach((beat, i) => {
      let piece = normalizeSpeakable(beat.speak || beat.say || "", { lang, domain, light: true });
      if (!piece) return;
      if (full) {
        const trimmed = full.trimEnd();
        if (/[.!?…]$/.test(trimmed)) full = trimmed + " ";
        else full = trimmed + ". ";
      }
      const start = full.length;
      full += piece;
      segments.push({
        index: typeof beat._index === "number" ? beat._index : i,
        start,
        end: full.length,
        beat
      });
    });

    return { text: full.trim(), segments };
  }

  function waitVoices(ms) {
    return new Promise((resolve) => {
      if (!window.speechSynthesis) {
        resolve();
        return;
      }
      if (speechSynthesis.getVoices().length) {
        resolve();
        return;
      }
      const done = () => {
        speechSynthesis.removeEventListener("voiceschanged", done);
        resolve();
      };
      speechSynthesis.addEventListener("voiceschanged", done);
      window.setTimeout(done, ms || 800);
    });
  }

  /**
   * Speak many beats as ONE utterance. Schemas switch via word boundaries (charIndex).
   */
  function speakTimeline(beats, opts) {
    return new Promise(async (resolve) => {
      if (!window.speechSynthesis || !beats || !beats.length) {
        resolve();
        return;
      }
      await waitVoices();
      const lang = opts?.lang === "en" ? "en" : "fr";
      const domain = opts?.domain || "code";
      const volume = typeof opts?.volume === "number" ? opts.volume : 1;
      const voice = opts?.voice || null;
      const onBeat = typeof opts?.onBeat === "function" ? opts.onBeat : null;
      const onProgress = typeof opts?.onProgress === "function" ? opts.onProgress : null;
      const shouldStop = typeof opts?.shouldStop === "function" ? opts.shouldStop : () => false;

      const { text, segments } = buildTimeline(beats, { lang, domain });
      if (!text || !segments.length) {
        resolve();
        return;
      }

      if (onBeat) onBeat(segments[0].index, segments[0].beat);
      const estMs = estimateMs(text, lang, domain);
      const started = performance.now();
      let lastBeat = segments[0].index;
      let raf = 0;

      function beatAt(charIndex) {
        for (let i = segments.length - 1; i >= 0; i -= 1) {
          if (charIndex >= segments[i].start) return segments[i];
        }
        return segments[0];
      }

      function tick() {
        if (shouldStop()) {
          cancelAnimationFrame(raf);
          return;
        }
        const t = Math.min(0.99, (performance.now() - started) / estMs);
        if (onProgress) onProgress(t, lastBeat);
        raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);

      const base = voiceTuning(lang, domain);
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang === "en" ? "en-US" : "fr-FR";
      if (voice) utter.voice = voice;
      utter.rate = base.rate;
      utter.pitch = base.pitch;
      utter.volume = Math.max(0, Math.min(1, volume));

      utter.onboundary = (event) => {
        if (shouldStop()) return;
        const charIndex = typeof event.charIndex === "number" ? event.charIndex : 0;
        const seg = beatAt(charIndex);
        if (seg.index !== lastBeat) {
          lastBeat = seg.index;
          if (onBeat) onBeat(seg.index, seg.beat);
        }
        const t = text.length ? Math.min(0.99, charIndex / text.length) : 0;
        if (onProgress) onProgress(Math.max(t, (performance.now() - started) / estMs * 0.5), lastBeat);
      };

      utter.onend = () => {
        cancelAnimationFrame(raf);
        if (onProgress) onProgress(1, lastBeat);
        resolve();
      };
      utter.onerror = () => {
        cancelAnimationFrame(raf);
        resolve();
      };

      // Let cancel settle, then speak once — avoids Chrome stutter
      window.setTimeout(() => {
        if (shouldStop()) {
          cancelAnimationFrame(raf);
          resolve();
          return;
        }
        try {
          speechSynthesis.resume();
        } catch (_) {}
        speechSynthesis.speak(utter);
      }, 50);
    });
  }

  /** Single-line fluent speak (legacy helper). */
  function speakFluent(text, opts) {
    return speakTimeline([{ speak: text, say: text, _index: 0 }], {
      ...opts,
      onBeat: undefined,
      onProgress: opts?.onProgress
        ? (t) => opts.onProgress(t)
        : undefined
    });
  }

  window.GocodESpeak = {
    domainFromCourse,
    normalizeSpeakable,
    voiceTuning,
    speakIdentifier,
    stripEmphasisMarks,
    speakFluent,
    speakTimeline,
    buildTimeline,
    estimateMs,
    waitVoices
  };
})();
