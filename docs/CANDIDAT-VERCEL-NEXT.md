# Candidat Vercel · Next.js natif

## Base et portée

Base retenue : `776f7763af6f79af2e4c007fa48c83040a964bd7`, dernier commit local de la lignée `59ff8d6171e70474b8ba891e11ffc63540464767` (puis `3d63675`, `97e4827`, `776f776`). Branche : `codex/vercel-next-natif-parcours`, dans un worktree séparé. Le commit éditorial `68fc935` est l'ancêtre de cette lignée, pas son sommet. Les modifications non commitées du dépôt initial restent dans leur checkout.

`npm run build` appelle `next build` et `npm start` appelle `next start`. Vercel doit détecter Next.js à la racine et utiliser ces commandes, sans adaptateur Workers ou OpenNext. Les scripts Cloudflare ne sont plus des commandes du projet ; OpenNext, Wrangler et le convertisseur de polices Workers quittent les dépendances. Les fichiers Champagne & Limousines autorisés doivent être présents dans `public/fonts/` **avant** le build et `NEXT_PUBLIC_LICENSED_FONTS=true` n'est activé que si les droits commerciaux et les deux fichiers sont vérifiés. Sinon, le repli local Fahkwang demeure. Les originaux sous licence ne sont pas commités.

Le routage public commun de la branche Workers reste un catch-all **Next.js** ; ses pages et métadonnées historiques continuent d'être réutilisées. Les pages publiques, le sitemap et les lectures de catalogue utilisent la revalidation Next.js existante (60 s et invalidation à la publication). Le snapshot de build propre à Workers n'est plus lu : les données publiques proviennent de Supabase sous RLS et du cache Next.js. Le mode WhatsApp autonome de recette Workers est désactivé ; l'estimation intégrée et la création de demande sont le parcours actif, avec WhatsApp en contact complémentaire. L'API de devis, les mutations et le dashboard utilisent une réponse privée `no-store` ; le dashboard est dynamique. La route `/api/admin/media/` contrôle la session atelier et renvoie `private, no-store`. La route `/photos-clients/` ne rend que les photos de témoignages explicitement publiés et renvoie `private, no-store`. `/media/` vérifie la publication courante avant de lire les octets et renvoie `private, no-store`. Un optimiseur ou navigateur ayant déjà reçu une image publique peut encore en garder une copie. Les vues privées utilisent `next/image` avec `unoptimized` pour éviter le cache de l'optimiseur. Les images publiques utilisent l'optimiseur Next.js natif.

La Preview prend son origine canonique depuis `VERCEL_URL` ; les formulaires comparent l'en-tête `Origin` à l'URL effectivement appelée, ce qui couvre aussi les alias Preview protégés. `SITE_URL` reste l'origine de Production. Les autres valeurs utilisées au build (notamment l'origine du CSP et les options `NEXT_PUBLIC_*`) doivent correspondre à l'environnement du build : modifier une variable implique un nouveau build.

## Variables et réglages

| Variable | Preview | Production | Portée et rôle |
| --- | --- | --- | --- |
| `SITE_URL` | URL HTTPS de recette ou laisser `VERCEL_URL` fournir l'origine ; ne jamais mettre l'URL Live | Origine HTTPS canonique du site | Serveur, liens SEO et cookies ; fournie au build et au runtime |
| `SITE_LIVE` | `false` | `true` seulement après autorisation de publication | Serveur, indexation et garde du catalogue fictif |
| `BENZART_PREPROD_FIXTURES` | `true` uniquement si la recette exige les modèles `recette-*` | `false` | Serveur, publication des fixtures limitée à Preview protégée |
| `SUPABASE_URL` | Projet de recette isolé | Projet Live distinct | Serveur, API/Auth/Storage et origine CSP au build |
| `SUPABASE_ANON_KEY` | Clé du projet de recette | Clé du projet Live | Serveur dans cette application, rôle anonyme soumis à RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret de recette | Secret Live | Secret serveur, opérations privilégiées après contrôle applicatif |
| `INTAKE_JWT` | Jeton recette | Jeton Live | Secret serveur, rôle SQL limité aux demandes et quotas |
| `WORKER_JWT` | Jeton recette | Jeton Live | Secret serveur, file et nettoyage |
| `SELECTION_SECRET` | Secret distinct | Secret distinct | Secret serveur, signature des sélections et instantanés |
| `CRON_SECRET` | Secret distinct | Secret distinct | Secret serveur, accès à `/api/maintenance/` ; Cron Vercel en Production seulement |
| `ALERT_TO` | Adresse de recette | Adresse atelier confirmée | Serveur, destinataire des alertes |
| `MAILPIT_URL` | Vide sur Vercel ; Mailpit local uniquement | Vide | Serveur, capture locale des e-mails |
| `RESEND_API_KEY`, `ALERT_FROM` | Désactivés ou destinataire de recette après autorisation explicite | Valeurs du domaine expéditeur vérifié | Secrets/valeurs serveur, alertes transactionnelles |
| `PURGE_PROSPECTS` | `false` | `false` jusqu'à validation des durées | Serveur, nettoyage différé |
| `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_VERCEL_ANALYTICS` | Vides / `false` | Selon validation de la mesure | Valeurs publiques injectées au build |
| `NEXT_PUBLIC_LICENSED_FONTS` | `false` sauf fichiers et droits vérifiés | `true` seulement avec fichiers autorisés | Valeur publique injectée au build |

