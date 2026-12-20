# 5 étapes à cliquer sur Cloudflare (finaliser)

Suivre dans l’ordre. Compte gratuit suffit pour démarrer.

## 1) Cloudflare Pages ← repo GitHub

1. Va sur [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages**.
2. **Create** → **Pages** → **Connect to Git**.
3. Autorise l’accès au repo `Orphee19/gocode-ecole` (ou ton org).
4. Réglages build :
   - Framework preset : **None**
   - Build command : *(vide)* ou `echo "static site"`
   - Build output directory : `/` (racine du repo)
5. **Save and Deploy**. Note l’URL `*.pages.dev`.

Cloudflare Pages est la vitrine publique. GitHub Pages doit rester désactivé.

## 2) Créer la base D1

1. Menu **Workers & Pages** → **D1**.
2. **Create database** → nom : `gocode-db`.
3. Copie le **database_id**.
4. Colle-le dans `wrangler.toml` à la place de `REMPLACER_APRES_CREATION_D1`.
5. En local (après `npm i -g wrangler` + `wrangler login`) :

```bash
wrangler d1 migrations apply gocode-db --remote
```

## 3) Créer le bucket R2

1. Menu **R2 Object Storage**.
2. Accepte l’offre gratuite si demandé.
3. **Create bucket** → nom : `gocode-uploads`.
4. Laisse le binding `UPLOADS` comme dans `wrangler.toml`.

## 4) Token API pour GitHub Actions

1. Profil Cloudflare (icone) → **My Profile** → **API Tokens**.
2. **Create Token** → modèle **Edit Cloudflare Workers** (ou custom).
3. Permissions minimales :
   - Account : Workers Scripts Edit, Workers KV (si besoin), D1 Edit, Pages Edit, Account Settings Read
   - Zone (si domaine) : DNS Edit optionnel
4. Copie le token **une seule fois**.

## 5) Secrets GitHub

1. Repo GitHub → **Settings** → **Secrets and variables** → **Actions**.
2. Ajoute :
   - `CLOUDFLARE_API_TOKEN` = token étape 4
   - `CLOUDFLARE_ACCOUNT_ID` = ID compte (Workers & Pages → overview, sidebar droite)
   - `JWT_SECRET` = longue chaîne aléatoire (ex. 32+ caractères) — **obligatoire**
   - `BREVO_API_KEY` = clé API Brevo (optionnelle au départ ; sans elle l’inscription est enregistrée mais l’e-mail ne part pas)
   - `BACKUP_KEY` = clé de chiffrement des sauvegardes D1
   - Plus de `MONTHLY_UNLOCK_CODE` partagé : chaque élève a un code `MU-…` en base (visible admin / WhatsApp)
3. Sur le Worker `gocode-api` : **Settings** → **Variables and Secrets** → ajoute `BREVO_API_KEY` en **Secret** (jamais dans le JavaScript du site).
4. Dans Brevo, vérifie l’expéditeur `gocode21@gmail.com` (ou le domaine mail de l’école).
5. Pousse sur `main` : le workflow `.github/workflows/deploy.yml` doit tourner. Si le secret GitHub `BREVO_API_KEY` est présent, le déploiement le recopie aussi sur le Worker.

### Vérification rapide

- Site Pages : `https://<projet>.pages.dev`
- API : `https://gocode-api.<compte>.workers.dev/api/health` → `ok`, `auth.jwtReady`, `mail.sendReady`
- Smoke : `node tools/smoke-prod.mjs`

### Couper GitHub Pages (seulement à la fin)

Repo → **Settings** → **Pages** → **None** / Disable, une fois le domaine ou l’URL Pages Cloudflare validée par toi.
