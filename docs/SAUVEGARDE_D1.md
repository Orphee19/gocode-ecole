# Sauvegarde de la base école

La base Cloudflare D1 `gocode-db` garde 7 jours d’historique (offre gratuite). En plus, un export chiffré part chaque nuit hors de Cloudflare.

## Ce qui tourne tout seul

Le workflow GitHub **Sauvegarde D1** exporte la base, chiffre le fichier, puis le garde 30 jours dans les artefacts de l’action.

Le dépôt est public : le fichier en clair n’est jamais publié. Seul le fichier chiffré est conservé.

Secret GitHub requis : `BACKUP_KEY`. Sans lui, la sauvegarde s’arrête et ne dépose rien.

## Restaurer une copie, sans toucher la production

1. Télécharger l’artefact `gocode-db-backup` depuis l’action GitHub.
2. Déchiffrer, avec la clé `BACKUP_KEY` :

```bash
openssl enc -d -aes-256-cbc -pbkdf2 -in gocode-db.sql.enc -out gocode-db.sql -pass env:BACKUP_KEY
```

3. Vérifier le fichier sur une base locale :

```bash
npx wrangler d1 execute gocode-db --local --file=gocode-db.sql
npx wrangler d1 execute gocode-db --local --command="SELECT COUNT(*) AS n FROM inscriptions"
```

## Revenir en arrière sur la production

Uniquement en cas d’incident, et seulement sur décision de l’école. Cette commande écrase la base en ligne :

```bash
npx wrangler d1 time-travel restore gocode-db --timestamp=2026-12-16T00:00:00Z
```

Choisir une date dans les 7 derniers jours. Au-delà, utiliser l’export chiffré, jamais directement sur la production sans copie préalable.
