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
          speak: "Salut ! Je suis l’ourson **GocodE**, ton **prof** sur la plateforme.",
          schema: `
            <div class="schema-card">
              <p class="schema-kicker">Accueil</p>
              <h3>Ton prof GocodE</h3>
              <p>Je parle, je bouge avec la voix, et les dessins avancent avec moi.</p>
            </div>`
        },
        {
          say: "Ici, on apprend en faisant, pas seulement en lisant.",
          speak: "Ici, on apprend en **faisant**, pas seulement en lisant. Je insiste sur les **mots clés** pour que tu les retiennes.",
          schema: `
            <div class="schema-flow">
              <div class="schema-node is-on">Lire</div>
              <span class="schema-arrow">→</span>
              <div class="schema-node is-on">Faire</div>
              <span class="schema-arrow">→</span>
              <div class="schema-node">Vérifier</div>
            </div>
            <p class="schema-note">Chaque idée a un dessin, puis un exercice.</p>`
        },
        {
          say: "D’abord la leçon, puis la pratique, ensuite le QCM, et enfin le badge.",
          speak: "D’abord la **leçon**, puis la **pratique**, ensuite le **Q C M**, et enfin le **badge**.",
          schema: `
            <ol class="schema-path">
              <li class="is-on"><strong>1. Leçon</strong><span>Objectif + dessin</span></li>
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
          say: "Revenons aux bases : un programme, c’est des instructions dans l’ordre.",
          speak: "Revenons aux **bases**. Un programme, c’est une liste d’**instructions**, dans l’ordre. L’ordinateur les lit une par une, sans inventer.",
          schema: `
            <div class="schema-draw">
              <svg viewBox="0 0 320 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <rect x="12" y="20" width="70" height="44" rx="10" fill="#f7f3ec" stroke="#e30613" stroke-width="2"/>
                <text x="47" y="47" text-anchor="middle" font-size="13" font-family="Manrope,sans-serif" font-weight="700">1. Lire</text>
                <path d="M88 42 H118" stroke="#8a847a" stroke-width="2" marker-end="url(#arr)"/>
                <rect x="122" y="20" width="78" height="44" rx="10" fill="#fff5f5" stroke="#e30613" stroke-width="2"/>
                <text x="161" y="47" text-anchor="middle" font-size="13" font-family="Manrope,sans-serif" font-weight="700">2. Faire</text>
                <path d="M206 42 H236" stroke="#8a847a" stroke-width="2"/>
                <rect x="240" y="20" width="68" height="44" rx="10" fill="#e30613"/>
                <text x="274" y="47" text-anchor="middle" font-size="13" fill="#fff" font-family="Manrope,sans-serif" font-weight="700">3. Voir</text>
                <text x="160" y="110" text-anchor="middle" font-size="12" fill="#5c574f" font-family="Manrope,sans-serif">Comme une recette : étape 1, puis 2, puis 3</text>
                <defs><marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#8a847a"/></marker></defs>
              </svg>
            </div>`
        },
        {
          say: "Objectif : afficher un message et un calcul (course de taxi en FCFA).",
          speak: "Notre **objectif** : afficher un message et un **calcul**. Exemple concret : le total d’une course de taxi, en francs C F A.",
          schema: `
            <div class="schema-card">
              <p class="schema-kicker">Premier script</p>
              <h3>De l’idée au résultat</h3>
              <div class="schema-draw schema-draw-sm">
                <svg viewBox="0 0 280 90" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <rect x="8" y="18" width="64" height="36" rx="8" fill="#f7f3ec" stroke="#ccc"/>
                  <text x="40" y="41" text-anchor="middle" font-size="12" font-weight="700">Valeurs</text>
                  <text x="84" y="42" font-size="16">→</text>
                  <rect x="100" y="18" width="64" height="36" rx="8" fill="#e30613"/>
                  <text x="132" y="41" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">Calcul</text>
                  <text x="176" y="42" font-size="16">→</text>
                  <rect x="192" y="18" width="64" height="36" rx="8" fill="#e30613"/>
                  <text x="224" y="41" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">print</text>
                  <text x="140" y="78" text-anchor="middle" font-size="11" fill="#5c574f">Taxi Libreville · FCFA</text>
                </svg>
              </div>
            </div>`
        },
        {
          say: "Une variable = une boîte nommée. Ex. : prix_course = 3500.",
          speak: "Une **variable**, dessine-la comme une **boîte** avec une étiquette. On l’appelle prix course. En informatique, on sépare les mots avec un **underscore**. Dans le code : prix, underscore, course. Dedans, on range trois mille cinq cents.",
          schema: `
            <div class="schema-draw">
              <svg viewBox="0 0 320 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <text x="20" y="28" font-size="13" font-weight="700" fill="#e30613" font-family="Manrope,sans-serif">Dessin : la variable</text>
                <rect x="40" y="48" width="120" height="80" rx="14" fill="#fff8f8" stroke="#e30613" stroke-width="3" stroke-dasharray="6 4"/>
                <text x="100" y="78" text-anchor="middle" font-size="11" fill="#8a847a" font-family="Manrope,sans-serif">étiquette</text>
                <text x="100" y="98" text-anchor="middle" font-size="14" font-weight="700" font-family="IBM Plex Mono,monospace">prix_course</text>
                <text x="100" y="118" text-anchor="middle" font-size="20" font-weight="800" font-family="Manrope,sans-serif">3500</text>
                <text x="200" y="70" font-size="12" fill="#5c574f" font-family="Manrope,sans-serif">_ = underscore</text>
                <text x="200" y="92" font-size="12" fill="#5c574f" font-family="Manrope,sans-serif">(pas « tiret du bas »)</text>
                <text x="200" y="120" font-size="12" font-weight="700" fill="#1a1a1a" font-family="Manrope,sans-serif">valeur dans la boîte</text>
              </svg>
              <p class="schema-note">Nom clair + valeur à l’intérieur.</p>
            </div>`
        },
        {
          say: "print affiche le résultat dans la console.",
          speak: "La commande **print**, mot anglais dans Python, **affiche** le résultat dans la **console**. C’est ton feedback : tu vois tout de suite si c’est juste.",
          schema: `
            <div class="schema-draw">
              <svg viewBox="0 0 320 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <rect x="20" y="16" width="280" height="96" rx="12" fill="#111"/>
                <circle cx="40" cy="34" r="5" fill="#e30613"/>
                <circle cx="56" cy="34" r="5" fill="#fcd116"/>
                <circle cx="72" cy="34" r="5" fill="#009e60"/>
                <text x="160" y="38" text-anchor="middle" font-size="11" fill="#888" font-family="Manrope,sans-serif">Console</text>
                <text x="36" y="72" font-size="14" fill="#d6f5d0" font-family="IBM Plex Mono,monospace">Total course : 3500 FCFA</text>
                <text x="36" y="94" font-size="11" fill="#8a8" font-family="Manrope,sans-serif">← résultat de print</text>
              </svg>
              <p class="schema-note"><code>print("Total course :", prix_course, "FCFA")</code></p>
            </div>`
        },
        {
          say: "Exemple dessin : prise en charge + km × prix/km.",
          speak: "Dernier dessin : le **calcul**. Prise en charge, plus les kilomètres, fois le prix au kilomètre. Change une valeur, **relance**, et le total suit. Reviens à ces bases à chaque leçon.",
          schema: `
            <div class="schema-draw">
              <svg viewBox="0 0 320 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <rect x="8" y="30" width="56" height="40" rx="10" fill="#f7f3ec" stroke="#ccc"/>
                <text x="36" y="55" text-anchor="middle" font-size="14" font-weight="700">500</text>
                <text x="72" y="55" font-size="18" font-weight="700">+</text>
                <rect x="90" y="30" width="72" height="40" rx="10" fill="#f7f3ec" stroke="#ccc"/>
                <text x="126" y="55" text-anchor="middle" font-size="13" font-weight="700">6 × 400</text>
                <text x="172" y="55" font-size="18" font-weight="700">=</text>
                <rect x="190" y="24" width="110" height="52" rx="12" fill="#e30613"/>
                <text x="245" y="55" text-anchor="middle" font-size="15" fill="#fff" font-weight="800">2900 FCFA</text>
                <text x="160" y="100" text-anchor="middle" font-size="12" fill="#5c574f" font-family="Manrope,sans-serif">Taxi : base + distance × tarif</text>
              </svg>
              <p class="schema-note">Modifie → relance → compare le résultat.</p>
            </div>`
        }
      ],
      en: [
        {
          say: "Goal: display a message and a calculation, like a taxi fare total in FCFA.",
          schema: `<div class="schema-card"><h3>From idea to result</h3><div class="schema-flow"><div class="schema-node">Values</div><span class="schema-arrow">→</span><div class="schema-node is-on">Math</div><span class="schema-arrow">→</span><div class="schema-node is-on">print</div></div></div>`
        },
        {
          say: "A variable is a named box. In code: prix_course = 3500.",
          speak: "A variable is a named box. We call it price course. In programming we join words with an underscore. In code that is prix, underscore, course, storing three thousand five hundred.",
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
          say: "Chaque valeur a un type : str, int ou float.",
          speak: "En Python, chaque valeur a un type. str, ça veut dire string, donc du texte. int, c’est un entier. float, c’est un nombre décimal.",
          schema: `
            <div class="schema-types">
              <div class="schema-type"><b>str</b><span>texte</span><code>"Amina"</code></div>
              <div class="schema-type is-on"><b>int</b><span>entier</span><code>3500</code></div>
              <div class="schema-type"><b>float</b><span>décimal</span><code>0.18</code></div>
            </div>`
        },
        {
          say: "Prix en FCFA = int. Nom du client = str.",
          speak: "Un prix en francs C F A, c’est un entier, donc int. Le nom du client, c’est du texte, donc une string.",
          schema: `
            <div class="schema-compare">
              <div><span class="schema-label">client</span><code>"Amina"</code><em>str</em></div>
              <div class="is-on"><span class="schema-label">prix</span><code>3500</code><em>int</em></div>
            </div>`
        },
        {
          say: "\"3500\"+\"500\" colle du texte. 3500+500 calcule.",
          speak: "Attention. Si tu mets des guillemets, trois mille cinq cents plus cinq cents, Python colle du texte. Sans guillemets, il additionne vraiment, et tu obtiens quatre mille.",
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
          say: "input lit la frappe. Résultat = texte d’abord.",
          speak: "La commande input lit ce que l’utilisateur tape. Important : le résultat est d’abord du texte, même si on tape un chiffre.",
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
          say: "Convertir avec int, puis multiplier.",
          speak: "Avant de calculer, on convertit avec la fonction int. Ensuite on multiplie le prix par la quantité.",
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
          say: "Tester plusieurs valeurs, y compris une erreur.",
          speak: "Teste plusieurs valeurs. Avec quatre, tu dois voir six mille francs C F A. Une lettre à la place d’un nombre provoque une erreur : c’est normal à ce stade.",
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

    office: {
      fr: [
        {
          say: "En bureautique, on vise un livrable propre : document, tableau ou diapos.",
          speak: "En bureautique, on vise un livrable propre. Un document Word, un tableau Excel, ou une présentation claire, prêt à envoyer.",
          schema: `<div class="schema-card"><p class="schema-kicker">Bureautique</p><h3>Livrable utile</h3><p>Fichier soigné, noms clairs, prêt pour le travail.</p></div>`
        },
        {
          say: "Reproduire le modèle, puis adapter à ton cas.",
          speak: "D’abord tu reproduis le modèle montré. Ensuite tu l’adaptes à ton cas : ton CV, ton suivi, ta présentation.",
          schema: `<div class="schema-flow"><div class="schema-node is-on">Modèle</div><span class="schema-arrow">→</span><div class="schema-node">Reproduire</div><span class="schema-arrow">→</span><div class="schema-node">Adapter</div></div>`
        },
        {
          say: "Vérifier mise en page, orthographe, et fichier enregistré.",
          speak: "Avant de terminer : vérifie la mise en page, l’orthographe, et que le fichier est bien enregistré au bon nom.",
          schema: `<ol class="schema-path"><li class="is-on"><strong>Mise en page</strong></li><li class="is-on"><strong>Relire</strong></li><li class="is-on"><strong>Enregistrer</strong></li></ol>`
        }
      ],
      en: [
        {
          say: "In office skills, aim for a clean deliverable.",
          speak: "In office training, aim for a clean deliverable: a Word doc, an Excel sheet, or a clear presentation ready to send.",
          schema: `<div class="schema-card"><h3>Useful deliverable</h3></div>`
        },
        {
          say: "Copy the model, then adapt it.",
          speak: "First reproduce the model. Then adapt it to your case.",
          schema: `<div class="schema-flow"><div class="schema-node is-on">Model</div><span class="schema-arrow">→</span><div class="schema-node">Adapt</div></div>`
        },
        {
          say: "Check layout, spelling, and saved file.",
          speak: "Before you finish: check layout, spelling, and that the file is saved with a clear name.",
          schema: `<ol class="schema-path"><li class="is-on"><strong>Layout</strong></li><li class="is-on"><strong>Proofread</strong></li><li class="is-on"><strong>Save</strong></li></ol>`
        }
      ]
    },
    data: {
      fr: [
        {
          say: "En données : d’abord un tableau propre, puis une conclusion.",
          speak: "En gestion de données, on commence par un tableau propre. Ensuite seulement, on calcule et on tire une conclusion claire.",
          schema: `<div class="schema-flow"><div class="schema-node">Fichier</div><span class="schema-arrow">→</span><div class="schema-node is-on">Nettoyer</div><span class="schema-arrow">→</span><div class="schema-node is-on">Conclure</div></div>`
        },
        {
          say: "Chaque colonne a un sens : date, montant, catégorie.",
          speak: "Chaque colonne a un sens. Une date, un montant en francs C F A, une catégorie. Si le type est faux, le total sera faux.",
          schema: `<div class="schema-types"><div class="schema-type"><b>Date</b></div><div class="schema-type is-on"><b>Montant</b></div><div class="schema-type"><b>Catégorie</b></div></div>`
        },
        {
          say: "Vérifier totaux et anomalies avant de publier.",
          speak: "Avant de publier un graphique ou un rapport : vérifie les totaux, cherche les lignes vides ou aberrantes, puis rédige une phrase de conclusion.",
          schema: `<ol class="schema-path"><li class="is-on"><strong>Totaux</strong></li><li class="is-on"><strong>Anomalies</strong></li><li class="is-on"><strong>Conclusion</strong></li></ol>`
        }
      ],
      en: [
        {
          say: "In data work: clean table first, then conclude.",
          speak: "In data work, start with a clean table. Only then calculate and write a clear conclusion.",
          schema: `<div class="schema-flow"><div class="schema-node">File</div><span class="schema-arrow">→</span><div class="schema-node is-on">Clean</div><span class="schema-arrow">→</span><div class="schema-node is-on">Conclude</div></div>`
        },
        {
          say: "Each column has meaning: date, amount, category.",
          speak: "Each column has meaning. A date, an amount in C F A francs, a category. Wrong types mean wrong totals.",
          schema: `<div class="schema-types"><div class="schema-type"><b>Date</b></div><div class="schema-type is-on"><b>Amount</b></div><div class="schema-type"><b>Category</b></div></div>`
        },
        {
          say: "Check totals and outliers before publishing.",
          speak: "Before publishing a chart or report: check totals, look for empty or odd rows, then write one conclusion sentence.",
          schema: `<ol class="schema-path"><li class="is-on"><strong>Totals</strong></li><li class="is-on"><strong>Outliers</strong></li><li class="is-on"><strong>Conclusion</strong></li></ol>`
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

  function scriptKeyForLesson(lesson, course) {
    const title = String(lesson?.title || "").toLowerCase();
    if (/premier script|first script/.test(title)) return "premier-script";
    if (/^types$|type de|distinguer texte/.test(title)) return "types";
    if (/demander|saisie|input/.test(title)) return "saisie";
    const domain = window.GocodESpeak?.domainFromCourse?.(course) || "code";
    if (domain === "office") return "office";
    if (domain === "data") return "data";
    return "lesson";
  }

  function beats(kind, lesson, course) {
    const lang = window.GocodEVoice?.voiceLang?.() === "en" ? "en" : "fr";
    const key = kind === "welcome" ? "welcome" : scriptKeyForLesson(lesson, course);
    const pack = SCRIPTS[key] || SCRIPTS.lesson;
    return pack[lang] || pack.fr;
  }

  function mount(host, options) {
    if (!host) return null;
    const kind = options?.kind || "lesson";
    const lesson = options?.lesson || null;
    const course = options?.course || null;
    const domain = window.GocodESpeak?.domainFromCourse?.(course) || "code";
    // Mascot only for presentation (welcome / module intro), never on explanation lessons
    const showMascot = kind === "welcome";
    const VOL_KEY = "gocode-voice-vol";
    const poseList = showMascot ? poses() : [];

    host.classList.add("lesson-board-host");
    host.innerHTML = `
      <div class="lesson-board ${showMascot ? "has-mascot" : "is-audio-only"}" role="region" aria-label="Explication GocodE">
        ${showMascot ? `
        <aside class="lesson-board-teacher">
          <img class="lesson-board-mascot" src="${teacherSide()}" alt="Mascotte GocodE" width="200" height="200" loading="lazy" decoding="async">
          <p class="lesson-board-teacher-label">Prof GocodE</p>
        </aside>` : ""}
        <div class="lesson-board-main">
          <div class="lesson-board-schema" aria-live="polite"></div>
          <div class="lesson-board-subs"><p class="lesson-board-subs-text"></p></div>
          <div class="audio-player" data-audio-player>
            <div class="audio-progress-wrap">
              <input type="range" class="audio-progress" data-progress min="0" max="1000" value="0" aria-label="Avancement">
              <div class="audio-time">
                <span data-time-cur>0:00</span>
                <span data-step-label>1/1</span>
                <span data-time-tot>0:00</span>
              </div>
            </div>
            <div class="audio-controls">
              <button type="button" class="audio-btn" data-prev title="Précédent" aria-label="Étape précédente">⏮</button>
              <button type="button" class="audio-btn audio-btn-main" data-play title="Lecture" aria-label="Lecture">▶</button>
              <button type="button" class="audio-btn" data-next title="Suivant" aria-label="Étape suivante">⏭</button>
              <label class="audio-vol" title="Volume">
                <span aria-hidden="true">🔊</span>
                <input type="range" data-volume min="0" max="100" value="90" aria-label="Volume">
              </label>
              <span class="video-voice-label">Langue</span>
              <button type="button" class="video-voice-btn" data-voice="fr" aria-pressed="false">FR</button>
              <button type="button" class="video-voice-btn" data-voice="en" aria-pressed="false">EN</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const mascot = host.querySelector(".lesson-board-mascot");
    const schemaEl = host.querySelector(".lesson-board-schema");
    const subText = host.querySelector(".lesson-board-subs-text");
    const playBtn = host.querySelector("[data-play]");
    const prevBtn = host.querySelector("[data-prev]");
    const nextBtn = host.querySelector("[data-next]");
    const progressEl = host.querySelector("[data-progress]");
    const volEl = host.querySelector("[data-volume]");
    const timeCur = host.querySelector("[data-time-cur]");
    const timeTot = host.querySelector("[data-time-tot]");
    const stepLabel = host.querySelector("[data-step-label]");

    const state = {
      token: 0,
      playing: false,
      paused: false,
      index: 0,
      localProgress: 0,
      volume: Math.max(0, Math.min(1, Number(localStorage.getItem(VOL_KEY) || 0.9)))
    };
    if (volEl) volEl.value = String(Math.round(state.volume * 100));

    function list() {
      return beats(kind, lesson, course);
    }

    function fmt(ms) {
      const s = Math.max(0, Math.round(ms / 1000));
      return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }

    function totalMs(items) {
      const lang = window.GocodEVoice?.voiceLang?.() === "en" ? "en" : "fr";
      return items.reduce((sum, b) => {
        const t = b.speak || b.say || "";
        return sum + (window.GocodESpeak?.estimateMs?.(t, lang, domain) || 2500);
      }, 0);
    }

    function syncVoiceBtns() {
      const current = window.GocodEVoice?.voiceLang?.() || "fr";
      host.querySelectorAll("[data-voice]").forEach((btn) => {
        const on = btn.getAttribute("data-voice") === current;
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.classList.toggle("is-on", on);
      });
    }

    function renderSub(beat) {
      if (!subText || !beat) return;
      const speakSrc = beat.speak || beat.say || "";
      subText.innerHTML = String(speakSrc)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\*\*([^*]+)\*\*/g, "<strong class=\"say-em\">$1</strong>");
    }

    function showBeat(index, opts) {
      const items = list();
      const beat = items[index];
      if (!beat) return;
      const same = state.index === index && schemaEl && schemaEl.dataset.beat === String(index);
      state.index = index;
      if (!opts?.keepProgress) state.localProgress = 0;
      if (!same) {
        if (schemaEl) {
          schemaEl.dataset.beat = String(index);
          schemaEl.innerHTML = beat.schema || "";
        }
        renderSub(beat);
        if (showMascot && mascot && poseList.length) {
          mascot.src = poseList[index % poseList.length];
        }
      }
      if (stepLabel) stepLabel.textContent = (index + 1) + "/" + items.length;
      if (!opts?.keepProgress) updateProgressUi();
    }

    function updateProgressUi() {
      const items = list();
      const n = Math.max(1, items.length);
      const overall = (state.index + state.localProgress) / n;
      if (progressEl) progressEl.value = String(Math.round(overall * 1000));
      const tot = totalMs(items);
      const cur = tot * overall;
      if (timeCur) timeCur.textContent = fmt(cur);
      if (timeTot) timeTot.textContent = fmt(tot);
    }

    function setPlayUi() {
      if (!playBtn) return;
      if (state.playing && !state.paused) {
        playBtn.textContent = "⏸";
        playBtn.setAttribute("aria-label", "Pause");
      } else {
        playBtn.textContent = "▶";
        playBtn.setAttribute("aria-label", "Lecture");
      }
    }

    function hardStopSpeech() {
      window.GocodEVoice?.stop?.();
      try { speechSynthesis.cancel(); } catch (_) {}
    }

    async function stopAll() {
      state.token += 1;
      state.playing = false;
      state.paused = false;
      hardStopSpeech();
      setPlayUi();
    }

    async function playFrom(startIndex) {
      const items = list();
      if (!items.length) return;
      await stopAll();
      const token = state.token;
      state.playing = true;
      state.paused = false;
      setPlayUi();
      const lang = window.GocodEVoice?.voiceLang?.() === "en" ? "en" : "fr";
      await window.GocodESpeak?.waitVoices?.();
      const voice = window.GocodEVoice?.pickVoice?.(lang) || null;

      const from = Math.max(0, startIndex | 0);
      const slice = items.slice(from).map((beat, i) => Object.assign({}, beat, { _index: from + i }));
      showBeat(from);

      // ONE continuous narration — schemas follow word boundaries (aligned, no gaps)
      await window.GocodESpeak.speakTimeline(slice, {
        lang,
        domain,
        voice,
        volume: state.volume,
        shouldStop: () => token !== state.token,
        onBeat(index) {
          if (token !== state.token) return;
          showBeat(index, { keepProgress: true });
        },
        onProgress(t, beatIndex) {
          if (token !== state.token) return;
          const n = items.length;
          const idx = typeof beatIndex === "number" ? beatIndex : state.index;
          const span = (n - from) / Math.max(1, n);
          const base = from / Math.max(1, n);
          const overall = Math.min(1, base + t * span);
          state.index = idx;
          state.localProgress = Math.max(0, overall * n - idx);
          if (progressEl) progressEl.value = String(Math.round(overall * 1000));
          const tot = totalMs(items);
          if (timeCur) timeCur.textContent = fmt(tot * overall);
          if (timeTot) timeTot.textContent = fmt(tot);
          if (stepLabel) stepLabel.textContent = (idx + 1) + "/" + n;
        }
      });

      if (token !== state.token) return;
      state.playing = false;
      state.paused = false;
      state.localProgress = 1;
      updateProgressUi();
      setPlayUi();
      if (subText) {
        subText.textContent = lang === "en"
          ? "Done. Continue with the lesson below."
          : "Terminé. Continue avec la leçon ci-dessous.";
      }
    }

    function togglePlay() {
      if (state.playing && !state.paused) {
        // native pause when supported
        try {
          speechSynthesis.pause();
          state.paused = true;
          setPlayUi();
          return;
        } catch (_) {}
        stopAll();
        return;
      }
      if (state.playing && state.paused) {
        try {
          speechSynthesis.resume();
          state.paused = false;
          setPlayUi();
          return;
        } catch (_) {}
      }
      playFrom(state.index);
    }

    showBeat(0);
    syncVoiceBtns();
    updateProgressUi();

    playBtn?.addEventListener("click", () => togglePlay());
    prevBtn?.addEventListener("click", () => {
      const next = Math.max(0, state.index - 1);
      playFrom(next);
    });
    nextBtn?.addEventListener("click", () => {
      const items = list();
      const next = Math.min(items.length - 1, state.index + 1);
      playFrom(next);
    });
    progressEl?.addEventListener("input", () => {
      const items = list();
      if (!items.length) return;
      const ratio = Number(progressEl.value) / 1000;
      const idx = Math.min(items.length - 1, Math.floor(ratio * items.length));
      playFrom(idx);
    });
    volEl?.addEventListener("input", () => {
      state.volume = Number(volEl.value) / 100;
      localStorage.setItem(VOL_KEY, String(state.volume));
    });
    host.querySelectorAll("[data-voice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.GocodEVoice?.setVoiceLang?.(btn.getAttribute("data-voice"));
        syncVoiceBtns();
        showBeat(state.index);
        if (state.playing) playFrom(state.index);
      });
    });

    return { play: () => playFrom(0), stop: stopAll, host };
  }

  window.GocodEBoard = { mount, scriptKeyForLesson, beats, teacherSide, poses };
})();
