# Paramétrer l'e-mail GocodE (envoi et réception)

La clé Brevo reste un secret Cloudflare. Elle ne se met jamais dans le site public.

Aujourd'hui l'école utilise `gocode21@gmail.com`. Cet adresse peut **envoyer** via Brevo une fois vérifiée. Elle ne peut pas **recevoir dans l'espace école** : Gmail n'est pas un domaine que Brevo peut lire. Les réponses des étudiants arrivent donc dans Gmail, jusqu'à ce qu'un sous-domaine de réception soit branché.

## 1) Envoi

1. Ouvre [app.brevo.com](https://app.brevo.com).
2. Menu **SMTP & API** → **API Keys** → **Generate a new API key**. Copie la clé une seule fois.
3. Menu **Senders, Domains & IPs** → **Senders** → ajoute `gocode21@gmail.com` et valide le mail de confirmation.
4. Cloudflare → Worker `gocode-api` → **Settings** → **Variables and Secrets** → **Add** :
   - Nom : `BREVO_API_KEY`
   - Type : **Secret**
   - Valeur : la clé Brevo
5. Optionnel : GitHub → repo `Orphee19/gocode-ecole` → **Settings** → **Secrets and variables** → **Actions** → `BREVO_API_KEY`.

Sans cette clé, l'inscription est enregistrée mais aucun e-mail ne part.

## 2) Réception dans l'espace école

Il faut un nom de domaine à toi, par exemple `gocode.ga`, géré dans Cloudflare DNS.

1. Dans Brevo, vérifie le domaine.
2. Crée le sous-domaine `reply.tondomaine` (il doit être différent du domaine d'envoi).
3. Ajoute ces deux enregistrements DNS :

| Nom | Type | Priorité | Valeur |
| --- | --- | --- | --- |
| `reply` | MX | 10 | `inbound1.sendinblue.com` |
| `reply` | MX | 20 | `inbound2.sendinblue.com` |

4. Sur le Worker `gocode-api`, ajoute la variable non secrète `MAIL_REPLY_DOMAIN` = `reply.tondomaine`.
5. Ajoute le secret `BREVO_INBOUND_SECRET` = une longue chaîne aléatoire.
6. Dans Brevo, crée le webhook de réception :
   - URL : `https://gocode-api.orpheengouessi0810.workers.dev/api/mail/inbound?secret=LA_CHAINE`
   - Domaine : `reply.tondomaine`
   - Événement : `inboundEmailProcessed`

Les réponses arriveront alors dans **Espace école → Boîte mail**, et tu pourras répondre depuis cette page.

## 3) Vérifier

1. Déploie le Worker et la migration `0004_mail.sql` (push sur `main`).
2. Envoie une inscription test.
3. L'étudiant doit recevoir le ticket PDF. L'école reçoit la copie sur `gocode21@gmail.com`.
4. Quand le sous-domaine est actif, réponds à cet e-mail : le message doit apparaître dans la boîte mail de l'espace école.
