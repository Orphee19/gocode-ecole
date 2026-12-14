window.LMS_DATA = {
  demoCode: "DEMO-GOCODE",
  passQuiz: 70,
  passValidation: 80,
  niveaux: {
    n1: {
      id: "n1",
      title: "Niveau 1 — Les fondations du développeur",
      duration: "7 mois",
      modules: [
        {
          id: "m1",
          title: "Algorithmique et logique",
          month: "Mois 1",
          summary: "Penser un problème, découper une solution, écrire un premier programme clair.",
          lessons: [
            {
              id: "l1",
              title: "Qu'est-ce qu'un algorithme ?",
              minutes: 12,
              content: `
                <p>Un algorithme est une suite d'instructions précises pour résoudre un problème. Avant d'écrire du Python, on décrit la logique.</p>
                <ul>
                  <li>Entrée : ce que l'on reçoit</li>
                  <li>Traitement : les étapes</li>
                  <li>Sortie : le résultat attendu</li>
                </ul>
                <pre>Exemple — faire un thé
1. Faire bouillir l'eau
2. Mettre le sachet dans la tasse
3. Verser l'eau
4. Attendre 3 minutes
5. Retirer le sachet</pre>
                <p>En programmation, chaque étape doit être non ambiguë. L'ordinateur ne « comprend » pas l'intention : il exécute ce qui est écrit.</p>
              `
            },
            {
              id: "l2",
              title: "Variables et types de base",
              minutes: 15,
              content: `
                <p>Une variable stocke une valeur. En Python, on nomme clairement :</p>
                <pre>age = 18
nom = "Amina"
est_inscrit = True
moyenne = 14.5</pre>
                <p>Types utiles au départ :</p>
                <ul>
                  <li><code>int</code> : nombres entiers</li>
                  <li><code>float</code> : nombres à virgule</li>
                  <li><code>str</code> : texte</li>
                  <li><code>bool</code> : True / False</li>
                </ul>
                <p>Bonne pratique : un nom qui décrit le contenu (<code>prix_ht</code>, pas <code>x</code>).</p>
              `
            },
            {
              id: "l3",
              title: "Conditions : if / else",
              minutes: 14,
              content: `
                <p>Les conditions permettent de choisir un chemin selon une situation.</p>
                <pre>note = 12
if note >= 10:
    print("Validé")
else:
    print("À retravailler")</pre>
                <p>On peut enchaîner avec <code>elif</code> pour plusieurs cas. L'indentation (4 espaces) définit le bloc exécuté.</p>
              `
            }
          ],
          quiz: {
            title: "QCM — Algorithmique (entraînement)",
            questions: [
              {
                q: "Un algorithme, c'est surtout :",
                choices: ["Une suite d'instructions pour résoudre un problème", "Un langage de programmation", "Un fichier Python", "Un serveur web"],
                answer: 0
              },
              {
                q: "Quel type Python convient pour True/False ?",
                choices: ["str", "bool", "float", "list"],
                answer: 1
              },
              {
                q: "Quel nom de variable est le plus clair ?",
                choices: ["x", "a1", "prix_total", "var"],
                answer: 2
              },
              {
                q: "Dans un if, le bloc indenté s'exécute :",
                choices: ["Toujours", "Seulement si la condition est vraie", "Seulement si la condition est fausse", "Une fois par semaine"],
                answer: 1
              }
            ]
          },
          validation: {
            title: "Validation du module 1",
            questions: [
              {
                q: "Les trois parties classiques d'un algorithme sont :",
                choices: ["HTML, CSS, JS", "Entrée, traitement, sortie", "Git, SQL, API", "Classe, objet, héritage"],
                answer: 1
              },
              {
                q: "age = 18 crée principalement :",
                choices: ["Une chaîne", "Un booléen", "Un entier", "Une liste"],
                answer: 2
              },
              {
                q: "Que fait else dans un if ?",
                choices: ["Il répète la boucle", "Il gère le cas où la condition est fausse", "Il importe un module", "Il affiche toujours True"],
                answer: 1
              },
              {
                q: "Pourquoi écrire un algorithme avant le code ?",
                choices: ["Pour clarifier la logique avant de coder", "Parce que Python l'exige", "Pour remplacer les tests", "Pour créer une base SQL"],
                answer: 0
              },
              {
                q: "Quelle affirmation est vraie ?",
                choices: ["Python ignore l'indentation", "L'indentation structure les blocs", "if n'existe pas en Python", "bool ne sert jamais"],
                answer: 1
              }
            ]
          }
        },
        {
          id: "m2",
          title: "Boucles et fonctions",
          month: "Mois 1-2",
          summary: "Répéter sans copier-coller, et découper le code en fonctions réutilisables.",
          lessons: [
            {
              id: "l1",
              title: "Boucles for et while",
              minutes: 14,
              content: `
                <p>Une boucle répète un bloc.</p>
                <pre>for i in range(3):
    print(i)

n = 0
while n < 3:
    print(n)
    n = n + 1</pre>
                <p><code>for</code> convient quand on connaît le parcours. <code>while</code> quand on répète tant qu'une condition reste vraie.</p>
              `
            },
            {
              id: "l2",
              title: "Écrire une fonction",
              minutes: 12,
              content: `
                <pre>def saluer(prenom):
    return "Bonjour " + prenom

message = saluer("Omar")
print(message)</pre>
                <p>Une fonction regroupe une responsabilité. Elle reçoit des paramètres et peut renvoyer un résultat avec <code>return</code>.</p>
              `
            }
          ],
          quiz: {
            title: "QCM — Boucles et fonctions",
            questions: [
              {
                q: "range(3) produit typiquement :",
                choices: ["1, 2, 3", "0, 1, 2", "3, 2, 1", "0, 3"],
                answer: 1
              },
              {
                q: "Une fonction sert surtout à :",
                choices: ["Stocker une image", "Regrouper une logique réutilisable", "Créer une base SQL", "Remplacer Git"],
                answer: 1
              },
              {
                q: "while s'exécute :",
                choices: ["Exactement 10 fois", "Tant que sa condition est vraie", "Une seule fois", "Jamais"],
                answer: 1
              }
            ]
          },
          validation: {
            title: "Validation du module 2",
            questions: [
              {
                q: "Que renvoie return dans une fonction ?",
                choices: ["Un résultat utilisable ensuite", "Toujours None", "Une erreur", "Un commit Git"],
                answer: 0
              },
              {
                q: "for i in range(2): print(i) affiche :",
                choices: ["1 puis 2", "0 puis 1", "2 puis 1", "rien"],
                answer: 1
              },
              {
                q: "Un risque classique avec while :",
                choices: ["La boucle infinie si la condition ne change pas", "L'absence d'indentation obligatoire", "L'interdiction de print", "L'obligation d'utiliser SQL"],
                answer: 0
              },
              {
                q: "def calcul(a, b): définit :",
                choices: ["Une variable globale", "Une fonction avec 2 paramètres", "Une classe", "Un fichier"],
                answer: 1
              }
            ]
          }
        },
        {
          id: "m3",
          title: "Listes et dictionnaires",
          month: "Mois 2",
          summary: "Organiser plusieurs valeurs : collections ordonnées et associations clé/valeur.",
          lessons: [
            {
              id: "l1",
              title: "Listes",
              minutes: 12,
              content: `
                <pre>notes = [12, 15, 9]
notes.append(14)
print(notes[0])</pre>
                <p>Une liste garde un ordre. L'index commence à 0.</p>
              `
            },
            {
              id: "l2",
              title: "Dictionnaires",
              minutes: 12,
              content: `
                <pre>etudiant = {"nom": "Mba", "niveau": 1}
print(etudiant["nom"])</pre>
                <p>Un dictionnaire associe des clés à des valeurs. Utile pour représenter un objet simple.</p>
              `
            }
          ],
          quiz: {
            title: "QCM — Listes et dictionnaires",
            questions: [
              {
                q: "Dans notes = [12, 15], notes[0] vaut :",
                choices: ["15", "12", "0", "2"],
                answer: 1
              },
              {
                q: "Un dictionnaire associe :",
                choices: ["Des fichiers à Git", "Des clés à des valeurs", "Des serveurs à Django", "Des images à SQL"],
                answer: 1
              },
              {
                q: "append sur une liste :",
                choices: ["Supprime le premier élément", "Ajoute un élément à la fin", "Trie automatiquement", "Convertit en bool"],
                answer: 1
              }
            ]
          },
          validation: {
            title: "Validation du module 3",
            questions: [
              {
                q: "Len([1, 2, 3]) vaut :",
                choices: ["2", "3", "1", "0"],
                answer: 1
              },
              {
                q: "etudiant['niveau'] lit :",
                choices: ["Une clé de dictionnaire", "Un index de liste obligatoire", "Un fichier CSV", "Une classe UML"],
                answer: 0
              },
              {
                q: "Quelle structure est ordonnée par index numérique ?",
                choices: ["dict uniquement", "list", "bool", "None"],
                answer: 1
              },
              {
                q: "Pourquoi utiliser un dict pour un apprenant ?",
                choices: ["Pour regrouper des infos nommées", "Parce que Python interdit les listes", "Pour remplacer les fonctions", "Pour éviter les variables"],
                answer: 0
              }
            ]
          }
        }
      ]
    }
  }
};
