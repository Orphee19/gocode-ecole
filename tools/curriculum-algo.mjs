function L(title, goal, teach, example, guided, solo) {
  return { title, minutes: 16, goal, teach, example, guided, solo };
}
function Q(q, choices, answer) {
  return { q, choices, answer };
}
function pack(lessons, quiz, validation) {
  return { lessons, quiz, validation };
}

export const ALGO = {
  "algo-1": [
    pack(
      [
        L("Le problème avant le code", "Transformer une demande en étapes claires.", ["Comprendre la demande", "Lister les étapes", "Vérifier le résultat attendu"], "Calculer le total d'un panier : prix × quantité, puis somme.", "Écrivez 4 étapes sans jargon.", "Repérez une étape manquante."),
        L("Entrées et sorties", "Nommer ce qui entre et ce qui sort.", ["Entrée", "Traitement", "Sortie"], "Entrée : liste de prix. Sortie : total en FCFA.", "Remplissez entrée / sortie pour 3 cas.", "Inventez un cas où la sortie est un message d'erreur."),
        L("Pseudo-code simple", "Écrire les étapes comme une recette.", ["Lire", "Calculer", "Afficher"], "Lire prix, lire quantité, total = prix × quantité, afficher total.", "Écrivez le pseudo-code du panier.", "Faites relire votre pseudo-code à quelqu'un.")
      ],
      [
        Q("Avant de coder, on :", ["Découpe le problème en étapes", "Tape au hasard", "Change de langage", "Ignore le résultat"], 0),
        Q("Une entrée est :", ["Une donnée fournie", "Le résultat final", "Un commentaire", "Une couleur"], 0),
        Q("Le pseudo-code sert à :", ["Clarifier la logique", "Remplacer les tests", "Cacher une erreur", "Créer un site"], 0),
        Q("Le résultat attendu se fixe :", ["Avant le détail technique", "Après publication seulement", "Au hasard", "Jamais"], 0)
      ],
      [
        Q("Si une étape manque, le programme :", ["Risque de donner un mauvais résultat", "Marche toujours", "Devient plus court", "N'a pas besoin de test"], 0),
        Q("Le total d'un panier a besoin :", ["Des prix et des quantités", "D'une couleur", "D'un mot de passe", "D'un logo"], 0),
        Q("Faire relire le pseudo-code vérifie :", ["Que les étapes sont compréhensibles", "La syntaxe d'un langage", "Le design", "Le dépôt Git"], 0),
        Q("Une sortie peut être :", ["Un nombre ou un message", "Seulement une image", "Uniquement un secret", "Toujours vide"], 0),
        Q("Le livrable est :", ["Problème découpé et pseudo-code clair", "Du code sans étapes", "Une demande non lue", "Un oral"], 0)
      ]
    ),
    pack(
      [
        L("Variables", "Ranger une valeur sous un nom.", ["Nom clair", "Valeur", "Réaffectation"], "total = 0 puis total = total + 1500.", "Nommez 4 variables utiles à une caisse.", "Changez une valeur et dites ce qui change."),
        L("Types utiles", "Reconnaître nombre, texte et vrai/faux.", ["Nombre", "Texte", "Booléen"], "paye = vrai ; message = \"Merci\".", "Classez 6 valeurs par type.", "Repérez un type faux dans un exemple."),
        L("Expressions", "Combiner des valeurs avec des opérateurs.", ["+", "-", "*", "/", "Comparaison"], "reste = montant - paye.", "Écrivez 5 expressions correctes.", "Corrigez une expression ambiguë.")
      ],
      [
        Q("Une variable sert à :", ["Garder une valeur sous un nom", "Dessiner", "Créer un compte", "Styler une page"], 0),
        Q("Un booléen vaut :", ["Vrai ou faux", "Uniquement un texte", "Uniquement une image", "Toujours zéro"], 0),
        Q("Réaffecter une variable :", ["Change sa valeur", "Supprime le programme", "Crée un type", "Ignore le nom"], 0),
        Q("Une expression calcule :", ["Une nouvelle valeur", "Un logo", "Un fichier", "Un mot de passe"], 0)
      ],
      [
        Q("Un nom clair aide à :", ["Lire et corriger", "Cacher le sens", "Éviter les tests", "Changer de sujet"], 0),
        Q("1500 et \"1500\" :", ["Nombre vs texte", "Sont identiques partout", "Sont des booléens", "Sont des listes"], 0),
        Q("montant - paye donne :", ["Le reste à régler", "Toujours zéro", "Un texte", "Un booléen"], 0),
        Q("Comparer deux nombres sert à :", ["Décider ensuite", "Afficher un logo", "Créer un fichier", "Ignorer le résultat"], 0),
        Q("Le livrable est :", ["Variables et expressions justes", "Des noms confus", "Des types mélangés", "Un oral"], 0)
      ]
    ),
    pack(
      [
        L("Si / sinon", "Choisir selon une condition.", ["Condition", "Branche vraie", "Branche fausse"], "Si total >= 50000 alors remise, sinon prix plein.", "Écrivez 3 décisions métier.", "Ajoutez un cas limite (égalité)."),
        L("Conditions composées", "Combiner plusieurs tests.", ["et", "ou", "non"], "Client fidèle et total >= 30000.", "Écrivez 2 conditions avec et/ou.", "Simplifiez une condition trop longue."),
        L("Erreurs de logique", "Repérer une condition qui dit le contraire.", ["Ordre des tests", "Cas oublié", "Condition inversée"], "Un étudiant avec 10/20 est reçu : la condition était fausse.", "Corrigez 3 conditions cassées.", "Inventez un test qui prouve la correction.")
      ],
      [
        Q("Une condition décide :", ["Quelle branche exécuter", "La couleur du site", "Le nom du fichier", "Le logo"], 0),
        Q("Le cas d'égalité doit être :", ["Prévu explicitement", "Ignoré", "Toujours faux", "Secret"], 0),
        Q("et exige :", ["Que les deux tests soient vrais", "Qu'un seul soit vrai", "Aucun test", "Un texte"], 0),
        Q("Une condition inversée :", ["Donne le mauvais résultat", "Améliore toujours le code", "Supprime les branches", "Crée une variable"], 0)
      ],
      [
        Q("sinon couvre :", ["Le cas où la condition est fausse", "Tous les cas y compris le vrai", "Aucun cas", "Seulement l'égalité"], 0),
        Q("ou est vrai si :", ["Au moins un test est vrai", "Les deux sont faux", "Aucun n'est vrai", "C'est un nombre"], 0),
        Q("Un test de preuve :", ["Montre que la correction marche", "Remplace la condition", "Cache l'erreur", "Change le type"], 0),
        Q("Trop de conditions empilées :", ["Doivent être simplifiées", "Sont toujours mieux", "Évitent les tests", "Remplacent les variables"], 0),
        Q("Le livrable est :", ["Décisions correctes et testées", "Des conditions inversées", "Des cas oubliés", "Un oral"], 0)
      ]
    ),
    pack(
      [
        L("Boucles compter", "Répéter un nombre de fois connu.", ["Compteur", "Début", "Fin"], "Afficher les 12 mois de cotisation.", "Écrivez la boucle des 12 mois.", "Changez pour 6 mois et vérifiez."),
        L("Boucles tant que", "Répéter tant qu'une condition est vraie.", ["Condition de poursuite", "Mise à jour", "Arrêt"], "Tant que le solde < objectif, ajouter une épargne.", "Écrivez la boucle d'épargne.", "Montrez ce qui évite une boucle infinie."),
        L("Tableaux et projet notes", "Parcourir une liste et produire un résultat.", ["Liste", "Parcours", "Agrégat"], "Moyenne de 8 notes d'élèves.", "Calculez moyenne, min et max.", "Livrez le mini outil notes + 3 tests.")
      ],
      [
        Q("Une boucle sert à :", ["Répéter sans tout retaper", "Supprimer les variables", "Créer un logo", "Éviter les tests"], 0),
        Q("Sans mise à jour, tant que :", ["Peut tourner sans fin", "S'arrête toujours", "Crée un tableau", "Change le type"], 0),
        Q("Parcourir un tableau permet de :", ["Traiter chaque élément", "Ignorer les valeurs", "Créer un booléen", "Styler"], 0),
        Q("La moyenne a besoin :", ["De la somme et du nombre d'éléments", "Du seul maximum", "D'une couleur", "D'un mot de passe"], 0)
      ],
      [
        Q("Compter de 1 à 12 vérifie :", ["Que la borne de fin est correcte", "La couleur", "Le dépôt", "Le CSS"], 0),
        Q("L'arrêt d'une boucle doit être :", ["Atteignable", "Impossible", "Secret", "Aléatoire"], 0),
        Q("Min et max se trouvent :", ["En parcourant la liste", "Sans lire les notes", "Au hasard", "Dans le titre"], 0),
        Q("Trois tests sur le projet prouvent :", ["Que moyenne, min et max sont justes", "Que le logo est beau", "Que Git est inutile", "Que le texte suffit"], 0),
        Q("Le badge demande :", ["Outil notes testé (moyenne, min, max)", "Une boucle infinie", "Des notes non lues", "Un travail d'un tiers"], 0)
      ]
    )
  ],
  "algo-2": [
    pack(
      [
        L("Fonctions", "Isoler une action réutilisable.", ["Nom", "Paramètres", "Retour"], "fonction total(prix, quantité).", "Écrivez 3 fonctions utiles à une caisse.", "Réutilisez total dans un autre calcul."),
        L("Portée et clarté", "Savoir où une variable existe.", ["Locale", "Paramètre", "Nom explicite"], "Ne pas réutiliser i pour tout.", "Corrigez 2 fonctions confuses.", "Renommez pour que l'intention se lise."),
        L("Décomposition", "Couper un problème en fonctions.", ["Une responsabilité", "Enchaînement", "Test unitaire simple"], "lireNotes → moyenne → afficher.", "Découpez le projet notes en 3 fonctions.", "Testez chaque fonction isolément.")
      ],
      [
        Q("Une fonction sert à :", ["Réutiliser une action", "Mélanger tout le code", "Cacher les tests", "Créer un logo"], 0),
        Q("Un paramètre est :", ["Une entrée de la fonction", "Toujours une sortie", "Un fichier", "Une couleur"], 0),
        Q("Une variable locale :", ["Vit dans la fonction", "Est mondiale partout", "Remplace les tests", "Est un type"], 0),
        Q("Une responsabilité par fonction aide à :", ["Corriger au bon endroit", "Allonger sans but", "Éviter les noms", "Supprimer les retours"], 0)
      ],
      [
        Q("Le retour d'une fonction donne :", ["Le résultat au reste du programme", "Un logo", "Un secret", "Une boucle"], 0),
        Q("Tester une fonction isolément :", ["Vérifie son comportement", "Remplace le programme", "Ignore les paramètres", "Change le type"], 0),
        Q("Réutiliser total évite :", ["De recopier la même erreur", "Les tests", "Les noms clairs", "Les paramètres"], 0),
        Q("Des noms confus :", ["Ralentissent la correction", "Améliorent la vitesse CPU", "Créent des booléens", "Remplacent les fonctions"], 0),
        Q("Le livrable est :", ["Fonctions claires et testées", "Un seul bloc confus", "Des noms opaques", "Un oral"], 0)
      ]
    ),
    pack(
      [
        L("Complexité intuitive", "Estimer si un calcul grossit trop vite.", ["Compter les tours", "Plus de données", "Choisir une méthode simple"], "Parcourir 1000 notes une fois vs deux fois.", "Comparez 2 approches sur le même problème.", "Choisissez la plus simple qui reste correcte."),
        L("Recherche", "Trouver un élément dans une liste.", ["Parcours", "Condition d'arrêt", "Absent / trouvé"], "Chercher le matricule 2417 dans 200 élèves.", "Écrivez la recherche.", "Testez le cas absent."),
        L("Tri simple", "Ordonner pour comparer plus facilement.", ["Comparer", "Échanger", "Liste triée"], "Trier 10 montants croissants.", "Implémentez un tri simple.", "Vérifiez avec une liste déjà triée et une inversée.")
      ],
      [
        Q("Compter les tours sert à :", ["Voir si l'algorithme grossit trop", "Choisir une couleur", "Créer un compte", "Styler"], 0),
        Q("Une recherche s'arrête quand :", ["L'élément est trouvé ou la liste finie", "Le logo apparaît", "Le type change", "On ignore le cas absent"], 0),
        Q("Trier aide à :", ["Comparer et classer", "Supprimer les données", "Éviter les tests", "Cacher une erreur"], 0),
        Q("Une méthode plus simple mais correcte :", ["Est préférable", "Est toujours plus lente", "Est interdite", "Ignore le résultat"], 0)
      ],
      [
        Q("Deux parcours complets coûtent :", ["Environ deux fois plus de tours", "Zéro tour", "Toujours moins qu'un", "Un booléen"], 0),
        Q("Le cas absent doit :", ["Renvoyer un résultat clair", "Planter sans message", "Inventer une valeur", "Boucler"], 0),
        Q("Une liste déjà triée vérifie :", ["Que le tri ne casse pas l'ordre", "Le logo", "Le CSS", "Le dépôt"], 0),
        Q("Échanger deux valeurs sert au :", ["Tri", "Affichage seul", "Mot de passe", "Type"], 0),
        Q("Le livrable est :", ["Recherche et tri vérifiés", "Une recherche sans cas absent", "Un tri non testé", "Un oral"], 0)
      ]
    ),
    pack(
      [
        L("Récursivité douce", "Comprendre un problème qui se rappelle lui-même.", ["Cas de base", "Cas récursif", "Arrêt"], "factorial(n) = n × factorial(n-1), base 0 ou 1.", "Écrivez factorial avec cas de base.", "Tracez factorial(4) sur papier."),
        L("Quand ne pas récursiver", "Préférer une boucle si c'est plus clair.", ["Lisibilité", "Risque de pile", "Équivalence"], "Somme d'une liste : boucle souvent plus claire.", "Réécrivez une récursion en boucle.", "Comparez clarté et résultat."),
        L("Invariants", "Garder une vérité vraie à chaque tour.", ["Avant", "Pendant", "Après"], "Dans un tri, la partie gauche reste triée.", "Écrivez l'invariant de votre tri.", "Vérifiez-le sur 3 itérations.")
      ],
      [
        Q("Le cas de base :", ["Arrête la récursion", "Lance une boucle infinie", "Supprime les paramètres", "Crée un logo"], 0),
        Q("Sans cas de base, la récursion :", ["Ne s'arrête pas", "Est plus claire", "Remplace les tests", "Trie toute seule"], 0),
        Q("Une boucle est préférable si :", ["Elle est plus lisible pour le même résultat", "Elle est toujours plus lente", "Elle interdit les tests", "Elle cache l'invariant"], 0),
        Q("Un invariant est :", ["Une vérité maintenue pendant l'algo", "Une couleur", "Un mot de passe", "Un fichier"], 0)
      ],
      [
        Q("Tracer factorial(4) vérifie :", ["La compréhension du déroulement", "Le design", "Le dépôt Git", "Le CSS"], 0),
        Q("Réécrire en boucle prouve :", ["L'équivalence du résultat", "Que la récursion est interdite", "Que les tests sont inutiles", "Que le type change"], 0),
        Q("Vérifier l'invariant sur 3 tours :", ["Détecte une erreur tôt", "Remplace le code", "Cache le bug", "Crée un tableau"], 0),
        Q("La pile récursive grossit avec :", ["La profondeur des appels", "La couleur", "Le logo", "Le nom du fichier"], 0),
        Q("Le livrable est :", ["Récursion comprise et variante en boucle", "Une récursion sans base", "Un invariant non vérifié", "Un oral"], 0)
      ]
    ),
    pack(
      [
        L("Cadrer le projet planning", "Choisir un outil de planification simple.", ["Besoin", "Données", "Règles"], "Répartir 5 tâches sur 3 jours sans dépasser 4 h/jour.", "Écrivez les règles.", "Listez les entrées et la sortie."),
        L("Algorithme et tests", "Produire un planning valide et le prouver.", ["Affectation", "Contrainte de charge", "Jeux de tests"], "Si une journée dépasse 4 h, refuser ou rééquilibrer.", "Codez l'algo.", "Passez 4 tests (ok, surcharge, vide, égalité)."),
        L("Livrer", "Documenter pour qu'un autre reproduise.", ["Lancer", "Exemples", "Limites"], "README avec 2 exemples de planning.", "Rédigez le README.", "Faites rejouer un exemple sans vous.")
      ],
      [
        Q("Les règles du projet se fixent :", ["Avant de coder", "Après publication seulement", "Au hasard", "Dans le logo"], 0),
        Q("Une contrainte de charge évite :", ["Une journée trop pleine", "Les tests", "Les entrées", "Le README"], 0),
        Q("Un jeu de tests couvre :", ["Les cas normaux et limites", "Seulement le cas heureux", "Le design", "Le CSS"], 0),
        Q("Le README permet de :", ["Reproduire le résultat", "Cacher les limites", "Remplacer l'algo", "Éviter les exemples"], 0)
      ],
      [
        Q("Le cas vide vérifie :", ["Le comportement sans tâches", "Le logo", "La couleur", "Le dépôt"], 0),
        Q("Rééquilibrer sert à :", ["Respecter la contrainte", "Ignorer la surcharge", "Supprimer les tests", "Changer le type"], 0),
        Q("Faire rejouer sans vous prouve :", ["Que la doc suffit", "Que l'algo est secret", "Que les tests sont inutiles", "Que le planning est oral"], 0),
        Q("Les limites disent :", ["Ce que l'outil ne gère pas encore", "Que tout est possible", "Le mot de passe", "La météo"], 0),
        Q("Le badge demande :", ["Planning algorithmique testé et documenté", "Un planning non testé", "Un README absent", "Un travail d'un tiers"], 0)
      ]
    )
  ],
  "algo-3": [
    pack(
      [
        L("Structures : pile et file", "Choisir la bonne structure pour l'ordre.", ["LIFO", "FIFO", "Cas d'usage"], "File d'attente guichet ; pile pour annuler une action.", "Classez 6 situations pile/file.", "Implémentez push/pop ou enqueue/dequeue en pseudo-code."),
        L("Dictionnaire / map", "Accéder vite par une clé.", ["Clé", "Valeur", "Recherche"], "Matricule → fiche élève.", "Construisez une map de 5 élèves.", "Mesurez l'intérêt vs parcours de liste."),
        L("Choisir une structure", "Justifier le choix pour un besoin réel.", ["Opérations fréquentes", "Mémoire", "Simplicité"], "Historique d'annulation → pile.", "Pour 3 besoins, choisissez et justifiez.", "Proposez une mauvaise structure et pourquoi.")
      ],
      [
        Q("Une pile est :", ["Dernier entré, premier sorti", "Premier entré, premier sorti", "Un tri", "Un booléen"], 0),
        Q("Une file est :", ["Premier entré, premier sorti", "Dernier entré, premier sorti", "Un graphique", "Un type"], 0),
        Q("Une map sert à :", ["Retrouver vite par clé", "Trier des couleurs", "Créer un logo", "Éviter les clés"], 0),
        Q("Le choix de structure dépend :", ["Des opérations fréquentes", "Du logo", "Du CSS", "Du hasard"], 0)
      ],
      [
        Q("Annuler la dernière action utilise :", ["Une pile", "Une file", "Un tri fusion", "Un booléen"], 0),
        Q("Une file d'attente guichet utilise :", ["Une file", "Une pile", "Un hash de logo", "Un CSS"], 0),
        Q("Comparer map et liste montre :", ["Le coût de la recherche", "La couleur", "Le dépôt", "Le titre"], 0),
        Q("Une mauvaise structure :", ["Ralentit ou complique", "Est toujours plus sûre", "Remplace les tests", "Crée des clés toutes seules"], 0),
        Q("Le livrable est :", ["Structures choisies et justifiées", "Un choix sans raison", "Une map sans clé", "Un oral"], 0)
      ]
    ),
    pack(
      [
        L("Graphes légers", "Représenter des liens entre éléments.", ["Sommets", "Arêtes", "Voisins"], "Quartiers reliés par des routes.", "Dessinez un graphe à 5 sommets.", "Listez les voisins de chaque sommet."),
        L("Parcours en largeur", "Explorer niveau par niveau.", ["File", "Visités", "Distance"], "Plus court chemin en nombre de routes.", "Parcourez depuis un départ.", "Donnez la distance à 2 sommets."),
        L("Parcours en profondeur", "Explorer en descendant d'abord.", ["Pile ou récursion", "Visités", "Chemin"], "Explorer un labyrinthe de salles.", "Parcourez en profondeur.", "Comparez l'ordre obtenu avec le BFS.")
      ],
      [
        Q("Un sommet est :", ["Un élément du graphe", "Une couleur", "Un logo", "Un CSS"], 0),
        Q("BFS s'appuie surtout sur :", ["Une file", "Un tri", "Un booléen seul", "Un fichier PDF"], 0),
        Q("DFS s'appuie surtout sur :", ["Une pile ou la récursion", "Une moyenne", "Un logo", "Un tarif"], 0),
        Q("Marquer visité évite :", ["De revisiter en boucle", "Les arêtes", "Les sommets", "Les tests"], 0)
      ],
      [
        Q("La distance BFS compte :", ["Le nombre d'arêtes du plus court chemin simple", "Le poids en FCFA toujours", "La couleur", "Le CSS"], 0),
        Q("Comparer BFS et DFS montre :", ["Des ordres d'exploration différents", "Le même ordre toujours", "Qu'un seul existe", "Que les graphes sont inutiles"], 0),
        Q("Sans liste de voisins, on :", ["Ne peut pas parcourir correctement", "Trie mieux", "Crée un PDF", "Change le type"], 0),
        Q("Un graphe de quartiers sert à :", ["Modéliser des liaisons réelles", "Styler une page", "Cacher une clé", "Remplacer les tests"], 0),
        Q("Le livrable est :", ["Graphe et parcours BFS/DFS compris", "Un graphe sans sommets", "Un parcours sans visité", "Un oral"], 0)
      ]
    ),
    pack(
      [
        L("Optimiser sans sur-ingénierie", "Améliorer ce qui est mesurable.", ["Mesurer", "Bottleneck", "Changement simple"], "Un rapport met 8 s : le nettoyage tourne 2 fois.", "Trouvez le goulot sur un exemple.", "Proposez une amélioration simple."),
        L("Mémoïsation légère", "Éviter de recalculer le même résultat.", ["Cache", "Clé de calcul", "Invalidation"], "Fibonacci naïf vs version mémorisée.", "Implémentez une mémoïsation simple.", "Comparez le nombre d'appels."),
        L("Qualité algorithmique", "Lire un algo comme un pro.", ["Correctness", "Lisibilité", "Cas limites"], "Revue d'un tri et d'une recherche.", "Faites une revue de 2 algos.", "Listez 3 risques et 3 correctifs.")
      ],
      [
        Q("On optimise après :", ["Avoir un résultat correct", "Avoir un logo", "Avoir supprimé les tests", "Avoir caché le bug"], 0),
        Q("Un goulot est :", ["L'endroit qui consomme le plus", "Une couleur", "Un sommet sans arête", "Un PDF"], 0),
        Q("La mémoïsation évite :", ["Les recalculs inutiles", "Les clés", "Les tests", "La lisibilité"], 0),
        Q("Une revue cherche :", ["Erreurs, cas limites, clarté", "Seulement le style", "Le tarif", "Le CSS"], 0)
      ],
      [
        Q("Mesurer avant/après prouve :", ["Que l'amélioration est réelle", "Que le logo a changé", "Que Git est inutile", "Que le type a changé"], 0),
        Q("Une clé de cache doit :", ["Identifier le calcul", "Être aléatoire toujours", "Être un logo", "Être vide"], 0),
        Q("Un correctif de revue doit être :", ["Concret et testable", "Vague", "Secret", "Oral seulement"], 0),
        Q("Sur-ingénierie signifie :", ["Compliquer sans gain clair", "Simplifier", "Tester", "Documenter"], 0),
        Q("Le livrable est :", ["Amélioration mesurée et revue écrite", "Une optimisation non mesurée", "Une revue vide", "Un oral"], 0)
      ]
    ),
    pack(
      [
        L("Cadrer le projet itinéraire", "Relier des lieux avec contraintes.", ["Lieux", "Liaisons", "Contrainte"], "Livreur : 6 points, minimiser les étapes.", "Écrivez le besoin et les données.", "Fixez ce que « mieux » signifie."),
        L("Construire et évaluer", "Produire un itinéraire et le scorer.", ["Graphe", "Parcours", "Score"], "Score = nombre d'étapes + pénalité si contrainte cassée.", "Construisez une solution.", "Comparez 2 stratégies sur les mêmes données."),
        L("Soutenance portfolio", "Expliquer choix, limites et preuves.", ["Décision", "Preuve", "Limite"], "Présentation 8 minutes + README.", "Préparez le pitch.", "Faites une soutenance blanche.")
      ],
      [
        Q("« Mieux » doit être :", ["Défini par un score clair", "Laissé vague", "Un logo", "Un sentiment"], 0),
        Q("Comparer 2 stratégies demande :", ["Les mêmes données de test", "Des données différentes", "Aucun score", "Un oral seul"], 0),
        Q("Une contrainte cassée :", ["Augmente la pénalité ou invalide", "Améliore le score", "Est ignorée", "Crée un sommet"], 0),
        Q("Le pitch portfolio montre :", ["Problème, solution, preuve, limite", "Seulement le code", "Seulement le design", "Le mot de passe"], 0)
      ],
      [
        Q("Le graphe du livreur contient :", ["Points et liaisons", "Seulement des couleurs", "Un PDF", "Un CSS"], 0),
        Q("Une soutenance blanche sert à :", ["Repérer les trous avant le vrai oral", "Remplacer les tests", "Cacher les limites", "Changer le score au hasard"], 0),
        Q("Le README du projet expert contient :", ["Lancement, exemples, limites", "Un secret", "Rien", "La météo"], 0),
        Q("Sans preuve chiffrée, le choix d'algo :", ["Est faible", "Est toujours accepté", "Remplace le graphe", "Crée une file"], 0),
        Q("Le badge demande :", ["Itinéraire algorithmique prouvé et soutenu", "Un graphe non testé", "Un pitch sans limite", "Un travail d'un tiers"], 0)
      ]
    )
  ]
};
