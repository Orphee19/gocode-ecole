(function () {
  const data = window.LMS_DATA;
  if (!data) return;

  function lesson(id, title, minutes, html) {
    return { id: id, title: title, minutes: minutes, content: html };
  }

  function quizBlock(title, questions) {
    return { title: title, questions: questions };
  }

  function q(text, choices, answer) {
    return { q: text, choices: choices, answer: answer };
  }

  function track(id, title, duration, modules) {
    data.niveaux[id] = { id: id, title: title, duration: duration, modules: modules };
  }

  track("bur-base", "Formation bureautique", "8 semaines", [
    {
      id: "bur1",
      title: "Word & documents pro",
      month: "Semaines 1-2",
      summary: "Mise en page, styles, publipostage simple et documents propres.",
      lessons: [
        lesson("l1", "Interface Word et styles", 12, "<p>Utilisez styles Titre 1/2, puces et retraits pour un document cohérent.</p><ul><li>Styles plutôt que gras manuel</li><li>Marges et en-têtes</li><li>Export PDF</li></ul>"),
        lesson("l2", "Tableaux et publipostage", 14, "<p>Un tableau Word structure l'information. Le publipostage combine un modèle et une liste.</p>")
      ],
      quiz: quizBlock("QCM — Word", [
        q("Un style Titre sert surtout à :", ["Décorer au hasard", "Structurer et naviguer le document", "Remplacer Excel", "Créer une base SQL"], 1),
        q("Exporter en PDF permet de :", ["Garder une mise en page stable à l'envoi", "Supprimer le fichier Word", "Activer les macros", "Créer un site web"], 0)
      ]),
      validation: quizBlock("Validation Word", [
        q("Avant un CV Word, on privilégie :", ["Des styles cohérents", "10 polices différentes", "Des images plein page uniquement", "Un fichier .exe"], 0),
        q("Un en-tête sert à :", ["Répéter une info en haut de chaque page", "Calculer une moyenne", "Envoyer un mail", "Créer une branche Git"], 0),
        q("Le publipostage combine :", ["Un modèle et une source de données", "HTML et CSS", "Git et GitHub", "Figma et Photoshop"], 0)
      ])
    },
    {
      id: "bur2",
      title: "Excel essentiel",
      month: "Semaines 3-5",
      summary: "Formules, filtres, graphiques et tableaux clairs.",
      lessons: [
        lesson("l1", "Cellules, formats, formules", 15, "<p>Commencez par <code>=SOMME()</code>, <code>=MOYENNE()</code>, références relatives et absolues ($A$1).</p>"),
        lesson("l2", "Filtres et graphiques", 12, "<p>Filtres pour explorer, graphiques pour communiquer une tendance.</p>")
      ],
      quiz: quizBlock("QCM — Excel", [
        q("Une formule Excel commence par :", ["#", "=", "@", "/"], 1),
        q("$A$1 est une référence :", ["Relative", "Absolue", "Invalide", "HTML"], 1)
      ]),
      validation: quizBlock("Validation Excel", [
        q("Un filtre sert à :", ["Afficher un sous-ensemble de lignes", "Supprimer Excel", "Compiler Python", "Créer un commit"], 0),
        q("Un graphique est utile pour :", ["Visualiser une tendance", "Remplacer un antivirus", "Héberger un site", "Écrire du Django"], 0),
        q("SOMME d'une plage calcule :", ["Le total", "La médiane uniquement", "Un mot de passe", "Une couleur"], 0)
      ])
    },
    {
      id: "bur3",
      title: "Projet certifiant bureautique",
      month: "Semaines 6-8",
      summary: "PowerPoint, Google Workspace, puis dossier pro final (badge).",
      lessons: [
        lesson("l1", "PowerPoint efficace", 12, "<p>Une idée par diapo, hiérarchie visuelle, peu de texte.</p>"),
        lesson("l2", "Brief du projet badge", 10, "<p>Livrables : CV Word, tableau de suivi Excel, présentation de 6 diapos. Le QCM final valide le badge.</p>")
      ],
      quiz: quizBlock("QCM — Projet", [
        q("Un bon PowerPoint privilégie :", ["Des pavés de texte", "Une idée claire par diapo", "Des GIFs uniquement", "Aucun titre"], 1),
        q("Le projet badge demande :", ["Un dossier pro multi-fichiers", "Un serveur Linux", "Une API REST", "Un modèle ML"], 0)
      ]),
      validation: quizBlock("Validation projet — Badge Bureautique", [
        q("Le dossier pro inclut typiquement :", ["Word + Excel + PowerPoint", "Uniquement un .zip vide", "Un malware", "Une base Oracle"], 0),
        q("Google Docs sert surtout à :", ["Collaborer en ligne sur un texte", "Compiler du C++", "Remplacer Git", "Créer des réseaux"], 0),
        q("Pour le badge, l'essentiel est :", ["Un livrable propre et cohérent", "Le nombre de polices", "Un fond animé", "Un fichier corrompu"], 0),
        q("Après validation du projet :", ["Le badge Bureautique peut être délivré", "Le compte est effacé", "Python s'installe seul", "GitHub se ferme"], 0)
      ])
    }
  ]);

  track("bur-adv", "Excel avancé & tableaux de bord", "12 semaines", [
    {
      id: "exa1",
      title: "Fonctions avancées",
      month: "Semaines 1-3",
      summary: "RECHERCHEV/X, SI, validations et nettoyage de données.",
      lessons: [
        lesson("l1", "SI, NB.SI, RECHERCHEX", 16, "<p>Automatisez des décisions et des jointures simples entre feuilles.</p>"),
        lesson("l2", "Validation et nettoyage", 14, "<p>Listes déroulantes, suppression des doublons, texte en colonnes.</p>")
      ],
      quiz: quizBlock("QCM — Fonctions", [
        q("RECHERCHEX sert à :", ["Trouver une valeur liée dans une table", "Envoyer un e-mail", "Créer un site", "Lancer Django"], 0),
        q("Une liste déroulante aide à :", ["Limiter les erreurs de saisie", "Crypter le disque", "Compiler JS", "Créer un badge"], 0)
      ]),
      validation: quizBlock("Validation fonctions", [
        q("NB.SI compte selon :", ["Une condition", "Le hasard", "Git", "Figma"], 0),
        q("Nettoyer des données, c'est :", ["Corriger formats et doublons", "Supprimer Excel", "Installer Linux", "Écrire du CSS"], 0),
        q("Une référence absolue est utile quand :", ["On copie une formule sans bouger une cellule clé", "On imprime", "On change de police", "On crée un repo"], 0)
      ])
    },
    {
      id: "exa2",
      title: "TCD et dashboards",
      month: "Semaines 4-8",
      summary: "Tableaux croisés dynamiques et visualisation décisionnelle.",
      lessons: [
        lesson("l1", "Créer un TCD", 15, "<p>Lignes, colonnes, valeurs, filtres : synthétisez des milliers de lignes.</p>"),
        lesson("l2", "Construire un tableau de bord", 15, "<p>KPI, graphiques liés, mise en page lisible pour un manager.</p>")
      ],
      quiz: quizBlock("QCM — TCD", [
        q("Un TCD sert à :", ["Agréger et croiser des données", "Remplacer Word", "Héberger un site", "Signer un certificat SSL"], 0),
        q("Un KPI est :", ["Un indicateur clé", "Un virus", "Un framework JS", "Un type SQL"], 0)
      ]),
      validation: quizBlock("Validation dashboards", [
        q("Un bon dashboard montre :", ["Peu d'indicateurs clairs", "50 graphiques sans titre", "Le code source Python", "Les mots de passe"], 0),
        q("Filtrer un TCD permet de :", ["Explorer un sous-ensemble", "Formater une clé API", "Créer une PR", "Lancer Pyodide"], 0),
        q("Avant un dashboard :", ["On prépare/nettoie les données", "On ignore les en-têtes", "On fusionne tout au hasard", "On désinstalle Excel"], 0)
      ])
    },
    {
      id: "exa3",
      title: "Projet certifiant Excel",
      month: "Semaines 9-12",
      summary: "Macros intro + dashboard métier pour le badge.",
      lessons: [
        lesson("l1", "Intro macros / VBA", 12, "<p>Enregistrer une macro simple pour répéter une tâche. Comprendre les limites et la sécurité.</p>"),
        lesson("l2", "Cahier des charges du badge", 10, "<p>Livrable : dashboard sur ventes ou RH + notice d'utilisation (1 page).</p>")
      ],
      quiz: quizBlock("QCM — Projet Excel", [
        q("Une macro sert à :", ["Automatiser une tâche répétitive", "Créer un réseau social", "Compiler du Rust", "Remplacer GitHub"], 0),
        q("Le badge Excel exige :", ["Un dashboard + notice", "Uniquement un selfie", "Un serveur dédié", "Un compte TikTok"], 0)
      ]),
      validation: quizBlock("Validation projet — Badge Excel", [
        q("Un dashboard réussi est :", ["Lisible et actionnable", "Illisible volontairement", "Sans données", "En .exe"], 0),
        q("La notice explique :", ["Comment lire et mettre à jour le fichier", "Le code source de Windows", "Comment pirater", "Comment désactiver Excel"], 0),
        q("Après validation :", ["Badge Excel Analyste junior", "Suppression du fichier", "Perte du compte", "Ban GitHub"], 0),
        q("VBA doit être utilisé :", ["Avec prudence (fichiers de confiance)", "Sur tout fichier inconnu", "À la place de Word", "Sans sauvegarde"], 0)
      ])
    }
  ]);

  track("ux", "UX / UI Design avec Figma", "12 semaines", [
    {
      id: "ux1",
      title: "Introduction au design UX",
      month: "Semaines 1-3",
      summary: "Recherche, empathie, parcours utilisateur et problématiques.",
      lessons: [
        lesson("l1", "Qu'est-ce que l'UX ?", 12, "<p>L'UX couvre la recherche, l'idéation et l'évaluation — pas seulement le rendu joli.</p>"),
        lesson("l2", "Personas et parcours", 14, "<p>Persona = utilisateur type. Parcours = étapes, émotions, frictions.</p>")
      ],
      quiz: quizBlock("QCM — UX", [
        q("L'UX commence souvent par :", ["La recherche utilisateur", "Le code Django", "Un serveur DNS", "Un commit force"], 0),
        q("Un persona représente :", ["Un utilisateur type", "Un fichier CSS", "Un port réseau", "Un hash"], 0)
      ]),
      validation: quizBlock("Validation UX intro", [
        q("Une friction UX est :", ["Un point de difficulté dans le parcours", "Une erreur Git", "Un bug SQL uniquement", "Un virus"], 0),
        q("L'idéation sert à :", ["Explorer des solutions", "Crypter un disque", "Compiler Java", "Créer une IP"], 0),
        q("Avant Figma, on clarifie :", ["Le problème utilisateur", "Le prix du GPU", "Le DNS", "Le SMTP"], 0)
      ])
    },
    {
      id: "ux2",
      title: "Wireframing & Figma",
      month: "Semaines 4-8",
      summary: "Wireframes, composants, prototypes basse et haute fidélité.",
      lessons: [
        lesson("l1", "Wireframes basse fidélité", 14, "<p>Esquisses rapides pour tester la structure avant le style.</p>"),
        lesson("l2", "Prototype Figma", 16, "<p>Frames, auto-layout, composants, liens de prototype.</p>")
      ],
      quiz: quizBlock("QCM — Figma", [
        q("Un wireframe priorise :", ["La structure", "Les animations finales", "Le SEO serveur", "Le SSL"], 0),
        q("Un composant Figma permet de :", ["Réutiliser un élément UI", "Héberger une API", "Signer un JWT", "Compiler C"], 0)
      ]),
      validation: quizBlock("Validation Figma", [
        q("Haute fidélité signifie :", ["Rendu proche du produit final", "Uniquement du texte", "Pas de couleurs", "Pas de liens"], 0),
        q("Auto-layout aide à :", ["Gérer l'espacement responsive dans Figma", "Configurer Nginx", "Écrire du Python", "Créer une VM"], 0),
        q("Tester un parcours dans Figma :", ["Valide la navigation avant le code", "Remplace les tests unitaires backend", "Désactive Git", "Efface les personas"], 0)
      ])
    },
    {
      id: "ux3",
      title: "UI & projet certifiant",
      month: "Semaines 9-12",
      summary: "Couleurs, typo, design system léger, prototype final badge.",
      lessons: [
        lesson("l1", "UI visuelle et interaction", 14, "<p>Contraste, typographie, micro-interactions, accessibilité visuelle.</p>"),
        lesson("l2", "Projet badge UX/UI", 10, "<p>Prototype app complet + UI kit (boutons, champs, couleurs) + parcours principal cliquable.</p>")
      ],
      quiz: quizBlock("QCM — UI", [
        q("Un design system léger contient :", ["Composants et règles réutilisables", "Des mots de passe", "Des certificats SSL", "Des fichiers .exe"], 0),
        q("Le contraste sert à :", ["La lisibilité / accessibilité", "Accélérer Git", "Compresser une vidéo", "Créer un DNS"], 0)
      ]),
      validation: quizBlock("Validation projet — Badge UX/UI", [
        q("Le livrable badge est :", ["Un prototype Figma haute fidélité", "Un binaire Windows", "Une clé API Brevo", "Un dump SQL"], 0),
        q("Un UI kit inclut souvent :", ["Boutons, champs, couleurs", "Des kernels Linux", "Des packets Wireshark", "Des seeds DB"], 0),
        q("Après validation :", ["Badge UX/UI Designer junior", "Ban Figma", "Perte du persona", "Reset Git"], 0),
        q("Un bon prototype montre :", ["Le parcours utilisateur clé", "Tous les serveurs du monde", "Le code machine", "Les logs syslog"], 0)
      ])
    }
  ]);

  track("web", "Web — HTML, CSS & JavaScript", "10 semaines", [
    {
      id: "web1",
      title: "HTML sémantique",
      month: "Semaines 1-3",
      summary: "Structure de page, accessibilité de base, formulaires.",
      lessons: [
        lesson("l1", "Balises et document", 12, "<pre>&lt;header&gt; &lt;main&gt; &lt;footer&gt;</pre><p>Le HTML décrit le sens, pas seulement l'apparence.</p>"),
        lesson("l2", "Liens, images, formulaires", 14, "<p>a, img, label+input : bases d'une page utile et accessible.</p>")
      ],
      quiz: quizBlock("QCM — HTML", [
        q("main sert à :", ["Le contenu principal", "La feuille CSS", "Le serveur", "Le commit"], 0),
        q("Un label associé à un input améliore :", ["L'accessibilité", "La vitesse CPU", "Le DNS", "Le SSL privé"], 0)
      ]),
      validation: quizBlock("Validation HTML", [
        q("Une balise sémantique :", ["Décrit le rôle du contenu", "Crypte le disque", "Compile Python", "Crée une VM"], 0),
        q("alt sur une image :", ["Décrit l'image si elle ne charge pas / lecteurs d'écran", "Change la couleur", "Supprime le CSS", "Ouvre Git"], 0),
        q("Un formulaire HTML envoie des :", ["Champs nommés", "Kernels", "Certificats racine", "Paquets IP"], 0)
      ])
    },
    {
      id: "web2",
      title: "CSS responsive",
      month: "Semaines 4-6",
      summary: "Mise en page, flex/grid, media queries.",
      lessons: [
        lesson("l1", "Sélecteurs et box model", 14, "<p>margin, border, padding, content. Comprendre la boîte.</p>"),
        lesson("l2", "Flexbox et media queries", 15, "<p>Adapters la mise en page téléphone / desktop.</p>")
      ],
      quiz: quizBlock("QCM — CSS", [
        q("Flexbox sert surtout à :", ["Aligner des éléments en ligne/colonne", "Créer une base SQL", "Signer un JWT", "Lancer Django"], 0),
        q("Une media query adapte :", ["Le style selon la largeur d'écran", "Le protocole SMTP", "Le hash SHA", "Le port SSH"], 0)
      ]),
      validation: quizBlock("Validation CSS", [
        q("Le box model inclut :", ["margin, border, padding, content", "CPU, GPU, RAM, SSD", "GET, POST, PUT, DELETE uniquement", "Commit, push, pull, rebase"], 0),
        q("Mobile-first signifie :", ["Partir du petit écran puis enrichir", "Ignorer le mobile", "Coder uniquement en assembleur", "Désactiver CSS"], 0),
        q("Une classe CSS commence souvent par :", [".nom", "#include", "def ", "SELECT"], 0)
      ])
    },
    {
      id: "web3",
      title: "JavaScript & projet",
      month: "Semaines 7-10",
      summary: "DOM, événements, puis site vitrine certifiant.",
      lessons: [
        lesson("l1", "DOM et événements", 15, "<pre>document.querySelector('button').addEventListener('click', ...)</pre>"),
        lesson("l2", "Projet badge front", 10, "<p>Site multi-pages responsive : navigation, formulaire validé en JS, une interaction (menu ou galerie).</p>")
      ],
      quiz: quizBlock("QCM — JS", [
        q("querySelector sert à :", ["Sélectionner un élément du DOM", "Créer un serveur DNS", "Hasher un mdp seul", "Ouvrir Excel"], 0),
        q("addEventListener écoute :", ["Un événement utilisateur", "Le BIOS", "Le SMTP", "Le DHCP"], 0)
      ]),
      validation: quizBlock("Validation projet — Badge Web", [
        q("Le projet badge est :", ["Un site vitrine responsive interactif", "Un driver Windows", "Un routeur", "Un certificat racine"], 0),
        q("Valider un formulaire en JS évite :", ["Des envois incomplets côté client", "Toute erreur serveur à jamais", "L'usage de HTML", "Git"], 0),
        q("Après validation :", ["Badge Web Front foundations", "Suppression du HTML", "Ban CSS", "Reset DNS"], 0),
        q("Responsive veut dire :", ["Adapté à plusieurs tailles d'écran", "Sans CSS", "Sans JS", "Uniquement print"], 0)
      ])
    }
  ]);

  track("django", "Django — applications web", "10 semaines", [
    {
      id: "dj1",
      title: "Architecture Django",
      month: "Semaines 1-3",
      summary: "Projet, apps, MTV, settings.",
      lessons: [
        lesson("l1", "Projet et applications", 14, "<p>startproject / startapp. Séparer responsabilités.</p>"),
        lesson("l2", "URLs, vues, templates", 14, "<p>Le flux requête → URL → vue → template.</p>")
      ],
      quiz: quizBlock("QCM — Django base", [
        q("MTV signifie :", ["Model Template View", "Mail Transfer Virus", "Main Thread Virtual", "Module Test Vault"], 0),
        q("urls.py sert à :", ["Router les chemins", "Stocker les mots de passe en clair", "Remplacer Git", "Compiler CSS"], 0)
      ]),
      validation: quizBlock("Validation Django base", [
        q("Un modèle Django décrit :", ["Des données / tables", "Des polices Word", "Des layers Figma", "Des DNS"], 0),
        q("Un template affiche :", ["Du HTML avec données", "Du bytecode JVM uniquement", "Des paquets IP", "Des kernels"], 0),
        q("DEBUG=True en production :", ["Est dangereux", "Est obligatoire", "Crypte la DB", "Remplace HTTPS"], 0)
      ])
    },
    {
      id: "dj2",
      title: "Modèles, admin, auth",
      month: "Semaines 4-7",
      summary: "ORM, admin, utilisateurs et droits.",
      lessons: [
        lesson("l1", "ORM et migrations", 15, "<p>models.py, makemigrations, migrate.</p>"),
        lesson("l2", "Auth et vues protégées", 14, "<p>login_required, utilisateurs, mots de passe hashés par Django.</p>")
      ],
      quiz: quizBlock("QCM — ORM & auth", [
        q("Une migration sert à :", ["Versionner le schéma DB", "Envoyer un SMS", "Créer un persona", "Lancer Figma"], 0),
        q("Django stocke les mots de passe :", ["Hashés", "En clair dans le template", "Dans le CSS", "Dans le DNS"], 0)
      ]),
      validation: quizBlock("Validation auth", [
        q("login_required protège :", ["Une vue", "Un fichier Word", "Un commit", "Un TCD Excel"], 0),
        q("L'admin Django permet de :", ["Gérer des objets en back-office", "Remplacer GitHub", "Désactiver TCP", "Créer un GPU"], 0),
        q("SECRET_KEY doit être :", ["Privée et hors dépôt public", "Commitée en clair", "Postée sur WhatsApp", "Dans le HTML"], 0)
      ])
    },
    {
      id: "dj3",
      title: "Projet certifiant Django",
      month: "Semaines 8-10",
      summary: "CRUD + auth + README pour le badge.",
      lessons: [
        lesson("l1", "CRUD complet", 14, "<p>Create, Read, Update, Delete sur une ressource métier.</p>"),
        lesson("l2", "Livrable badge", 10, "<p>App Django + auth + README (install, schéma, comptes de test).</p>")
      ],
      quiz: quizBlock("QCM — Projet Django", [
        q("CRUD signifie :", ["Create Read Update Delete", "CSS Ruby Unix Django", "Commit Rebase Undo Deploy", "Cache RAM USB DVD"], 0),
        q("Un README doit expliquer :", ["Installation et usage", "Le mot de passe root mondial", "Comment pirater", "Rien"], 0)
      ]),
      validation: quizBlock("Validation projet — Badge Django", [
        q("Le badge Django valide :", ["Une appli CRUD + auth documentée", "Un fichier Excel vide", "Un wireframe seul", "Un persona PDF"], 0),
        q("Les comptes de test sont :", ["Décrits dans le README", "Les vrais mots de passe clients", "Commités en production", "Publiés en pub"], 0),
        q("Après validation :", ["Badge Django Builder", "Suppression du projet", "Ban PyPI", "Reset ORM"], 0),
        q("En prod on utilise :", ["HTTPS + DEBUG off + secrets protégés", "DEBUG on partout", "HTTP sans auth", "Mots de passe en clair"], 0)
      ])
    }
  ]);

  track("git", "Git & GitHub", "4 semaines", [
    {
      id: "git1",
      title: "Git local",
      month: "Semaine 1",
      summary: "init, add, commit, log, status.",
      lessons: [
        lesson("l1", "Dépôt et commits", 12, "<pre>git init\ngit add .\ngit commit -m \"message clair\"</pre>"),
        lesson("l2", "Lire l'historique", 10, "<p>status, log, diff : comprendre l'état du projet.</p>")
      ],
      quiz: quizBlock("QCM — Git local", [
        q("git commit enregistre :", ["Un instantané local", "Un serveur web", "Un DNS", "Une clé Brevo"], 0),
        q("Un message de commit doit être :", ["Clair et utile", "Vide", "Un roman", "Un mot de passe"], 0)
      ]),
      validation: quizBlock("Validation Git local", [
        q("git status montre :", ["Les fichiers modifiés / indexés", "La météo", "Les mails", "Les KPI Excel"], 0),
        q("git add prépare :", ["Le prochain commit", "Un déploiement AWS obligatoire", "Une campagne SMS", "Un persona"], 0),
        q("Un bon historique :", ["Petits commits compréhensibles", "Un seul commit « final » illisible", "Aucun message", "Que des binaires"], 0)
      ])
    },
    {
      id: "git2",
      title: "Branches & GitHub",
      month: "Semaines 2-3",
      summary: "branch, merge, remote, PR.",
      lessons: [
        lesson("l1", "Branches", 12, "<p>Isoler une feature, fusionner proprement.</p>"),
        lesson("l2", "GitHub et pull requests", 14, "<p>push, PR, revue, merge sur la branche principale.</p>")
      ],
      quiz: quizBlock("QCM — GitHub", [
        q("Une branche sert à :", ["Travailler sans casser main", "Remplacer HTML", "Crypter Excel", "Lancer Figma"], 0),
        q("Une PR permet de :", ["Proposer et revoir un changement", "Supprimer Git", "Créer un DNS", "Compiler le kernel"], 0)
      ]),
      validation: quizBlock("Validation GitHub", [
        q("origin désigne souvent :", ["Le dépôt distant", "Le CPU", "Le CSS", "Le persona"], 0),
        q("Avant une PR :", ["On pousse sa branche", "On efface le dépôt", "On désactive Git", "On commit le .env secret"], 0),
        q("README.md sert à :", ["Expliquer le projet sur GitHub", "Stocker les mots de passe", "Remplacer HTTPS", "Cacher le code"], 0)
      ])
    },
    {
      id: "git3",
      title: "Projet certifiant GitHub",
      month: "Semaine 4",
      summary: "Repo portfolio propre pour le badge.",
      lessons: [
        lesson("l1", "Hygiène de dépôt", 10, "<p>.gitignore, pas de secrets, structure claire.</p>"),
        lesson("l2", "Livrable badge", 8, "<p>Repo public : 5+ commits, 1 branche feature mergée via PR, README complet.</p>")
      ],
      quiz: quizBlock("QCM — Projet Git", [
        q(".gitignore évite de :", ["Versionner fichiers inutiles/secrets", "Créer des commits", "Utiliser GitHub", "Écrire un README"], 0),
        q("Le badge exige :", ["Historique + PR + README", "Un seul fichier vide", "Une clé API publique", "Un dump SQL"], 0)
      ]),
      validation: quizBlock("Validation projet — Badge GitHub", [
        q("Après validation :", ["Badge GitHub Collaborate", "Suppression du repo", "Ban Git", "Perte du README"], 0),
        q("Un secret dans Git public :", ["Est une faille grave", "Est recommandé", "Améliore le SEO", "Remplace OAuth"], 0),
        q("Une PR mergée montre :", ["Un travail revu et intégré", "Un virus", "Un DNS cassé", "Un TCD"], 0),
        q("Le dépôt badge doit être :", ["Navigable et documenté", "Sans commits", "Sans README", "Plein de mots de passe"], 0)
      ])
    }
  ]);

  track("algo", "Algorithmique & logique", "6 semaines", [
    {
      id: "al1",
      title: "Problèmes et pseudo-code",
      month: "Semaines 1-2",
      summary: "Entrées, traitements, sorties, cas limites.",
      lessons: [
        lesson("l1", "Décomposer un problème", 12, "<p>Clarifier le but, les données, les contraintes avant toute syntaxe.</p>"),
        lesson("l2", "Écrire un pseudo-code", 12, "<p>Des étapes numérotées, sans ambiguïté.</p>")
      ],
      quiz: quizBlock("QCM — Pseudo-code", [
        q("Le pseudo-code sert à :", ["Clarifier la logique", "Remplacer le matériel", "Configurer le BIOS", "Créer un DNS"], 0),
        q("Un cas limite est :", ["Une entrée extrême à prévoir", "Un commit Git", "Un persona Figma", "Un TCD"], 0)
      ]),
      validation: quizBlock("Validation pseudo-code", [
        q("Entrée / traitement / sortie décrit :", ["Un algorithme", "Un switch réseau", "Un certificat", "Un SMTP"], 0),
        q("Avant de coder on :", ["Précise le problème", "Installe 10 frameworks", "Ignore les tests", "Commit des secrets"], 0),
        q("Une étape ambiguë :", ["Doit être reformulée", "Est idéale", "Remplace les tests", "Est un badge"], 0)
      ])
    },
    {
      id: "al2",
      title: "Conditions, boucles, structures",
      month: "Semaines 3-4",
      summary: "Décisions, répétitions, listes mentales.",
      lessons: [
        lesson("l1", "Si / sinon / sinon si", 12, "<p>Choisir un chemin selon une condition.</p>"),
        lesson("l2", "Répéter efficacement", 12, "<p>Pour et tant que : quand utiliser chaque schéma.</p>")
      ],
      quiz: quizBlock("QCM — Structures", [
        q("Une boucle sert à :", ["Répéter un traitement", "Crypter un disque", "Créer un DNS", "Envoyer un SMS"], 0),
        q("Une condition faux mène souvent à :", ["Le branchement sinon", "Un commit", "Un persona", "Un TCD"], 0)
      ]),
      validation: quizBlock("Validation structures", [
        q("Une boucle infinie arrive si :", ["La condition ne devient jamais fausse", "On utilise un titre Word", "On ouvre Figma", "On lit un README"], 0),
        q("Une liste ordonnée aide à :", ["Traiter des éléments un par un", "Configurer SMTP", "Hasher une clé", "Créer un GPU"], 0),
        q("Tester à la main :", ["Vérifie des exemples concrets", "Remplace toute sécurité", "Désactive Git", "Efface le pseudo-code"], 0)
      ])
    },
    {
      id: "al3",
      title: "Projet certifiant algo",
      month: "Semaines 5-6",
      summary: "Cinq défis documentés pour le badge.",
      lessons: [
        lesson("l1", "Stratégie de résolution", 10, "<p>Exemples, cas limites, complexité intuitive.</p>"),
        lesson("l2", "Livrable badge", 8, "<p>5 problèmes : énoncé, pseudo-code, jeux d'essais, résultat attendu.</p>")
      ],
      quiz: quizBlock("QCM — Projet algo", [
        q("Un jeu d'essais vérifie :", ["Que la logique donne le bon résultat", "Le prix FCFA", "Le DNS", "Le SMTP"], 0),
        q("Le badge Algo exige :", ["5 défis documentés", "Un site Django complet", "Un dashboard Excel", "Un prototype Figma"], 0)
      ]),
      validation: quizBlock("Validation projet — Badge Algo", [
        q("Après validation :", ["Badge Algo Thinker", "Ban Python", "Reset Excel", "Suppression Figma"], 0),
        q("Documenter un algorithme :", ["Aide à le revoir et le partager", "Est inutile", "Remplace le HTTPS", "Cache des secrets"], 0),
        q("Un énoncé clair :", ["Réduit les bugs de compréhension", "Augmente le DNS", "Casse Git", "Désactive CSS"], 0),
        q("Le projet badge est réussi si :", ["Logique + essais sont cohérents", "Le fichier est vide", "Il n'y a pas de pseudo-code", "Tout est ambigu"], 0)
      ])
    }
  ]);

  // Parcours complet = modules niveau 1 (déjà présents) ; n2 reste page formation dédiée.
  if (data.niveaux.n1 && !data.niveaux.complet) {
    data.niveaux.complet = {
      id: "complet",
      title: "Expert junior Python (parcours complet)",
      duration: "12 mois",
      modules: data.niveaux.n1.modules
    };
  }
})();