Ne placer aucun secret dans `NEXT_PUBLIC_*`, dans Git ou dans les traces de test. Les jetons techniques doivent être signés avec la clé acceptée par **le projet Supabase correspondant**, sans stocker la clé de signature Supabase dans Vercel. `VERCEL_ENV` et `VERCEL_URL` sont fournis par Vercel ; ne pas les remplacer manuellement.

Réglages futurs du projet Vercel : framework Next.js, racine du dépôt, Node.js compatible avec `>=22.12`, commandes natives et protection **Vercel Authentication / Standard Protection** avant toute Preview. Choisir la région des Functions dans les réglages du projet après avoir constaté la région Supabase de recette puis celle de Production ; ne pas figer `regions` dans `vercel.json` sans cette information. La valeur par défaut Vercel est `iad1`, qui n'est pas présumée adaptée. Prévoir le domaine de retour Auth de chaque Preview réellement testée dans la configuration de recette Supabase, avec `/dashboard/activation/` pour invitation et récupération. Vérifier les cookies `Secure`, `HttpOnly`, `SameSite=Strict` sur l'URL HTTPS protégée. La protection de déploiement couvre les accès HTML, API et médias de recette ; `SITE_LIVE=false` ajoute `X-Robots-Tag: noindex, nofollow` et `robots.txt` bloque l'indexation. Vérifier ces deux couches sur la Preview.

`vercel.json` conserve le Cron de Production à une minute. Avant activation, confirmer le temps maximal d'une invocation et les quotas du plan. Aucune Preview ne doit envoyer de message réel ; la file de recette reste confinée à Supabase de recette. Vérifier que les modèles de démonstration et les prix `demo` sont rejetés hors revue locale, et que les offres réelles exigent la validation métier avant Production.

## Migrations, retour arrière et future Preview

Les migrations SQL existantes dans `supabase/migrations/` sont indispensables aux rôles, RLS, Storage, versions de devis et quotas. Les appliquer **uniquement** au projet Supabase de recette pour la Preview, puis rejouer les tests d'accès. Cette adaptation n'ajoute pas de migration. Ne rien appliquer au Live à cette étape.

Pour revenir en arrière : redéployer le commit applicatif précédent, à condition qu'il reste compatible avec le schéma ; préserver les demandes et les versions de devis créées entre temps. Les migrations doivent rester additives. Si une restauration de données est nécessaire, la répéter d'abord dans un projet isolé selon `docs/EXPLOITATION.md`, avec export PostgreSQL, Auth, métadonnées Storage et octets des buckets.

Checklist de la phase Preview, **après** le présent candidat local :

