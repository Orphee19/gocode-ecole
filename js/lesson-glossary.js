(function () {
  const TIPS = {
    print: "Commande Python qui affiche du texte ou des valeurs dans la console. S’écrit en minuscules : print, pas Print.",
    Print: "Incorrect : Python est sensible à la casse. La bonne commande est print (tout en minuscules).",
    Variable: "Boîte nommée qui stocke une valeur (nombre, texte…). Ex. : prix_course = 3500.",
    variable: "Boîte nommée qui stocke une valeur réutilisable dans le script.",
    Exécution: "Lancer le script pour obtenir le résultat réel. Modifier une valeur sans relancer ne change pas l’affichage.",
    str: "Type texte (string). Toujours entre guillemets : \"Amina\".",
    int: "Type entier (integer). Ex. : 3500 FCFA, une quantité 4.",
    float: "Type décimal. En Python on écrit 0.18 (point), pas 0,18.",
    input: "Lit ce que l’utilisateur tape. Renvoie toujours du texte, même si on tape un chiffre.",
    Conversion: "Transformer un type en un autre, souvent int(\"4\") pour pouvoir calculer.",
    FCFA: "Franc CFA : monnaie utilisée au Gabon. On travaille souvent en entiers (pas de centimes).",
    casse: "Différence majuscules / minuscules. print ≠ Print. Python traite ces noms comme différents.",
    "sensible à la casse": "Python distingue majuscules et minuscules. print fonctionne ; Print provoque une erreur NameError.",
    underscore: "En informatique on dit underscore (pas « tiret du bas »). C’est le caractère _ qui sépare les mots dans un nom : prix_course.",
    "_": "Underscore. En info on lit « underscore », pas « tiret du bas ». Sert à séparer les mots dans un identifiant.",
    guillemets: "Caractères \" ou ' qui délimitent un texte. Sans guillemets, Python croit voir un nom de variable.",
    console: "Zone où s’affichent les résultats de print et les messages d’erreur.",
    def: "Mot-clé pour créer une fonction réutilisable.",
    return: "Renvoie un résultat depuis une fonction vers l’endroit où elle a été appelée.",
    if: "Exécute un bloc seulement si la condition est vraie.",
    else: "Bloc exécuté quand la condition du if est fausse.",
    for: "Boucle qui parcourt une liste ou une plage d’éléments.",
    while: "Boucle qui continue tant qu’une condition reste vraie. Le compteur doit avancer.",
    append: "Méthode de liste qui ajoute un élément à la fin.",
    len: "Nombre d’éléments d’une liste ou longueur d’une chaîne."
  };

  function tipFor(raw) {
    const key = String(raw || "").trim();
    if (!key) return "";
    if (TIPS[key]) return TIPS[key];
    const lower = key.toLowerCase();
    for (const [k, v] of Object.entries(TIPS)) {
      if (k.toLowerCase() === lower) return v;
      if (lower.includes(k.toLowerCase()) && k.length > 3) return v;
    }
    return "Astuce GocodE : relis l’exemple de la leçon et reteste avec une autre valeur.";
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function wrapTerm(term) {
    const tip = tipFor(term);
    return `<span class="lesson-tip" tabindex="0" data-tip="${escapeHtml(tip)}">${escapeHtml(term)}</span>`;
  }

  function enhance(root) {
    if (!root || root.dataset.glossaryReady === "1") return;
    const terms = Object.keys(TIPS).sort((a, b) => b.length - a.length);
    const termPattern = new RegExp(
      "\\b(" + terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")\\b",
      "g"
    );

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (parent.closest("pre, code, .lesson-tip, script, style, a, button")) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach((textNode) => {
      let text = textNode.nodeValue;
      // Parentheses → hover tip (detailed)
      text = text.replace(/\(([^)]{4,120})\)/g, (full, inner) => {
        const tip = tipFor(inner);
        return `(<span class="lesson-tip" tabindex="0" data-tip="${escapeHtml(tip)}">${escapeHtml(inner)}</span>)`;
      });
      text = text.replace(termPattern, (m) => wrapTerm(m));
      if (text === textNode.nodeValue) return;
      const span = document.createElement("span");
      span.innerHTML = text;
      textNode.parentNode.replaceChild(span, textNode);
    });

    root.dataset.glossaryReady = "1";
  }

  window.GocodEGlossary = { enhance, tipFor, TIPS };
})();
