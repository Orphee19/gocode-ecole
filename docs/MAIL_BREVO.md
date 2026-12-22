# Paramétrer l'e-mail GocodE (envoi et réception)

La clé Brevo reste un secret Cloudflare. Elle ne se met jamais dans le site public.

Aujourd'hui l'école utilise `gocode21@gmail.com`. Cette adresse peut **envoyer** via Brevo une fois vérifiée. Sans nom de domaine, les réponses des étudiants arrivent dans Gmail, puis un script Google les recopie dans la boîte de l'espace école. Le sous-domaine de réception reste l'étape suivante, quand un domaine pourra être acheté.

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

## 2) Réception sans nom de domaine

Les réponses restent adressées à `gocode21@gmail.com`. Le script `tools/gmail-sync.gs` les recopie ensuite dans l'espace école.

1. Sur le Worker `gocode-api`, ajoute le secret `BREVO_INBOUND_SECRET` = une longue chaîne aléatoire.
2. Ouvre [script.google.com](https://script.google.com) avec le compte `gocode21@gmail.com`.
3. **Nouveau projet**, colle le contenu de `tools/gmail-sync.gs`, puis enregistre.
4. **Paramètres du projet** → **Propriétés du script** → ajoute `INBOUND_SECRET` avec la même chaîne que le secret Cloudflare.
5. Exécute `installGocodeInboxTrigger`, puis autorise Gmail et l'appel externe quand Google le demande.
6. Exécute une fois `syncGocodeInbox`.

Le script tourne ensuite toutes les 5 minutes. Il recopie les messages des élèves vers la boîte du site, et les réponses envoyées depuis Gmail vers Messages de l'espace cours. Un message déjà enregistré depuis le site n'est pas ajouté une deuxième fois.

## 3) Réception avec un nom de domaine, plus tard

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

## 4) Vérifier

1. Déploie le Worker et la migration `0004_mail.sql` (push sur `main`).
2. Envoie une inscription test.
3. L'étudiant doit recevoir le ticket PDF. L'école reçoit la copie sur `gocode21@gmail.com`.
4. Réponds à cet e-mail depuis l'adresse de l'étudiant. Sans domaine, le message doit apparaître dans la boîte mail de l'espace école après le passage du script Gmail.
