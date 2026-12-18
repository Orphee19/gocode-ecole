(function () {
  function prefix() {
    const path = String(location.pathname || "");
    return path.includes("/cours/") || /\/cours\/?$/.test(path) ? "../" : "";
  }

  function asset(rel) {
    return prefix() + rel;
  }

  const POSES = [
    "assets/mascot/gocode-mascot.jpg",
    "assets/mascot/gocode-mascot-pose-explain.jpg",
    "assets/mascot/gocode-mascot-pose-desk.jpg",
    "assets/mascot/gocode-mascot-teacher-side.jpg"
  ];

  function poses() {
    return POSES.map(asset);
  }

  function teacherSide() {
    return asset("assets/mascot/gocode-mascot-teacher-side.jpg");
  }

  /** Pedagogical beats: speech + schema HTML + optional pose index */
  const SCRIPTS = {
    welcome: {
      fr: [
        {
          say: "Salut ! Je suis l’ourson GocodE, ton prof sur la plateforme.",
          schema: `
            <div class="schema-card">
              <p class="schema-kicker">Accueil</p>
              <h3>Ton prof GocodE</h3>
              <p>Je t’accompagne à chaque leçon : je parle, tu vois le schéma, tu pratiques.</p>
            </div>`
        },
        {
          say: "Ici, on apprend en faisant, pas seulement en lisant.",
          schema: `
            <div class="schema-flow">
              <div class="schema-node is-on">Lire</div>
              <span class="schema-arrow">→</span>
              <div class="schema-node is-on">Faire</div>
              <span class="schema-arrow">→</span>
              <div class="schema-node">Vérifier</div>
            </div>
            <p class="schema-note">Chaque idée a un exemple, puis un exercice.</p>`
        },
        {
          say: "D’abord la leçon, puis la pratique, ensuite le QCM, et enfin le badge.",
          schema: `
            <ol class="schema-path">
              <li class="is-on"><strong>1. Leçon</strong><span>Objectif + exemple</span></li>
              <li class="is-on"><strong>2. Pratique</strong><span>Atelier / exercice</span></li>
              <li class="is-on"><strong>3. QCM</strong><span>Score à 70 %</span></li>
              <li class="is-on"><strong>4. Badge</strong><span>Validation du module</span></li>
            </ol>`
        }
      ],
      en: [
        {
          say: "Hi! I’m the GocodE bear, your teacher on the platform.",
          schema: `<div class="schema-card"><p class="schema-kicker">Welcome</p><h3>Your GocodE teacher</h3><p>I guide each lesson: I speak, you see the diagram, then you practice.</p></div>`
        },
        {
          say: "Here we learn by doing, not only by reading.",
          schema: `<div class="schema-flow"><div class="schema-node is-on">Read</div><span class="schema-arrow">→</span><div class="schema-node is-on">Do</div><span class="schema-arrow">→</span><div class="schema-node">Check</div></div>`
        },
        {
          say: "First the lesson, then practice, then the quiz, and finally the badge.",
          schema: `<ol class="schema-path"><li class="is-on"><strong>1. Lesson</strong></li><li class="is-on"><strong>2. Practice</strong></li><li class="is-on"><strong>3. Quiz</strong></li><li class="is-on"><strong>4. Badge</strong></li></ol>`
        }
      ]
    },
    "premier-script": {
      fr: [
        {
          say: "Objectif : afficher un message et un calcul, comme le total d’une course de taxi en FCFA.",
          schema: `
            <div class="schema-card">
              <p class="schema-kicker">Premier script</p>
              <h3>De l’idée au résultat</h3>
              <div class="schema-flow">
                <div class="schema-node">Valeurs</div>
                <span class="schema-arrow">→</span>
                <div class="schema-node is-on">Calcul</div>
                <span class="schema-arrow">→</span>
                <div class="schema-node is-on">print</div>
              </div>
            </div>`
        },
        {
          say: "Une variable est une boîte nommée. Ici, prix_course garde 3500.",
          schema: `
            <div class="schema-var">
              <div class="schema-box">
                <span class="schema-label">prix_course</span>
                <strong>3500</strong>
              </div>
              <p class="schema-note">Nom clair à gauche, valeur à l’intérieur.</p>
            </div>`
        },
        {
          say: "print affiche le résultat dans la console : c’est ton feedback immédiat.",
          schema: `
            <div class="schema-console">
              <div class="schema-console-bar">Console</div>
              <pre>Total course : 3500 FCFA</pre>
            </div>
            <p class="schema-note"><code>print("Total course :", prix_course, "FCFA")</code></p>`
        },
        {
          say: "Tu peux aussi calculer : prise en charge plus kilomètres fois prix au kilomètre.",
          schema: `
            <div class="schema-calc">
              <div class="schema-term">500</div>
              <span>+</span>
              <div class="schema-term">6 × 400</div>
              <span>=</span>
              <div class="schema-term is-on">2900 FCFA</div>
            </div>
            <p class="schema-note">Change une valeur, relance, le total suit.</p>`
        }
      ],
      en: [
        {
          say: "Goal: display a message and a calculation, like a taxi fare total in FCFA.",
          schema: `<div class="schema-card"><h3>From idea to result</h3><div class="schema-flow"><div class="schema-node">Values</div><span class="schema-arrow">→</span><div class="schema-node is-on">Math</div><span class="schema-arrow">→</span><div class="schema-node is-on">print</div></div></div>`
        },
        {
          say: "A variable is a named box. Here prix_course stores 3500.",
          schema: `<div class="schema-var"><div class="schema-box"><span class="schema-label">prix_course</span><strong>3500</strong></div></div>`
        },
        {
          say: "print shows the result in the console — instant feedback.",
          schema: `<div class="schema-console"><div class="schema-console-bar">Console</div><pre>Total course : 3500 FCFA</pre></div>`
        },
        {
          say: "You can also compute: base fare plus kilometers times price per kilometer.",
          schema: `<div class="schema-calc"><div class="schema-term">500</div><span>+</span><div class="schema-term">6 × 400</div><span>=</span><div class="schema-term is-on">2900 FCFA</div></div>`
        }
      ]
    },
    types: {
      fr: [
        {
          say: "En Python, chaque valeur a un type : texte, entier ou décimal.",
          schema: `
            <div class="schema-types">
              <div class="schema-type"><b>str</b><span>texte</span><code>"Amina"</code></div>
              <div class="schema-type is-on"><b>int</b><span>entier</span><code>3500</code></div>
              <div class="schema-type"><b>float</b><span>décimal</span><code>0.18</code></div>
            </div>`
        },
        {
          say: "Le prix en FCFA est un entier. Le nom du client est une chaîne de caractères.",
          schema: `
            <div class="schema-compare">
              <div><span class="schema-label">client</span><code>"Amina"</code><em>str</em></div>
              <div class="is-on"><span class="schema-label">prix</span><code>3500</code><em>int</em></div>
            </div>`
        },
        {
          say: "Attention : \"3500\" plus \"500\" concatène du texte. 3500 plus 500 calcule vraiment.",
          schema: `
            <div class="schema-compare">
              <div><code>"3500"+"500"</code><strong>→ "3500500"</strong><em>texte collé</em></div>
              <div class="is-on"><code>3500+500</code><strong>→ 4000</strong><em>calcul</em></div>
            </div>`
        }
      ],
      en: [
        {
          say: "In Python each value has a type: text, integer, or decimal.",
          schema: `<div class="schema-types"><div class="schema-type"><b>str</b><span>text</span></div><div class="schema-type is-on"><b>int</b><span>integer</span></div><div class="schema-type"><b>float</b><span>decimal</span></div></div>`
        },
        {
          say: "A price in FCFA is an integer. A customer name is a string.",
          schema: `<div class="schema-compare"><div><span class="schema-label">client</span><code>"Amina"</code></div><div class="is-on"><span class="schema-label">prix</span><code>3500</code></div></div>`
        },
        {
          say: "Careful: \"3500\" plus \"500\" glues text. 3500 plus 500 really adds.",
          schema: `<div class="schema-compare"><div><code>"3500"+"500"</code><strong>→ "3500500"</strong></div><div class="is-on"><code>3500+500</code><strong>→ 4000</strong></div></div>`
        }
      ]
    },
    saisie: {
      fr: [
        {
          say: "input lit ce que l’utilisateur tape. Le résultat est d’abord du texte.",
          schema: `
            <div class="schema-flow">
              <div class="schema-node">Clavier</div>
              <span class="schema-arrow">→</span>
              <div class="schema-node is-on">input</div>
              <span class="schema-arrow">→</span>
              <div class="schema-node is-on">texte</div>
            </div>`
        },
        {
          say: "Avant de calculer, convertis avec int. Ensuite multiplie prix et quantité.",
          schema: `
            <div class="schema-flow">
              <div class="schema-node">"4"</div>
              <span class="schema-arrow">→</span>
              <div class="schema-node is-on">int(...)</div>
              <span class="schema-arrow">→</span>
              <div class="schema-node is-on">4 × 1500</div>
              <span class="schema-arrow">→</span>
              <div class="schema-node">6000 FCFA</div>
            </div>`
        },
        {
          say: "Teste plusieurs valeurs. Une lettre à la place d’un nombre provoque une erreur : c’est normal à ce stade.",
          schema: `
            <div class="schema-card">
              <h3>Cas de test</h3>
              <ul class="schema-list">
                <li class="is-on">quantité 4 → 6000 FCFA</li>
                <li>quantité 1 → 1500 FCFA</li>
                <li>lettre → erreur int() (à gérer plus tard)</li>
              </ul>
            </div>`
        }
      ],
      en: [
        {
          say: "input reads what the user types. The result is text first.",
          schema: `<div class="schema-flow"><div class="schema-node">Keyboard</div><span class="schema-arrow">→</span><div class="schema-node is-on">input</div><span class="schema-arrow">→</span><div class="schema-node is-on">text</div></div>`
        },
        {
          say: "Before calculating, convert with int. Then multiply price and quantity.",
          schema: `<div class="schema-flow"><div class="schema-node">"4"</div><span class="schema-arrow">→</span><div class="schema-node is-on">int(...)</div><span class="schema-arrow">→</span><div class="schema-node">6000 FCFA</div></div>`
        },
        {
          say: "Test several values. A letter instead of a number errors out — normal for now.",
          schema: `<div class="schema-card"><ul class="schema-list"><li class="is-on">qty 4 → 6000</li><li>qty 1 → 1500</li><li>letter → int() error</li></ul></div>`
        }
      ]
    },
    lesson: {
      fr: [
        {
          say: "Lis l’objectif : une phrase claire sur ce que tu dois savoir faire.",
          schema: `<div class="schema-card"><p class="schema-kicker">Méthode</p><h3>1. Objectif</h3><p>Une compétence visible, testable, en FCFA ou cas réel quand c’est possible.</p></div>`
        },
        {
          say: "Regarde l’exemple et le schéma : reproduis-le avant d’inventer.",
          schema: `<div class="schema-flow"><div class="schema-node is-on">Exemple</div><span class="schema-arrow">→</span><div class="schema-node">Comprendre</div><span class="schema-arrow">→</span><div class="schema-node">Reproduire</div></div>`
        },
        {
          say: "Fais l’exercice pas à pas. Si tu bloques, note ta question pour l’école.",
          schema: `<ol class="schema-path"><li class="is-on"><strong>Étapes</strong><span>guidées</span></li><li class="is-on"><strong>À vous</strong><span>seul</span></li><li><strong>Question</strong><span>si besoin</span></li></ol>`
        }
      ],
      en: [
        {
          say: "Read the goal: one clear sentence about what you must be able to do.",
          schema: `<div class="schema-card"><h3>1. Goal</h3><p>A visible, testable skill.</p></div>`
        },
        {
          say: "Study the example and diagram: reproduce it before inventing.",
          schema: `<div class="schema-flow"><div class="schema-node is-on">Example</div><span class="schema-arrow">→</span><div class="schema-node">Understand</div><span class="schema-arrow">→</span><div class="schema-node">Reproduce</div></div>`
        },
        {
          say: "Follow the steps. If you’re stuck, write your question for the school.",
          schema: `<ol class="schema-path"><li class="is-on"><strong>Steps</strong></li><li class="is-on"><strong>Your turn</strong></li><li><strong>Question</strong></li></ol>`
        }
      ]
    }
  };

  function scriptKeyForLesson(lesson) {
    const title = String(lesson?.title || "").toLowerCase();
    if (/premier script|first script/.test(title)) return "premier-script";
    if (/^types$|type de|distinguer texte/.test(title)) return "types";
    if (/demander|saisie|input/.test(title)) return "saisie";
    return "lesson";
  }

  function beats(kind, lesson) {
    const lang = window.GocodEVoice?.voiceLang?.() === "en" ? "en" : "fr";
    const key = kind === "welcome" ? "welcome" : scriptKeyForLesson(lesson);
    const pack = SCRIPTS[key] || SCRIPTS.lesson;
    return pack[lang] || pack.fr;
  }

  function mount(host, options) {
    if (!host) return null;
    const kind = options?.kind || "lesson";
    const lesson = options?.lesson || null;
    const poseList = poses();

    host.classList.add("lesson-board-host");
    host.innerHTML = `
      <div class="lesson-board" role="region" aria-label="Explication GocodE">
        <aside class="lesson-board-teacher">
          <img class="lesson-board-mascot" src="${teacherSide()}" alt="Mascotte GocodE" width="280" height="280">
          <p class="lesson-board-teacher-label">Prof GocodE</p>
        </aside>
        <div class="lesson-board-main">
          <div class="lesson-board-schema" aria-live="polite"></div>
          <div class="lesson-board-subs"><p class="lesson-board-subs-text"></p></div>
          <div class="lesson-board-controls">
            <button type="button" class="btn btn-primary btn-sm" data-listen>Écouter</button>
            <button type="button" class="btn btn-ghost btn-sm" data-stop hidden>Pause</button>
            <span class="video-voice-label">Voix</span>
            <button type="button" class="video-voice-btn" data-voice="fr" aria-pressed="false">FR</button>
            <button type="button" class="video-voice-btn" data-voice="en" aria-pressed="false">EN</button>
          </div>
        </div>
      </div>
    `;

    const mascot = host.querySelector(".lesson-board-mascot");
    const schemaEl = host.querySelector(".lesson-board-schema");
    const subText = host.querySelector(".lesson-board-subs-text");
    const listenBtn = host.querySelector("[data-listen]");
    const stopBtn = host.querySelector("[data-stop]");
    const state = { token: 0, playing: false };

    function syncVoiceBtns() {
      const current = window.GocodEVoice?.voiceLang?.() || "fr";
      host.querySelectorAll("[data-voice]").forEach((btn) => {
        const on = btn.getAttribute("data-voice") === current;
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.classList.toggle("is-on", on);
      });
    }

    function showBeat(beat, index) {
      if (schemaEl) schemaEl.innerHTML = beat.schema || "";
      if (subText) subText.textContent = beat.say || "";
      if (mascot) {
        const pose = poseList[index % poseList.length];
        mascot.src = pose;
      }
    }

    function setPlaying(on) {
      state.playing = on;
      if (listenBtn) {
        listenBtn.disabled = on;
        listenBtn.textContent = on ? "En cours…" : "Écouter";
      }
      if (stopBtn) stopBtn.hidden = !on;
    }

    async function stop() {
      state.token += 1;
      window.GocodEVoice?.stop?.();
      setPlaying(false);
    }

    async function play() {
      await stop();
      const token = state.token;
      setPlaying(true);
      const list = beats(kind, lesson);
      if (!list.length) {
        setPlaying(false);
        return;
      }
      for (let i = 0; i < list.length; i += 1) {
        if (token !== state.token) return;
        const beat = list[i];
        showBeat(beat, i);
        await new Promise((resolve) => {
          if (!window.speechSynthesis) {
            window.setTimeout(resolve, 1600);
            return;
          }
          window.GocodEVoice.stop();
          const utter = new SpeechSynthesisUtterance(beat.say);
          const lang = window.GocodEVoice.voiceLang() === "en" ? "en" : "fr";
          utter.lang = lang === "en" ? "en-US" : "fr-FR";
          utter.rate = lang === "fr" ? 0.96 : 1;
          const voice = window.GocodEVoice.pickVoice?.(lang);
          if (voice) utter.voice = voice;
          utter.onend = resolve;
          utter.onerror = resolve;
          window.setTimeout(() => window.speechSynthesis.speak(utter), 30);
        });
      }
      if (token !== state.token) return;
      setPlaying(false);
      if (subText) {
        subText.textContent = (window.GocodEVoice?.voiceLang?.() === "en")
          ? "Done. Continue with the lesson below."
          : "Terminé. Continue avec la leçon ci-dessous.";
      }
    }

    showBeat(beats(kind, lesson)[0], 0);
    syncVoiceBtns();

    listenBtn?.addEventListener("click", () => play());
    stopBtn?.addEventListener("click", async () => {
      await stop();
      if (subText) subText.textContent = "En pause.";
    });
    host.querySelectorAll("[data-voice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.GocodEVoice?.setVoiceLang?.(btn.getAttribute("data-voice"));
        syncVoiceBtns();
        const list = beats(kind, lesson);
        showBeat(list[0], 0);
        if (state.playing) play();
      });
    });

    return { play, stop, host };
  }

  window.GocodEBoard = { mount, scriptKeyForLesson, beats, teacherSide, poses };
})();
