window.LAB_DATA = {
  labs: [
    {
      id: "lab1",
      moduleId: "py1m1",
      title: "Hello Python",
      level: 1,
      minutes: 8,
      goal: "Afficher un message avec print.",
      prompt: "Écrivez un programme qui affiche exactement :\nBienvenue a GocodE",
      starter: "# Affichez le message demandé\n",
      hint: "Utilisez print(\"...\")",
      help: [
        "Lisez l'énoncé : le texte à afficher doit être exact, caractère par caractère.",
        "En Python, on affiche avec print(\"texte\").",
        "Écrivez : print(\"Bienvenue a GocodE\") puis cliquez sur Soumettre."
      ],
      tests: [{ name: "Affiche le bon message", check: "stdout", expected: "Bienvenue a GocodE" }]
    },
    {
      id: "lab2",
      moduleId: "py1m1",
      title: "Prix TTC en FCFA",
      level: 1,
      minutes: 10,
      goal: "Calculer un prix TTC à partir d'un HT et d'une TVA.",
      prompt: "Créez deux variables prix_ht = 10000 et tva = 0.18.\nCalculez prix_ttc puis affichez-le avec print (le nombre seul).",
      starter: "prix_ht = 10000\ntva = 0.18\n# calculez prix_ttc puis print(prix_ttc)\n",
      hint: "prix_ttc = prix_ht * (1 + tva)",
      help: [
        "Les variables prix_ht et tva sont déjà dans le starter.",
        "Le TTC = HT × (1 + TVA). Exemple : 10000 × 1.18 = 11800.",
        "Ajoutez : prix_ttc = prix_ht * (1 + tva) puis print(prix_ttc)."
      ],
      tests: [{ name: "Affiche 11800.0 ou 11800", check: "stdout_number", expected: 11800 }]
    },
    {
      id: "lab3",
      moduleId: "py1m1",
      title: "Décision de validation",
      level: 1,
      minutes: 12,
      goal: "Utiliser if/else selon une note.",
      prompt: "La variable note est déjà fournie par les tests.\nÉcrivez seulement le if/else : si note >= 10 affichez Validé, sinon À retravailler.\nNe redéfinissez pas note.",
      starter: "# note est fournie par les tests\n# votre if / else ici\n",
      hint: "if note >= 10:\n    print(\"Validé\")\nelse:\n    print(\"À retravailler\")",
      help: [
        "Ne créez pas note = ... : les tests la fournissent (12 puis 8).",
        "Structure : if condition: puis un bloc indenté, puis else: avec un autre bloc indenté.",
        "Attention à l'indentation (4 espaces) et aux deux-points après if et else.",
        "Textes exacts : Validé et À retravailler (avec l'accent)."
      ],
      tests: [
        { name: "Cas note = 12", check: "stdout", setup: "note = 12\n", expected: "Validé" },
        { name: "Cas note = 8", check: "reexec", setup: "note = 8\n", expected: "À retravailler" }
      ]
    },
    {
      id: "lab4",
      moduleId: "py1m2",
      title: "Somme avec une boucle",
      level: 2,
      minutes: 12,
      goal: "Additionner les entiers de 1 à n.",
      prompt: "Écrivez une fonction somme_jusqua(n) qui retourne 1+2+...+n.\nNe faites pas de print obligatoire.",
      starter: "def somme_jusqua(n):\n    # retournez la somme\n    pass\n",
      hint: "total = 0 puis for i in range(1, n+1)",
      help: [
        "Remplacez pass par votre logique.",
        "Initialisez total = 0, puis ajoutez chaque i de 1 à n inclus.",
        "range(1, n+1) parcourt 1, 2, …, n. Terminez par return total."
      ],
      tests: [
        { name: "somme_jusqua(3) == 6", check: "expr", expr: "somme_jusqua(3) == 6" },
        { name: "somme_jusqua(10) == 55", check: "expr", expr: "somme_jusqua(10) == 55" },
        { name: "somme_jusqua(1) == 1", check: "expr", expr: "somme_jusqua(1) == 1" }
      ]
    },
    {
      id: "lab5",
      moduleId: "py1m2",
      title: "Fonction moyenne",
      level: 2,
      minutes: 12,
      goal: "Calculer la moyenne d'une liste de notes.",
      prompt: "Écrivez moyenne(notes) qui retourne la moyenne d'une liste non vide.",
      starter: "def moyenne(notes):\n    # retournez la moyenne\n    pass\n",
      hint: "sum(notes) / len(notes)",
      help: [
        "notes est une liste, par exemple [10, 12, 14].",
        "La moyenne = somme des éléments ÷ nombre d'éléments.",
        "return sum(notes) / len(notes)"
      ],
      tests: [
        { name: "moyenne([10, 12, 14]) == 12", check: "expr", expr: "moyenne([10, 12, 14]) == 12" },
        { name: "moyenne([20]) == 20", check: "expr", expr: "moyenne([20]) == 20" }
      ]
    },
    {
      id: "lab6",
      moduleId: "py1m3",
      title: "Maximum d'une liste",
      level: 2,
      minutes: 12,
      goal: "Trouver le plus grand élément.",
      prompt: "Écrivez plus_grand(valeurs) qui retourne la plus grande valeur de la liste.",
      starter: "def plus_grand(valeurs):\n    # retournez le maximum\n    pass\n",
      hint: "Vous pouvez utiliser max(valeurs) ou une boucle.",
      help: [
        "Le plus simple : return max(valeurs).",
        "Sinon : partez du premier élément et comparez avec chaque suivant."
      ],
      tests: [
        { name: "plus_grand([3, 9, 2]) == 9", check: "expr", expr: "plus_grand([3, 9, 2]) == 9" },
        { name: "plus_grand([-1, -5]) == -1", check: "expr", expr: "plus_grand([-1, -5]) == -1" }
      ]
    },
    {
      id: "lab7",
      moduleId: "py1m3",
      title: "Fiche apprenant (dict)",
      level: 2,
      minutes: 14,
      goal: "Construire et lire un dictionnaire.",
      prompt: "Créez un dict apprenant avec les clés nom=\"Mba\" et note=15.\nAffichez uniquement la note avec print.",
      starter: "# créez apprenant = {...} puis print la note\n",
      hint: "apprenant = {\"nom\": \"Mba\", \"note\": 15}",
      help: [
        "Un dictionnaire s'écrit avec des accolades et des paires clé: valeur.",
        "apprenant = {\"nom\": \"Mba\", \"note\": 15}",
        "Affichez la note : print(apprenant[\"note\"])"
      ],
      tests: [
        { name: "Affiche 15", check: "stdout_number", expected: 15 },
        { name: "Dict présent", check: "expr", expr: "apprenant['nom'] == 'Mba' and apprenant['note'] == 15" }
      ]
    },
    {
      id: "lab8",
      moduleId: "py1m3",
      title: "Mini-projet : moyenne d'un groupe",
      level: 3,
      minutes: 18,
      goal: "Assembler fonction + liste pour un petit programme utile.",
      prompt: "Écrivez resume(notes) qui retourne un dict {\"moyenne\": ..., \"maxi\": ..., \"n\": ...}.\nLa moyenne est un float.",
      starter: "def resume(notes):\n    # retournez un dictionnaire\n    pass\n",
      hint: "Utilisez sum, len et max.",
      help: [
        "La fonction doit retourner un dictionnaire, pas un print.",
        "Clés obligatoires : moyenne, maxi, n.",
        "Exemple : return {\"moyenne\": sum(notes)/len(notes), \"maxi\": max(notes), \"n\": len(notes)}"
      ],
      tests: [
        {
          name: "Clés correctes",
          check: "expr",
          expr: "set(resume([10, 12, 14]).keys()) == {'moyenne', 'maxi', 'n'}"
        },
        {
          name: "Valeurs correctes",
          check: "expr",
          expr: "resume([10, 12, 14])['moyenne'] == 12 and resume([10, 12, 14])['maxi'] == 14 and resume([10, 12, 14])['n'] == 3"
        }
      ]
    }
  ]
};

window.LAB_DATA.byId = Object.fromEntries(window.LAB_DATA.labs.map((lab) => [lab.id, lab]));
