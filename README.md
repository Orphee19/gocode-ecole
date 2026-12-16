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

Réception : les réponses arrivent sur `gocode21@gmail.com`. Pour les lire et y répondre dans l’espace école, suivre **[docs/MAIL_BREVO.md](docs/MAIL_BREVO.md)**.

Paiement : numéro WhatsApp communiqué après la demande (pas affiché en dur comme CTA principal).

## Espace apprenant

`cours/index.html`

- Code démo : `DEMO-GOCODE`
- Parcours : leçons → **labs Python live** (éditeur + résultat) → QCM (70 %) → validation module (80 %)
- Progression stockée dans le navigateur de l'apprenant

## Espace école (admin)

`admin.html`

- Mot de passe actuel : `GocodE-Admin-2026!`
- Seul le **hash SHA-256** est dans `js/config.js` (pas le mot de passe en clair)
- Pour changer le mot de passe : calculez le SHA-256 du nouveau mot de passe et remplacez `adminPasswordHash`

Les fiches apprenants sont locales au navigateur : exportez souvent en JSON/CSV.

## Sécurité (GitHub Pages)

Ce site est **statique** : pas de base SQL serveur, donc pas d'injection SQL classique.

Protections en place :

- paramètres d'URL filtrés (liste blanche des modules / labs / leçons)
- rejet des caractères d'injection dans les query strings
- nettoyage des champs formulaire / fiches admin
- mot de passe admin stocké en hash
- exécution Python des labs **isolée dans le navigateur** (Pyodide), pas sur un serveur

Limite importante : sur un site 100 % GitHub Pages, un attaquant motivé peut encore inspecter le JavaScript. Pour une sécurité bancaire / comptes multi-appareils, il faudra plus tard un backend (auth serveur). Pour le lancement, exportez vos données et changez le mot de passe admin dès la mise en ligne.

## Labs code

8 exercices progressifs (print → variables → if → boucles → fonctions → listes → dict → mini-projet).
