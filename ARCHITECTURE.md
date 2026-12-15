# Architecture GocodE — Cloudflare

Ce document décrit l’architecture cible. **GitHub Pages peut rester en ligne** jusqu’à validation complète de Cloudflare Pages.

## 1. Pourquoi quitter le 100 % GitHub Pages

Aujourd’hui :

- notes / progression dans `localStorage` (appareil élève) ;
- bonnes réponses des QCM dans le JS public (`js/lms-data.js`, `js/lms-tracks.js`) ;
- admin et « sécurité » côté navigateur seulement ;
- pas de base centrale, pas de sauvegarde école fiable.

Objectif : **frontend statique rapide** + **API Workers** + **D1** + **R2**, avec GitHub comme seul dépôt.

## 2. Schéma cible

```text
                    ┌─────────────────────────┐
                    │     GitHub (main/PR)     │
                    └───────────┬─────────────┘
                                │
                    ┌───────────▼─────────────┐
                    │     GitHub Actions       │
                    │  test/build → deploy     │
                    └───┬─────────────────┬───┘
                        │                 │
            ┌───────────▼──────┐   ┌──────▼──────────┐
            │ Cloudflare Pages │   │ Workers + D1    │
            │  (HTML/CSS/JS)   │   │  migrations     │
            └───────────┬──────┘   └──────┬──────────┘
                        │                 │
              navigateur│                 │
                        │    /api/*        │
                        └────────►─────────┤
                                          │
                          ┌───────────────┼───────────────┐
                          │               │               │
                          ▼               ▼               ▼
                        Auth JWT        D1 SQL           R2
                     (token session)  (notes, users)  (PDF/devoirs)
```

Flux d’une évaluation :

1. L’élève charge le site (Pages) — **sans** les bonnes réponses.
2. Il s’authentifie → Worker renvoie un **JWT** (seul élément en `localStorage`).
3. Il récupère l’énoncé via `/api/evaluations/:id` (questions sans `bonne_reponse`).
4. Il soumet ses réponses → `/api/evaluations/:id/submit`.
5. Le Worker corrige avec les réponses en D1, enregistre `resultats`, renvoie la note.
6. Un PDF/devoir passe par R2 via **URL signée** générée par le Worker.

## 3. Rôles et droits (ACL)

| Rôle   | Voit | Peut |
|--------|------|------|
| élève  | ses résultats uniquement | passer une évaluation, upload devoir (sa classe) |
| prof   | élèves / résultats de **ses classes** | créer évaluations, questions, voir notes de ses classes |
| admin  | tout | CRUD users, classes, import migration, tout le reste |

Règle d’or : **aucune clé D1/R2/API secrète dans le frontend**. Tout passe par `/api`.

## 4. Stack retenue (offre gratuite au départ)

| Couche     | Service            | Rôle |
|------------|--------------------|------|
| Frontend   | Cloudflare Pages   | Site actuel (statique) |
| Backend    | Cloudflare Workers | `/api/*` |
| Base       | Cloudflare D1      | users, évaluations, notes |
| Fichiers   | Cloudflare R2      | PDF, images, devoirs |
| CI/CD      | GitHub Actions     | deploy + preview PR |
| Code       | GitHub             | dépôt unique |

**D1 plutôt que Supabase** pour démarrer (même écosystème, gratuit, SQL simple). Revoir Supabase si limites D1 ou besoin d’auth OAuth riche.

## 5. Ce qui reste localStorage

- **Uniquement** le token de session JWT (ex. clé `gocode.sessionToken`).
- Plus de notes, plus de banque QCM complète, plus de fiches admin métier dans `localStorage`.

## 6. Migration des données actuelles

1. Depuis l’admin actuel : exporter JSON/CSV (`gocode.students.v1`, éventuellement progressions LMS).
2. Après création D1 : utiliser `POST /api/admin/import` (Worker) ou `wrangler d1 execute` avec un fichier SQL généré.
3. Ne couper GitHub Pages qu’après contrôle admin (notes / users OK).

Script d’aide prévu : `tools/export-notes-guide.md`.

## 7. Fichiers à supprimer / modifier / créer

### À créer (déjà amorcé dans ce chantier)

- `ARCHITECTURE.md` (ce fichier)
- `wrangler.toml`
- `migrations/0001_init.sql`
- `workers/` (API)
- `.github/workflows/deploy.yml`
- `.github/workflows/preview.yml`
- `tools/export-notes-guide.md`
- `docs/CLOUDFLARE_SETUP.md` (5 étapes cliquables)

### À modifier (phase LMS API — plus tard)

- `js/lms.js`, `js/lab-runner.js`, `cours/exercice.html` → appels `/api`, plus de correction locale.
- `js/lms-data.js` / `js/lms-tracks.js` → retirer les `answer` côté public (énoncés seulement ou chargés API).
- `js/admin.js` / `admin.html` → authentification JWT + API.
- `js/config.js` → `apiBaseUrl` (Pages) ; retirer secrets / hash admin long terme.
- `README.md` → pointer vers Cloudflare Pages.

### À ne pas supprimer tout de suite

- Tout le site marketing HTML/CSS (reste le frontend Pages).
- GitHub Pages settings : **désactiver seulement** après bascule DNS/Pages Cloudflare validée.

### À supprimer plus tard (après bascule complète)

- Dépendance opérationnelle à GitHub Pages (réglage repo → Pages → Disabled).
- Stockage métier `localStorage` LMS/admin (code mort après bascule).

## 8. Variables secrètes (GitHub Actions + Cloudflare)

À configurer comme **secrets** (jamais dans le JS public) :

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `JWT_SECRET` (Worker)
- évent. `BREVO_API_KEY` (envoi mails côté Worker)

## 9. Les 5 étapes à cliquer sur Cloudflare

Voir le détail cliquable : [`docs/CLOUDFLARE_SETUP.md`](docs/CLOUDFLARE_SETUP.md).

Résumé :

1. Compte Cloudflare + ajout du site Pages relié au repo GitHub.
2. Créer la base D1 `gocode-db` et lier au projet Worker.
3. Créer le bucket R2 `gocode-uploads`.
4. Créer un token API Cloudflare (Pages + Workers + D1 + R2).
5. Ajouter les secrets dans GitHub → Settings → Secrets and variables → Actions.

## 10. Ordre de mise en prod recommandé

1. Déployer le **même site statique** sur Pages (double hébergement temporaire).
2. Déployer Worker `/api/health` + migrations D1.
3. Auth + import données.
4. Brancher QCM sur l’API (feature flag).
5. R2 pour devoirs.
6. Couper GitHub Pages.
