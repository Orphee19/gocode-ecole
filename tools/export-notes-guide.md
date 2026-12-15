# Exporter les données actuelles (localStorage) avant D1

Les notes et fiches sont aujourd’hui dans le navigateur. Avant de couper l’ancien mode :

## Admin (`admin.html`)

1. Connecte-toi.
2. Utilise **Exporter JSON** / CSV.
3. Conserve le fichier `gocode-apprenants.json`.

## LMS (notes QCM navigateur)

1. Ouvre les DevTools (F12) → Application → Local Storage.
2. Copie la clé `gocode.lms.v1`.
3. Sauvegarde le JSON dans un fichier.

## Import vers D1

Une fois le Worker déployé et l’admin authentifié :

```http
POST /api/admin/import
Authorization: Bearer <JWT_ADMIN>
Content-Type: application/json

{
  "eleves": [
    { "nom": "Mba Jean", "email": "jean@example.com", "classe": "N1-A", "password_hash": "..." }
  ]
}
```

Ou via SQL généré + `wrangler d1 execute gocode-db --remote --file=./import.sql`.
