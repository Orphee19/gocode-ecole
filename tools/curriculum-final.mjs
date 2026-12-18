function L(title, goal, teach, example, guided, solo, extra = {}) {
  return { title, minutes: extra.minutes || 22, goal, teach, example, guided, solo, ...extra };
}
function Q(q, choices, answer) {
  return { q, choices, answer };
}
function pack(lessons, quiz, validation) {
  return { lessons, quiz, validation };
}

export const FINAL = {
  "dj-3": [
    pack(
      [L("Répondre en JSON", "Créer une route qui renvoie des données.", ["Vue API", "JSON", "Liste d'objets"], "GET /api/articles renvoie les titres.", "Créez la route.", "Ajoutez la date dans la réponse."), L("Lire un détail", "Renvoyer un objet ou une erreur 404.", ["Identifiant", "Objet trouvé", "404 si absent"], "Un id inconnu renvoie 404.", "Créez la route détail.", "Testez un id existant et un id absent."), L("Documenter l'API", "Décrire routes, réponses et erreurs.", ["Méthode", "Chemin", "Exemple"], "README API d'une page.", "Rédigez la doc.", "Faites appeler une route avec seulement la doc.")],
      [Q("Une API JSON renvoie :", ["Des données structurées", "Seulement une page CSS", "Un mot de passe", "Une image obligatoire"], 0), Q("Un identifiant absent doit renvoyer :", ["404", "200 avec un objet inventé", "500 toujours", "Rien"], 0), Q("La documentation donne :", ["Route, réponse et erreur", "Le secret", "Le mot de passe admin", "La météo"], 0), Q("GET sert ici à :", ["Lire", "Supprimer sans contrôle", "Créer un compte", "Styler"], 0)],
      [Q("La liste JSON contient :", ["Les objets prévus", "Le HTML complet", "Les mots de passe", "Le gitignore"], 0), Q("404 signifie :", ["Ressource introuvable", "Succès", "Redirection CSS", "Formulaire valide"], 0), Q("Un exemple de réponse aide à :", ["Comprendre le format", "Cacher l'erreur", "Publier un secret", "Éviter la route"], 0), Q("La doc se vérifie en :", ["L'utilisant sans l'auteur", "La laissant incomplète", "La remplaçant par un oral", "Y mettant un secret"], 0), Q("Le livrable est :", ["API liste, détail et documentation", "Une route sans erreur", "Une doc vide", "Un oral"], 0)]
    ),
    pack(
      [L("Droits", "Protéger une route d'écriture.", ["Authentification", "Permission", "Refus 403 ou 401"], "Seul un compte connecté peut créer.", "Protégez la création.", "Appelez la route sans compte."), L("Données sensibles", "Ne jamais renvoyer un mot de passe ou un secret.", ["Champs autorisés", "Champs exclus", "Revue de la réponse"], "La réponse utilisateur contient le nom, pas le mot de passe.", "Vérifiez la réponse.", "Retirez un champ sensible."), L("Contrôler l'entrée", "Refuser une donnée invalide.", ["Champ obligatoire", "Type", "Message d'erreur"], "Un titre vide est refusé.", "Ajoutez le contrôle.", "Envoyez une donnée invalide et lisez l'erreur.")],
      [Q("Une route d'écriture protégée refuse :", ["Un appel sans droit", "Tout le monde", "Seulement les admins toujours", "Les lectures publiques utiles"], 0), Q("Un mot de passe dans la réponse est :", ["Une faute grave", "Normal", "Utile", "Obligatoire"], 0), Q("Une donnée invalide doit être :", ["Refusée avec un message", "Enregistrée", "Ignorée", "Transformée au hasard"], 0), Q("403 ou 401 indique :", ["Un accès refusé", "Un succès", "Une page CSS", "Une migration"], 0)],
      [Q("Sans compte, la création doit :", ["Échouer", "Réussir", "Créer un admin", "Renvoyer le secret"], 0), Q("La revue de réponse vérifie :", ["Qu'aucun champ sensible ne sort", "La couleur", "Le logo", "La météo"], 0), Q("Le message d'erreur dit :", ["Ce qui est invalide", "Le secret", "Rien", "Le mot de passe"], 0), Q("La permission se teste :", ["Avec et sans droit", "Une seule fois connecté", "Sans appel", "Dans le CSS"], 0), Q("Le livrable est :", ["Routes protégées et entrées contrôlées", "Une API ouverte en écriture", "Une réponse avec secret", "Un oral"], 0)]
    ),
    pack(
      [L("Préparer la mise en ligne", "Séparer réglages locaux et réglages de production.", ["DEBUG désactivé", "Secret hors du dépôt", "Hôtes autorisés"], "Le secret n'est pas dans GitHub.", "Vérifiez ces trois points.", "Corrigez celui qui manque."), L("Publier", "Mettre l'application en ligne et ouvrir l'URL.", ["Déploiement", "Page d'accueil", "Route API"], "L'URL publique répond.", "Déployez.", "Testez accueil et API."), L("Vérifier après publication", "Rejouer les tests sur l'URL publique.", ["Lecture", "Refus", "Erreur"], "La création sans compte est encore refusée en ligne.", "Rejouez trois tests.", "Notez l'écart éventuel.")],
      [Q("DEBUG en production doit être :", ["Désactivé", "Activé", "Public", "Sans importance"], 0), Q("Le secret de production reste :", ["Hors du dépôt", "Dans le README", "Dans GitHub", "Dans le JSON public"], 0), Q("Après déploiement, on teste :", ["L'URL publique", "Seulement le serveur local", "Rien", "Le CSS seul"], 0), Q("Un refus local doit aussi :", ["Fonctionner en ligne", "Disparaître", "Devenir public", "Être ignoré"], 0)],
      [Q("ALLOWED_HOSTS limite :", ["Les hôtes acceptés", "Les couleurs", "Les templates", "Les commits"], 0), Q("Si l'accueil public ne s'ouvre pas, le déploiement est :", ["À corriger", "Terminé", "Optionnel", "Validé"], 0), Q("La route API publique doit :", ["Répondre comme prévu", "Renvoyer le secret", "Être absente", "Afficher DEBUG"], 0), Q("Un écart entre local et production doit être :", ["Noté et corrigé", "Ignoré", "Caché", "Documenté comme succès"], 0), Q("Le livrable est :", ["Application en ligne et retestée", "Un déploiement non ouvert", "Un secret publié", "Un oral"], 0)]
    ),
    pack(
      [L("Cadrer", "Définir l'application finale, l'API et les droits.", ["Parcours", "Routes", "Règles"], "Application déployable avec API documentée.", "Écrivez le cadrage.", "Listez les routes."), L("Réaliser", "Construire, protéger, documenter et déployer.", ["Parcours", "API", "Déploiement"], "La démo publique fonctionne.", "Réalisez.", "Rejouez la recette."), L("Soutenir", "Présenter démo, droits et limites.", ["Démo", "Documentation", "Limite"], "Soutenance de 5 minutes.", "Préparez.", "Présentez.")],
      [Q("Le projet final réunit :", ["Application, API, droits et déploiement", "Une page locale seulement", "Un secret public", "Un oral"], 0), Q("La recette se rejoue :", ["Sur l'URL publique", "Seulement en local", "Sans test", "Sans documentation"], 0), Q("La soutenance montre :", ["Démo, droits et limite", "Le mot de passe", "Un dépôt vide", "Une promesse"], 0), Q("La documentation reste :", ["Alignée avec les routes réelles", "Plus large que le code", "Secrète", "Facultative"], 0)],
      [Q("Les routes se listent :", ["Avant de soutenir", "Après, de mémoire", "Sans méthode", "Sans erreur prévue"], 0), Q("Un droit oublié en production est :", ["Un défaut bloquant", "Acceptable", "Invisible", "À documenter comme succès"], 0), Q("La limite présentée est :", ["Honnête", "Cachée", "Un secret", "Une excuse sans projet"], 0), Q("Le README permet de :", ["Relancer et tester", "Retrouver le secret", "Éviter le déploiement", "Remplacer l'API"], 0), Q("Le badge demande :", ["Application déployée, API et documentation", "Un projet local non testé", "Un secret dans le dépôt", "Un travail d'un tiers"], 0)]
    )
  ],
  "py-1": [
    pack(
      [
        L(
          "Premier script",
          "Afficher un message et un calcul.",
          ["print", "Variable", "Exécution"],
          "On calcule le total d’une course de taxi à Libreville (FCFA) et on l’affiche.",
          "Écrivez le script avec une variable prix_course et un print du total.",
          "Changez le montant (ex. 3500 → 5200) et relancez : le nouvel affichage doit suivre.",
          {
            explain: "Avant les sites web, on apprend à faire exécuter des instructions précises. print et les variables sont la base de tout script Python utile au quotidien (caisse, devis, suivi).",
            code: "prix_course = 3500\nprint(\"Total course :\", prix_course, \"FCFA\")\n\n# Variante avec calcul\nprise_en_charge = 500\ndistance_km = 6\nprix_km = 400\ntotal = prise_en_charge + distance_km * prix_km\nprint(\"Total estimé :\", total, \"FCFA\")",
            steps: [
              "Ouvrez l’atelier / votre console Python.",
              "Créez une variable prix_course = 3500.",
              "Affichez-la avec print et le libellé Total course.",
              "Ajoutez le calcul prise en charge + km × prix/km, puis réaffichez."
            ],
            mistakes: [
              "Oublier les guillemets autour du texte dans print.",
              "Écrire Print avec une majuscule (Python est sensible à la casse).",
              "Changer le montant sans relancer le script."
            ],
            success: "Le script affiche un total en FCFA cohérent et change correctement quand vous modifiez les valeurs."
          }
        ),
        L(
          "Types",
          "Distinguer texte, entier et décimal.",
          ["str", "int", "float"],
          "Le prix est un entier (FCFA), le nom du client est un texte, le taux éventuel est un décimal.",
          "Créez trois variables : client (str), prix (int), taux (float).",
          "Affichez leur type avec type(...) pour chacune.",
          {
            explain: "Mélanger un prix « 3500 » (texte) avec un calcul provoque des erreurs. Savoir le type évite les bugs dès le premier module.",
            code: "client = \"Amina\"\nprix = 3500\ntaux = 0.18\n\nprint(client, type(client))\nprint(prix, type(prix))\nprint(taux, type(taux))\n\n# Attention : ceci concatène du texte, ça ne calcule pas\nprint(\"3500\" + \"500\")",
            steps: [
              "Déclarez client, prix et taux comme dans l’exemple.",
              "Affichez type(client), type(prix), type(taux).",
              "Essayez \"3500\" + \"500\" puis 3500 + 500 : comparez les résultats.",
              "Corrigez mentalement : pour calculer, il faut des nombres (int/float)."
            ],
            mistakes: [
              "Mettre le prix entre guillemets puis tenter une multiplication.",
              "Confondre virgule française et point décimal (en Python : 0.18).",
              "Croire que type() modifie la variable — il informe seulement."
            ],
            success: "Vous nommez correctement str / int / float et vous savez pourquoi \"3500\"+\"500\" ≠ 4000."
          }
        ),
        L(
          "Demander une valeur",
          "Lire une saisie et l'utiliser.",
          ["input", "Conversion", "Affichage"],
          "Demander la quantité d’articles et afficher le total = prix unitaire × quantité.",
          "Écrivez la saisie avec input, convertissez en int, calculez, affichez.",
          "Testez une quantité de 4, puis 1, puis une saisie invalide (lettre) pour voir l’erreur.",
          {
            explain: "Un vrai outil console interroge l’utilisateur. input renvoie du texte : la conversion int(...) est obligatoire avant tout calcul.",
            code: "prix_unitaire = 1500\nquantite_texte = input(\"Quantité : \")\nquantite = int(quantite_texte)\ntotal = prix_unitaire * quantite\nprint(\"Total :\", total, \"FCFA\")",
            steps: [
              "Fixez un prix_unitaire en FCFA.",
              "Demandez la quantité avec input.",
              "Convertissez avec int(...) avant de multiplier.",
              "Affichez le total, puis retestez avec 4."
            ],
            mistakes: [
              "Multiplier directement le résultat de input sans int().",
              "Oublier que int(\"abc\") provoque une erreur — c’est normal à ce stade.",
              "Ne tester qu’une seule valeur."
            ],
            success: "Pour une quantité 4 et un prix 1500, le script affiche 6000 FCFA."
          }
        )
      ],
      [Q("print sert à :", ["Afficher", "Créer une page web", "Styler", "Publier"], 0), Q("Un prix entier se stocke en :", ["int", "str seulement", "bool", "list"], 0), Q("input renvoie d'abord :", ["Du texte", "Toujours un entier", "Une liste", "Un booléen"], 0), Q("Après changement du montant, il faut :", ["Relancer le script", "Deviner le résultat", "Effacer la variable", "Fermer Python"], 0)],
      [Q("Une variable sert à :", ["Garder une valeur nommée", "Dessiner", "Créer Git", "Chiffrer"], 0), Q("Le nom du client est :", ["Une chaîne", "Un entier", "Un booléen", "Une boucle"], 0), Q("Pour calculer avec une saisie, on :", ["Convertit le texte en nombre", "Additionne le texte tel quel", "Ignore la saisie", "Efface print"], 0), Q("Le script se vérifie en :", ["L'exécutant", "Le lisant sans jamais lancer", "Le renommant", "Le publiant seulement"], 0), Q("Le livrable est :", ["Un script qui calcule et affiche", "Un fichier vide", "Une saisie non convertie", "Un oral"], 0)]
    ),
    pack(
      [
        L("if", "Choisir un message selon une condition.", ["if", "else", "Comparaison"], "Si le montant dépasse 10000 FCFA, afficher Livraison offerte.", "Écrivez la condition avec if/else.", "Testez 8000 et 12000.", {
          explain: "Les décisions (livraison offerte, stock, note) se codent avec if/else. Testez toujours un cas vrai et un cas faux.",
          code: "montant = 12000\nif montant >= 10000:\n    print(\"Livraison offerte\")\nelse:\n    print(\"Livraison : 1500 FCFA\")",
          steps: ["Fixez montant = 8000 puis exécutez.", "Passez à 12000 et comparez le message.", "Changez le seuil si besoin, retestez les deux cas."],
          success: "8000 et 12000 affichent deux messages différents, cohérents avec le seuil."
        }),
        L("Boucle for", "Répéter une action sur une liste.", ["for", "Liste", "Affichage de chaque élément"], "Afficher trois produits d’un petit stock.", "Écrivez la boucle for.", "Ajoutez un quatrième produit et relancez.", {
          explain: "Dès que vous avez plusieurs articles, for évite le copier-coller et prépare les listes de caisse ou d’inventaire.",
          code: "produits = [\"Riz\", \"Huile\", \"Savon\"]\nfor nom in produits:\n    print(\"-\" , nom)",
          success: "La boucle affiche chaque produit ; un produit ajouté apparaît après relance."
        }),
        L("Boucle while", "Répéter tant qu'une condition reste vraie.", ["Compteur", "Condition d'arrêt", "Pas de boucle infinie"], "Compter de 1 à 5 avec while.", "Écrivez la boucle avec un compteur.", "Vérifiez qu'elle s'arrête bien à 5.", {
          explain: "while sert quand on ne connaît pas à l’avance le nombre exact de tours — mais le compteur doit avancer, sinon boucle infinie.",
          code: "n = 1\nwhile n <= 5:\n    print(n)\n    n = n + 1",
          mistakes: ["Oublier n = n + 1 (boucle infinie).", "Écrire while n = 5 au lieu de while n <= 5.", "Commencer à 0 sans adapter la condition."],
          success: "Les nombres 1 à 5 s’affichent, puis le programme s’arrête."
        })
      ],
      [Q("else s'exécute si :", ["La condition est fausse", "La condition est vraie", "Toujours", "Jamais"], 0), Q("for sert à :", ["Parcourir une liste", "Créer un fichier HTML", "Styler", "Publier"], 0), Q("while continue tant que :", ["La condition est vraie", "La liste est vide", "Le script est fermé", "print est absent"], 0), Q("Une boucle infinie est :", ["Une erreur à éviter", "Souhaitée", "Obligatoire", "Un type"], 0)],
      [Q("12000 avec un seuil à 10000 doit afficher :", ["Livraison offerte", "Rien", "Une erreur", "Le seuil"], 0), Q("Ajouter un produit à la liste doit :", ["L'afficher dans la boucle", "Casser la boucle", "Être impossible", "Changer le type"], 0), Q("Le compteur de while doit :", ["Avancer vers l'arrêt", "Rester fixe", "Disparaître", "Devenir du texte"], 0), Q("On teste une condition avec :", ["Une valeur vraie et une valeur fausse", "Une seule valeur", "Aucune exécution", "Un commentaire"], 0), Q("Le livrable est :", ["Condition et boucles testées", "Une boucle sans arrêt", "Un if non testé", "Un oral"], 0)]
    ),
    pack(
      [L("Fonction", "Ranger un calcul dans une fonction.", ["def", "Paramètre", "return"], "def total(prix, quantite).", "Écrivez la fonction.", "Appelez-la avec deux valeurs."), L("Liste", "Ajouter, lire et parcourir.", ["append", "Index", "len"], "Liste de courses de 4 articles.", "Créez la liste.", "Affichez le dernier article."), L("Combiner", "Utiliser fonction et liste ensemble.", ["Fonction qui reçoit la liste", "Boucle", "Résultat"], "Une fonction affiche le total des prix.", "Écrivez-la.", "Testez avec une liste vide.")],
      [Q("return sert à :", ["Renvoyer un résultat", "Afficher seulement", "Créer une liste", "Arrêter Python pour toujours"], 0), Q("append sert à :", ["Ajouter un élément", "Trier forcément", "Supprimer la liste", "Créer une fonction"], 0), Q("len donne :", ["Le nombre d'éléments", "Le premier élément", "Le type", "Le fichier"], 0), Q("Une liste vide doit être :", ["Prévue", "Interdite de test", "Une erreur toujours", "Un texte"], 0)],
      [Q("Un paramètre est :", ["Une valeur reçue par la fonction", "Un fichier", "Un commentaire", "Une boucle"], 0), Q("L'index du premier élément est :", ["0", "1", "-1 toujours", "len"], 0), Q("La fonction de total doit :", ["Renvoyer ou afficher le bon total", "Ignorer la liste", "Modifier Git", "Créer HTML"], 0), Q("Tester la liste vide vérifie :", ["Que le programme ne casse pas", "La couleur", "Le dépôt", "Le nom"], 0), Q("Le livrable est :", ["Fonctions et listes testées", "Une fonction sans appel", "Une liste non parcourue", "Un oral"], 0)]
    ),
    pack(
      [L("Cadrer l'outil", "Choisir un outil console utile.", ["Entrée", "Traitement", "Sortie"], "Calcul de caisse ou liste de tâches.", "Écrivez le cadrage.", "Fixez trois commandes."), L("Réaliser", "Coder, tester les cas et corriger.", ["Cas normal", "Cas vide", "Cas faux"], "Une quantité négative est refusée.", "Réalisez l'outil.", "Exécutez les trois cas."), L("Publier", "Déposer le code et le README.", ["Lancer", "Exemples", "Limite"], "README : python caisse.py.", "Publiez.", "Faites lancer avec le README.")],
      [Q("L'outil console a :", ["Une entrée, un traitement, une sortie", "Seulement un print", "Une page web obligatoire", "Un mot de passe"], 0), Q("Une quantité négative doit être :", ["Refusée", "Acceptée", "Ignorée", "Transformée en texte"], 0), Q("Le README dit :", ["Comment lancer", "Le mot de passe", "Rien", "La météo"], 0), Q("Les trois cas de test sont :", ["Normal, vide et faux", "Seulement le cas normal", "Aucun", "La couleur"], 0)],
      [Q("Les commandes se fixent :", ["Avant de tout coder", "Après la publication", "Au hasard", "Dans le CSS"], 0), Q("Un cas faux sert à :", ["Vérifier le refus", "Casser volontairement sans corriger", "Éviter le README", "Changer de projet"], 0), Q("Le dépôt contient :", ["Code et README", "Un secret", "Un fichier vide", "Une capture seule"], 0), Q("Une autre personne doit pouvoir :", ["Lancer l'outil avec le README", "Deviner les commandes", "Modifier sans consigne", "Ignorer les tests"], 0), Q("Le badge demande :", ["Outil console testé et publié", "Un script non lancé", "Un README absent", "Un travail d'un tiers"], 0)]
    )
  ]
};
