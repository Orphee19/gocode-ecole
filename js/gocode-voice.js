(function () {
  const VOICE_KEY = "gocode-voice-lang";
  const bound = new WeakMap();
  let voicesReady = false;

  function voiceLang() {
    const saved = localStorage.getItem(VOICE_KEY);
    if (saved === "en" || saved === "fr") return saved;
    return "fr";
  }

  function setVoiceLang(next) {
    const value = next === "en" ? "en" : "fr";
    if (value === voiceLang()) return;
    localStorage.setItem(VOICE_KEY, value);
    document.dispatchEvent(new CustomEvent("gocode:voice", { detail: { lang: value } }));
  }

  function stopSpeech() {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
  }

  function scoreVoice(voice, lang) {
    const name = String(voice.name || "").toLowerCase();
    const code = String(voice.lang || "").toLowerCase();
    let score = 0;
    if (lang === "fr") {
      if (/^fr[-_]?fr/.test(code)) score += 6;
      else if (/^fr/.test(code)) score += 3;
      if (/denise|thomas|julie|pauline|marie|claude|google français|google french|remy|henri|brigitte/.test(name)) score += 10;
      if (/hortense/.test(name) && !/natural|online|neural/.test(name)) score -= 4; // often more robotic
    } else {
      if (/^en[-_]?(us|gb)/.test(code)) score += 5;
      else if (/^en/.test(code)) score += 3;
      if (/aria|jenny|guy|sara|sonia|google us|google uk|natural|andrew|emma/.test(name)) score += 10;
    }
    if (/natural|neural|online \(natural\)|online|enhanced|premium|wavenet|studio|multilingual/.test(name)) score += 16;
    if (/google/.test(name)) score += 8;
    if (/microsoft/.test(name) && /online|natural|neural/.test(name)) score += 10;
    if (/compact|mobile|espeak|robot|whisper|desktop/.test(name)) score -= 14;
    if (voice.localService === false) score += 5;
    return score;
  }

  function pickVoice(lang) {
    if (!window.speechSynthesis) return null;
    const want = lang === "en" ? /^en/i : /^fr/i;
    const list = speechSynthesis.getVoices().filter((v) => want.test(v.lang || ""));
    if (!list.length) return null;
    return list.slice().sort((a, b) => scoreVoice(b, lang) - scoreVoice(a, lang))[0];
  }

  function waitVoices() {
    return new Promise((resolve) => {
      if (!window.speechSynthesis) {
        resolve();
        return;
      }
      const ready = () => speechSynthesis.getVoices().length > 0;
      if (ready()) {
        voicesReady = true;
        resolve();
        return;
      }
      const onChange = () => {
        if (!ready()) return;
        voicesReady = true;
        speechSynthesis.removeEventListener("voiceschanged", onChange);
        resolve();
      };
      speechSynthesis.addEventListener("voiceschanged", onChange);
      window.setTimeout(() => {
        speechSynthesis.removeEventListener("voiceschanged", onChange);
        resolve();
      }, 1200);
    });
  }

  if (typeof window !== "undefined" && window.speechSynthesis) {
    waitVoices();
  }

  function splitLines(text) {
    return String(text || "")
      .split(/(?<=[.!?…])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function captionsFor(kind) {
    const pack = window.GOCODE_VIDEOS?.captionsFor?.(voiceLang()) || {};
    if (kind === "welcome") {
      return {
        title: pack.welcomeTitle || "",
        body: pack.welcomeBody || "",
        lines: pack.welcomeLines || splitLines(pack.welcomeBody || "")
      };
    }
    return {
      title: pack.lessonTitle || "",
      body: pack.lessonBody || "",
      lines: pack.lessonLines || splitLines(pack.lessonBody || "")
    };
  }

  function ensureStage(shell, video) {
    let stage = shell.querySelector(".video-voice-stage");
    if (stage) return stage;
    stage = document.createElement("div");
    stage.className = "video-voice-stage";
    stage.innerHTML = `
      <div class="video-subtitles" aria-live="polite">
        <p class="video-subtitles-text">Appuyez sur Écouter pour démarrer l’explication.</p>
      </div>
      <div class="video-voice-bar" role="group" aria-label="Lecture pédagogique">
        <button type="button" class="btn btn-primary btn-sm video-listen-btn" data-listen>Écouter</button>
        <button type="button" class="btn btn-ghost btn-sm" data-stop hidden>Pause</button>
        <span class="video-voice-label">Voix</span>
        <button type="button" class="video-voice-btn" data-voice="fr" aria-pressed="false">FR</button>
        <button type="button" class="video-voice-btn" data-voice="en" aria-pressed="false">EN</button>
      </div>
    `;
    if (video) video.after(stage);
    else shell.append(stage);
    return stage;
  }

  function speakLine(text, lang, domain) {
    return new Promise((resolve) => {
      if (!window.speechSynthesis || !text) {
        resolve();
        return;
      }
      const spoken = window.GocodESpeak?.normalizeSpeakable?.(text, { lang, domain: domain || "code" }) || text;
      const utter = new SpeechSynthesisUtterance(spoken);
      utter.lang = lang === "en" ? "en-US" : "fr-FR";
      const tune = window.GocodESpeak?.voiceTuning?.(lang, domain || "code") || { rate: 0.93, pitch: 1.02 };
      utter.rate = tune.rate;
      utter.pitch = tune.pitch;
      utter.volume = 1;
      const voice = pickVoice(lang);
      if (voice) utter.voice = voice;
      utter.onend = () => window.setTimeout(resolve, 220);
      utter.onerror = () => resolve();
      speechSynthesis.speak(utter);
    });
  }

  function bindPlayer(video, options) {
    if (!video) return;
    const kind = (options && options.kind) || "lesson";
    const shell = video.closest(".lesson-video") || video.parentElement;
    if (!shell) return;

    // Visual only — narration is the real audio track
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.removeAttribute("controls");
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("loop", "");

    const stage = ensureStage(shell, video);
    const subText = stage.querySelector(".video-subtitles-text");
    const listenBtn = stage.querySelector("[data-listen]");
    const stopBtn = stage.querySelector("[data-stop]");
    const state = bound.get(video) || { kind, playing: false, token: 0 };
    state.kind = kind;

    function syncLangButtons() {
      const current = voiceLang();
      stage.querySelectorAll("[data-voice]").forEach((btn) => {
        const on = btn.getAttribute("data-voice") === current;
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.classList.toggle("is-on", on);
      });
    }

    function setPlayingUi(on) {
      state.playing = on;
      if (listenBtn) {
        listenBtn.textContent = on ? "En cours…" : "Écouter";
        listenBtn.disabled = on;
      }
      if (stopBtn) stopBtn.hidden = !on;
    }

    function showSub(text) {
      if (subText) subText.textContent = text || "";
    }

    async function stopAll() {
      state.token += 1;
      stopSpeech();
      try { video.pause(); } catch (_) {}
      setPlayingUi(false);
    }

    async function playNarration() {
      await waitVoices();
      await stopAll();
      const token = state.token;
      const lang = voiceLang();
      const caps = captionsFor(state.kind);
      const lines = (caps.lines && caps.lines.length) ? caps.lines : splitLines(caps.body);
      if (!lines.length) {
        showSub("Aucune explication audio pour cette leçon.");
        return;
      }

      setPlayingUi(true);
      try {
        video.currentTime = 0;
        video.muted = true;
        await video.play();
      } catch (_) {
        // Autoplay may fail — narration still works
      }

      for (let i = 0; i < lines.length; i += 1) {
        if (token !== state.token) return;
        showSub(lines[i]);
        await speakLine(lines[i], lang);
      }

      if (token !== state.token) return;
      try { video.pause(); } catch (_) {}
      setPlayingUi(false);
      showSub(lang === "en" ? "Done. Read the lesson below, then practice." : "Terminé. Lisez la leçon ci-dessous, puis pratiquez.");
    }

    if (!bound.has(video)) {
      listenBtn?.addEventListener("click", () => {
        playNarration();
      });
      stopBtn?.addEventListener("click", () => {
        stopAll();
        showSub(voiceLang() === "en" ? "Paused." : "En pause. Reprenez quand vous voulez.");
      });
      stage.querySelectorAll("[data-voice]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = btn.getAttribute("data-voice");
          setVoiceLang(next);
          syncLangButtons();
          if (state.playing) playNarration();
          else {
            const caps = captionsFor(state.kind);
            showSub((caps.lines && caps.lines[0]) || caps.body || "");
          }
        });
      });
      document.addEventListener("gocode:voice", () => syncLangButtons());
      bound.set(video, state);
    }

    syncLangButtons();
    const caps = captionsFor(kind);
    showSub((caps.lines && caps.lines[0]) || caps.body || "Appuyez sur Écouter pour démarrer l’explication.");
  }

  window.GocodEVoice = {
    voiceLang,
    setVoiceLang,
    stop: stopSpeech,
    pickVoice,
    bindPlayer,
    captionsFor,
    ready: () => voicesReady
  };
})();
