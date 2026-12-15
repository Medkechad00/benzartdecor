# Déploiement Vercel · benzartdecor.com

Projet Vercel existant : `benzartdecor` (relié à GitHub, branche `main` = production).

## Pourquoi les déploiements échouaient

1. `vercel.json` planifiait le worker chaque minute. Le plan Hobby refuse tout Cron Job plus fréquent qu'une fois par jour, et Vercel rejette le déploiement avant même le build. Le cron Vercel est désormais quotidien et le workflow GitHub `.github/workflows/maintenance.yml` appelle `/api/maintenance/` toutes les 5 minutes. Sur Vercel Pro, on pourra remettre `*/1` dans `vercel.json` et désactiver le workflow.
2. Le build lit le catalogue Supabase pendant `next build` : `SUPABASE_URL` et `SUPABASE_ANON_KEY` doivent être présentes pour **Production et Preview**.

## Variables d'environnement (Vercel → Settings → Environment Variables)

| Variable | Valeur | Requise au build |
| --- | --- | --- |
| `SUPABASE_URL` | URL du projet Supabase de production | oui |
| `SUPABASE_ANON_KEY` | clé anon du même projet | oui |
| `SUPABASE_SERVICE_ROLE_KEY` | clé service_role (serveur uniquement) | non |
| `SITE_URL` | `https://benzartdecor.com` | non |
| `SITE_LIVE` | `false` pendant la recette, `true` à l'ouverture (indexation) | non |
| `SELECTION_SECRET`, `CRON_SECRET` | deux chaînes aléatoires distinctes (`openssl rand -hex 32`) | non |
| `INTAKE_JWT`, `WORKER_JWT` | jetons des rôles `benzart_intake` / `benzart_worker` (`scripts/service-tokens.mjs`) | non |
| `RESEND_API_KEY`, `ALERT_FROM`, `ALERT_TO` | e-mails d'alerte via Resend | non |
| `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_VERCEL_ANALYTICS`, `NEXT_PUBLIC_LICENSED_FONTS`, `PURGE_PROSPECTS` | optionnels | — |

Secrets GitHub (Settings → Secrets → Actions) pour le workflow : `SITE_URL`, `CRON_SECRET`.

## Domaine

Dans Vercel → Settings → Domains, ajouter `benzartdecor.com` et `www.benzartdecor.com` (redirection de `www` vers l'apex). Vercel affiche alors les valeurs exactes recommandées pour ce projet ; les valeurs génériques ci-dessous restent acceptées. Chez le registrar :

| Type | Nom | Valeur |
| --- | --- | --- |
| A | `@` | `76.76.21.21` |
| CNAME | `www` | `cname.vercel-dns.com` |

Supprimer les anciens enregistrements A/AAAA/CNAME de `@` et `www` (parking, Netlify). Ne pas toucher aux enregistrements MX/TXT de la messagerie. Vercel émet le certificat HTTPS automatiquement après propagation. Mettre ensuite à jour l'URL du site et les redirections autorisées dans Supabase Auth.