1. Confirmer la région Supabase de recette et régler la région Functions voisine. Créer/configurer le projet Vercel seulement sur instruction distincte.
2. Activer Vercel Authentication avec Standard Protection, puis vérifier l'accès anonyme refusé en navigation privée.
3. Fournir toutes les variables Preview ci-dessus pour le projet Supabase de recette ; laisser analytics, e-mail réel, purge et `SITE_LIVE` désactivés. Reconstruire après tout changement de valeur injectée au build.
4. Autoriser dans Supabase Auth de recette l'URL exacte de la Preview et ses retours `/dashboard/activation/` ; vérifier la connexion et les cookies sur l'alias réellement utilisé.
5. Déployer la branche seulement après autorisation. Vérifier noindex, robots, canonicals, hreflang, sitemap, 404, images, polices, RTL, liens et les scénarios FR/EN/AR.
6. Tester estimation, demande, authentification TOTP, devis PDF arabe, archivage, révocation et refus des médias privés ; inspecter `Cache-Control` et le cache CDN sur toutes les routes sensibles.
7. Observer le Cron uniquement dans un environnement de recette de type Production isolé, sans envoi réel, avant de l'autoriser sur le Live. Confirmer durée, journaux et reprise après échec.
8. Faire valider par Mohamed et Mehdi le catalogue, les prix, photos, coordonnées, hero, parcours, témoignages et guides, section par section, puis décider séparément du lancement commercial.

Références Vercel : [régions des fonctions](https://vercel.com/docs/functions/configuring-functions/region), [protection des déploiements](https://vercel.com/docs/deployment-protection), [Cron Jobs](https://vercel.com/docs/cron-jobs).

## Recette locale du candidat

Machine de recette : Windows, Node 24.18, Next.js 16.4.6. `.env.local` et les deux polices ont été copiés localement depuis le checkout initial ; ils sont ignorés par Git et ne sont pas publiés. Aucun envoi réel. Les essais historiques dans `docs/RECETTE.md` ne remplacent pas cette recette.

| Scénario ou contrôle | Résultat sur cette branche | Statut |
| --- | --- | --- |
| Historique depuis `59ff8d6` | Trois commits descendants contrôlés : `3d63675`, `97e4827`, `776f776` ; base retenue `776f776` | Validé localement |
| Dépendances et build natif | `npm ci --dry-run --ignore-scripts --offline` réussit après régénération du lock ; OpenNext et Wrangler absents du lock. `next build` compile et termine TypeScript, puis échoue à la collecte des pages sur `ECONNREFUSED 127.0.0.1:55421` | Compilation validée localement ; build complet bloqué |
| TypeScript | `npm run typecheck` réussit après suppression de la configuration OpenNext | Validé localement |
| Tests applicatifs sans base | 10/10 ciblés réussis : garde des fixtures Preview, quotas Vercel, médias retirés, chiffres FR/EN/AR et RTL du devis, mutation de devis, lien WhatsApp et destination explicite | Validé localement |
| Suite Node complète | `npm test` : 24 réussites, 7 échecs au chargement des tests dépendant de `.local/access.json`, qui est créé par `local:setup` | Bloqué par Supabase local |
| Supabase de test et migrations | `npm run local:start` et `npm run local:setup` échouent : moteur Docker Desktop Linux absent (`DockerLifecycleInspectError`) | Bloqué localement |
| Build complet et démarrage `next start` | Le build n'atteint pas la génération finale des pages ; aucun serveur de production de ce candidat n'a pu démarrer | Non validé localement |
| Catalogue, estimation, demande FR/EN/AR, RTL, connexion/TOTP, suivi, devis/PDF arabe, révocation et refus médias | Tests navigateur et accès RLS non joués sur ce candidat faute de Supabase de test | Non validé localement |
| Navigation, images, polices, 404, sitemap, canonicals, hreflang et cache CDN | Routage, CSS, polices et métadonnées contrôlés dans le code et pendant la compilation ; aucune réponse HTTP du candidat complet n'a pu être inspectée | Non validé localement |
| Vercel Preview | Protection, cookies HTTPS, URL de retour Auth, fonctions, région, cache CDN et Cron n'ont pas été testés sur Vercel | Reste à valider sur Vercel Preview |

**Verdict : blocage avant Preview.** Démarrer un moteur Docker Linux, relancer `npm run local:start` puis `npm run local:setup`, et exécuter `npm run typecheck`, `npm test`, `npm run build`, `npm start` et `npm run test:e2e` sur ce même checkout. Vérifier ensuite les réponses HTML et les scénarios privés indiqués ci-dessus ; documenter les sorties et captures avant toute demande de déploiement Preview. Le présent commit n'autorise ni push ni accès Supabase Live.
