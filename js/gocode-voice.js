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

  function stop() {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
  }

  function scoreVoice(voice, lang) {
    const name = String(voice.name || "").toLowerCase();
    const code = String(voice.lang || "").toLowerCase();
    let score = 0;
    if (lang === "fr") {
      if (/^fr/.test(code)) score += 4;
      if (/denise|thomas|julie|pauline|hortense|marie|claude|google français|google french/.test(name)) score += 8;
    } else {
      if (/^en/.test(code)) score += 4;
      if (/aria|jenny|guy|sara|sonia|google us|google uk|natural/.test(name)) score += 8;
    }
    if (/natural|neural|online|enhanced|premium|wavenet|studio/.test(name)) score += 12;
    if (/google/.test(name)) score += 6;
    if (/microsoft/.test(name) && /online|natural/.test(name)) score += 5;
    if (/compact|mobile|espeak|robot|whisper/.test(name)) score -= 12;
    if (voice.localService === false) score += 3;
    return score;
  }

  function pickVoice(lang) {
    if (!window.speechSynthesis) return null;
    const want = lang === "en" ? /^en/i : /^fr/i;
    const list = speechSynthesis.getVoices().filter((v) => want.test(v.lang || ""));
    if (!list.length) return null;
    return list.slice().sort((a, b) => scoreVoice(b, lang) - scoreVoice(a, lang))[0];
  }

  if (typeof window !== "undefined" && window.speechSynthesis) {
    const mark = () => {
      if (speechSynthesis.getVoices().length) voicesReady = true;
    };
    mark();
    speechSynthesis.addEventListener("voiceschanged", mark);
  }

  function speak(text, opts) {
    if (!window.speechSynthesis || !text) return null;
    stop();
    const lang = (opts && opts.lang) || voiceLang();
    const utter = new SpeechSynthesisUtterance(String(text));
    utter.lang = lang === "en" ? "en-US" : "fr-FR";
    utter.rate = lang === "fr" ? 0.98 : 1;
    utter.pitch = 1;
    utter.volume = 1;
    const voice = pickVoice(lang);
    if (voice) utter.voice = voice;
    if (opts && typeof opts.onStart === "function") utter.onstart = opts.onStart;
    if (opts && typeof opts.onEnd === "function") {
      utter.onend = opts.onEnd;
      utter.onerror = opts.onEnd;
    }
    window.setTimeout(() => speechSynthesis.speak(utter), 40);
    return utter;
  }

  function captionsFor(kind) {
    const pack = window.GOCODE_VIDEOS?.captionsFor?.(voiceLang()) || {};
    if (kind === "welcome") {
      return { title: pack.welcomeTitle || "", body: pack.welcomeBody || "" };
    }
    return { title: pack.lessonTitle || "", body: pack.lessonBody || "" };
  }

  function ensureStage(shell) {
    let stage = shell.querySelector(".video-voice-stage");
    if (stage) return stage;
    stage = document.createElement("div");
    stage.className = "video-voice-stage";
    stage.innerHTML = `
      <div class="video-voice-bar" role="group" aria-label="Voix">
        <span class="video-voice-label">Voix</span>
        <button type="button" class="video-voice-btn" data-voice="fr" aria-pressed="false">FR</button>
        <button type="button" class="video-voice-btn" data-voice="en" aria-pressed="false">EN</button>
      </div>
      <div class="video-subtitles" aria-live="polite" hidden>
        <p class="video-subtitles-text"></p>
      </div>
    `;
    const video = shell.querySelector("video");
    if (video) video.after(stage);
    else shell.append(stage);
    return stage;
  }

  function bindPlayer(video, options) {
    if (!video) return;
    const kind = (options && options.kind) || "lesson";
    const shell = video.closest(".lesson-video") || video.parentElement;
    if (!shell) return;

    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("muted", "");

    const stage = ensureStage(shell);
    const subBox = stage.querySelector(".video-subtitles");
    const subText = stage.querySelector(".video-subtitles-text");
    const state = { kind, speaking: false };

    function syncButtons() {
      const current = voiceLang();
      stage.querySelectorAll("[data-voice]").forEach((btn) => {
        const on = btn.getAttribute("data-voice") === current;
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.classList.toggle("is-on", on);
      });
    }

    function showSubs(text) {
      if (!subBox || !subText) return;
      if (!text) {
        subBox.hidden = true;
        subText.textContent = "";
        return;
      }
      subText.textContent = text;
      subBox.hidden = false;
    }

    function narrate() {
      const caps = captionsFor(state.kind);
      const line = caps.body;
      if (!line) {
        showSubs("");
        return;
      }
      showSubs(line);
      state.speaking = true;
      speak(line, {
        lang: voiceLang(),
        onStart: () => showSubs(line),
        onEnd: () => {
          state.speaking = false;
          if (video.paused || video.ended) showSubs("");
        }
      });
    }

    if (!bound.has(video)) {
      stage.querySelectorAll("[data-voice]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = btn.getAttribute("data-voice");
          setVoiceLang(next);
          syncButtons();
          if (!video.paused) narrate();
          else showSubs(captionsFor(state.kind).body || "");
        });
      });

      video.addEventListener("play", () => {
        video.muted = true;
        narrate();
      });
      video.addEventListener("volumechange", () => {
        // Clip audio stays off — only the pedagogical voice may speak
        if (!video.muted) video.muted = true;
      });
      video.addEventListener("pause", () => {
        stop();
        showSubs("");
      });
      video.addEventListener("ended", () => {
        stop();
        showSubs("");
      });

      document.addEventListener("gocode:voice", () => {
        syncButtons();
        if (!video.paused) narrate();
      });

      bound.set(video, state);
    } else {
      bound.get(video).kind = kind;
    }

    syncButtons();
  }

  window.GocodEVoice = {
    voiceLang,
    setVoiceLang,
    speak,
    stop,
    pickVoice,
    bindPlayer,
    captionsFor,
    ready: () => voicesReady
  };
})();
