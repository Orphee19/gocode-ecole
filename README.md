# GocodE

École en ligne (bureautique, UX, web, Python) — site public + espace apprenant + évaluations.

## Architecture (cible Cloudflare)

Voir **[ARCHITECTURE.md](ARCHITECTURE.md)** et **[docs/CLOUDFLARE_SETUP.md](docs/CLOUDFLARE_SETUP.md)**.

- Frontend → Cloudflare Pages (GitHub reste le dépôt)
- API → Cloudflare Workers (`workers/`)
- Notes → Cloudflare D1 (`migrations/`)
- Fichiers → R2
- CI → `.github/workflows/deploy.yml` + `preview.yml`

GitHub Pages peut rester actif **jusqu’à** validation de Pages Cloudflare.

## En ligne (actuel)

GitHub Pages :

`https://orphee19.github.io/gocode-ecole/`

## Inscriptions

Dès que l’inscription est enregistrée, le **Worker** envoie via **Brevo** un e-mail à l’étudiant, avec copie à l’école (`gocode21@gmail.com`) et le ticket PDF en pièce jointe.

1. Compte [Brevo](https://app.brevo.com) → **SMTP & API** → créer une clé API  
2. **Senders** : vérifier `gocode21@gmail.com`  
3. Sur le Worker `gocode-api` : **Settings** → **Variables and Secrets** → `BREVO_API_KEY` en **Secret**  
4. Optionnel : le même nom en secret GitHub Actions, pour que le déploiement le recopie sur le Worker  

La clé ne se met **jamais** dans `js/config.js` ni dans le JavaScript public. Sans secret, l’inscription est quand même enregistrée et le code d’accès est affiché.

Réception : les réponses arrivent sur `gocode21@gmail.com`, puis le script Gmail les recopie dans l’espace école. Voir **[docs/MAIL_BREVO.md](docs/MAIL_BREVO.md)**.

Paiement : numéro WhatsApp communiqué après la demande (pas affiché en dur comme CTA principal).

## Espace apprenant

`cours/index.html`

- Code démo : `DEMO-GOCODE` (leçons gratuites seulement)
- Parcours : leçons → **labs Python live** (éditeur + résultat) → QCM (70 %) → validation module (80 %)
- Progression enregistrée dans la base école. Le navigateur garde seulement le jeton de session.

## Espace école (admin)

`admin.html`

- Connexion par e-mail école et mot de passe, vérifiés par le serveur.
- Le mot de passe admin n'est jamais écrit dans le site public.
- Chaque apprenant a un **code de déblocage personnel** (`MU-…`), valable pour **une formation** (pas tout le catalogue).

## Contact & soft launch

- Page Contact (`index.html#contact`) : e-mail + WhatsApp école pour **paiements FCFA et suivi des cours**.
- Pas de lien `wa.me` : le numéro s’affiche en clair (`tel:`) via `GOCODE.whatsappDisplay` / `whatsappTel` dans `js/config.js`.
- Première cohorte : ~10 places (`softLaunchSeats`).

Les fiches et la progression sont dans Cloudflare D1. Export admin JSON/CSV toujours disponible. Sauvegarde chiffrée : **[docs/SAUVEGARDE_D1.md](docs/SAUVEGARDE_D1.md)**.

## Sécurité

Protections en place :

- paramètres d'URL filtrés (liste blanche des modules / labs / leçons)
- rejet des caractères d'injection dans les query strings
- nettoyage des champs formulaire / fiches admin
- mot de passe admin vérifié côté serveur, stocké en empreinte PBKDF2
- corrigés de QCM absents du JavaScript public
- codes d'accès tirés au hasard
- limite de tentatives sur la connexion admin, les codes d'accès et les inscriptions
- exécution Python des labs **isolée dans le navigateur** (Pyodide), pas sur un serveur

## Labs code

8 exercices progressifs (print → variables → if → boucles → fonctions → listes → dict → mini-projet).
