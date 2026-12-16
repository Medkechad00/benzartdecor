# Migration Netlify → Cloudflare Workers

Dernier état effectif : [recette hébergée et blocage Workers Free](RECETTE-CLOUDFLARE-HEBERGEE.md). Les relevés historiques ci-dessous ne remplacent pas ces mesures réelles.

## Autorisation des médias et rollback SQL

La recette hébergée a reproduit un téléchargement Storage encore autorisé après retrait du modèle : la base indiquait `retire`, mais le CDN Storage répondait HIT/200 avec un ancien résultat, malgré `max-age=0`. Le proxy public vérifie désormais la publication courante, sans cache de requête, **avant** toute lecture Storage ou cache de recadrage. Les réponses brutes, mobiles et optimisées restent `private, no-store`. Le proxy atelier vérifie la session active et TOTP avant sa lecture serveur. Aucune clé serveur ni URL signée privée n'est renvoyée au navigateur.

La migration `202612140001_server_media_reads` ajoute une policy restrictive de lecture Storage pour `anon` et `authenticated`. Ces rôles lisent les médias via les routes applicatives ; même un administrateur actif ne télécharge plus directement avec son JWT. Les uploads signés et le rôle limité de maintenance conservent leurs règles. Les vérifications de publication reposent toujours sur les projections publiques/RLS ; la service role sert uniquement les octets après autorisation. Les tests couvrent aussi le retrait après un premier affichage via `/_next/image/`.

**Ne pas appliquer cette migration au Live pendant la recette.** Le runtime Netlify historique utilise encore des lectures Storage avec JWT client. Avant toute future bascule autorisée : sauvegarde, inventaire des usages et des anciens caches Storage, répétition du déploiement compatible puis migration. Une réponse déjà mise en cache ou téléchargée ne peut pas être révoquée rétroactivement par une policy SQL ; les anciens objets/URLs nécessitent une vérification explicite d'expiration/invalidation. Le rollback vers le runtime historique exige de retirer cette seule policy (`drop policy media_reads_through_application on storage.objects;`) avant sa remise en service, ou de disposer d'un build Netlify compatible avec les nouveaux proxies. Faire répéter ce rollback en recette et vérifier les images avant réouverture. Aucun changement de policy du Live n'est autorisé par ce document.

## Commandes avec configuration privée

Le template `wrangler.jsonc` conserve ses placeholders. `scripts/prepare-cloudflare-config.mjs` génère `.local/cloudflare/wrangler-hosted.json`, ignoré par Git, à partir de paramètres publics vérifiés. Aucun secret n'est copié dans ce JSON. La génération refuse le Supabase Live, un domaine final, un cron actif ou une purge active. Le déploiement exige un worktree propre, un audit du SHA courant et le même SHA sur `codex/cloudflare-workers` distant.

Paramètres supplémentaires, publics et de portée build/déploiement : `CLOUDFLARE_ACCOUNT_ID`, `BENZART_WORKER_NAME`, `BENZART_WRANGLER_CONFIG=.local/cloudflare/wrangler-hosted.json`. `BENZART_BUILD_SHA` est généré depuis Git et devient une variable runtime publique de provenance. Le tableau des secrets build/runtime plus bas reste applicable. Les secrets runtime sont configurés séparément sur le Worker ; les variables de build ne les remplacent pas.

Commandes exactes Workers Builds, après connexion du dépôt et sélection de la seule branche de migration :

```sh
# Build command
npm ci && node scripts/prepare-cloudflare-config.mjs && npm run cf:build
# Deploy command
npm run cf:audit && npm run cf:deploy
```

Définir `NODE_VERSION=24.18.0`, les trois paramètres de déploiement ci-dessus et les variables build du tableau. Garder `SITE_LIVE=false`, `PURGE_PROSPECTS=false`, `BENZART_CRON_ENABLED=false`, le ref de recette épinglé et l'origine workers.dev. Avec les fontes sous licence activées, le build neuf requiert le secret build `BENZART_FONT_SOURCE_URLS` : URLs signées du bucket privé de recette, vérifiées par hash, sans copie des fontes source dans Git. Une URL expirée doit être renouvelée. Aucun build Git n'est activé sur Netlify/Vercel par ces commandes.

Pour le poste local, avec le fichier privé de recette déjà renseigné :

```powershell
node --env-file=.local/cloudflare/hosted.env scripts/prepare-cloudflare-config.mjs
node --env-file=.local/cloudflare/hosted.env scripts/cloudflare.mjs build
node --env-file=.local/cloudflare/hosted.env scripts/cloudflare.mjs dry-run
node --env-file=.local/cloudflare/hosted.env scripts/cloudflare.mjs deploy
```

Une preview locale utilise une autre configuration privée et ses `.dev.vars`, avec des URL localhost. Ne pas réutiliser les caches et pages générés d'un environnement pour l'autre. Les bilans de recette locaux et hébergés sont consignés dans le rapport lié ci-dessous.

Suite de la préparation : [recette de reprise et arrêt des déclencheurs](RECETTE-CLOUDFLARE-REPRISE.md). La nouvelle consigne autorise le push de la seule branche de migration après contrôle Git/assets et vérification de l'absence de déclencheurs **Netlify et Vercel**, indépendamment de l'avancement du Worker de recette. Les résultats ci-dessous restent le relevé historique du premier passage.

Relevé du 13 décembre 2026. **Préparation locale, migration non validée pour publication. Aucun push ni déploiement.** Supabase Auth, PostgreSQL et Storage restent les services de données. Aucun domaine, statut éditorial, contenu hébergé ou réglage du Live n'a été modifié.

## Branche et contrôle avant push

- Base exacte : `4cf63ca57ff10ab657e8f67eb36dcd68aae31a04`, candidat de `codex/guides-articles-lot-1`.
- Branche dédiée : `codex/cloudflare-workers`, worktree indépendant. Le dossier principal et ses modifications d'atelier sont préservés.
- Remote lu : `https://github.com/Medkechad00/benzartdecor.git`, dépôt public. GitHub confirme `main` comme branche par défaut ; `git ls-remote origin main` donne `6307c2faf81bf0d70f8a9ca08c68f81929a5f6d1` pendant cette préparation.
- Cela ne prouve pas la branche de production Netlify. La page de configuration du projet `benzartdecor` demande une connexion dans la session disponible. Aucun accès Netlify utilisable n'a été trouvé parmi les outils connectés. **Les déclencheurs Netlify ne sont donc pas vérifiés et bloquent le push.**
- `netlify.toml` conserve exactement son build existant : `node scripts/prepare-netlify-fonts.mjs && npm run build`. Aucun workflow GitHub n'est suivi à la base. Les réglages serveur et webhooks peuvent toutefois déclencher des builds indépendamment de ces fichiers.

Avant publication, relever dans Netlify la production branch, les branch deploys, les Deploy Previews, les hooks et l'auto-publication. Vérifier que `codex/cloudflare-workers` ne peut pas devenir le déploiement publié et qu'un éventuel build de branche n'utilise pas les secrets ou la base du Live. En cas de doute, exclure cette branche des builds Netlify avant le push, après revue du réglage concret. Ne pas promouvoir une preview. Ne pas créer de PR tant que ses déclencheurs ne sont pas connus.

Après réussite du build, des régressions et du contrôle de publication :

```powershell
git diff --check
npm run cf:audit
git push origin HEAD:refs/heads/codex/cloudflare-workers
git rev-parse HEAD
git ls-remote --heads origin refs/heads/codex/cloudflare-workers
git ls-remote --heads origin refs/heads/main
```

Comparer les SHA exactement, puis conserver le lien du commit GitHub. Ne pas pousser `--all`, les tags, `main` ou une autre branche. Aucun force-push automatique, y compris si un problème appartient à un historique déjà partagé.

## Compatibilité des dépendances

| Élément | Version verrouillée / résultat |
| --- | --- |
| Next.js | `16.4.6`, inchangée |
| React / React DOM | `19.3.1`, inchangées |
| sharp | `0.35.6`, inchangée ; incompatible dans le probe workerd ci-dessous |
| OpenNext Cloudflare | `1.21.0`, ajout exact ; peer Next `>=15.5.29 <16 || >=16.4.5` |
| Wrangler | `4.173.1`, ajout exact ; Node requis `>=22.19.0` |
| Node de cette préparation | `24.18.0` |
| Terser | override `5.51.3` : correction de GHSA-6jpm-p5cq-9q44 |

Le moteur historique du projet reste `>=22.12`, mais les commandes Workers nécessitent au moins Node `22.19`. Utiliser Node `24.18.0` dans Workers Builds pour reproduire cette préparation. Le lockfile reste obligatoire avec `npm ci`.

OpenNext conserve Next.js et le script `build` existants. Son build appelle `npm run build`, puis transforme le résultat. Le Worker personnalisé réutilise `.open-next/worker.js` ; `.open-next/assets` est le résultat statique du même build. Aucun second site statique, second Worker applicatif ou remplacement de Supabase n'est ajouté. Le self-binding désigne ce même Worker. Aucun R2/KV/Durable Object ni cache ISR partagé n'est provisionné à cette étape : la persistance et l'invalidation du cache public restent à mesurer avant adoption d'un backend de cache.

OpenNext avertit de sa compatibilité Windows partielle. Le build hébergé Linux reste une validation distincte. Il ne faut pas attribuer à l'adaptateur l'indisponibilité de Docker/Supabase locale.

## Résultats locaux et preuves

Les journaux sont privés et ignorés dans `.local/cloudflare/`. Aucun succès de compilation n'est présenté comme un build déployable complet.

| Contrôle | Résultat |
| --- | --- |
| `npm ci --no-audit --no-fund` initial | Échec ENOSPC. Nettoyage du cache npm avec `npm cache clean --force`, puis installation réussie. Aucun effacement de données ou preuves de recette. |
| `npm run cf:build`, tentative 1 | Rejet de configuration assets. Corrigé avec `html_handling: none` et `not_found_handling: none`, requis par OpenNext avec `run_worker_first`. |
| Tentative 2 | Compilation Next réussie en 50 s, phase TypeScript réussie en 26,2 s. Bloquée à la collecte des pages sur le catalogue local ; arrêt borné de cette seule arborescence de processus. **Build Next complet et transformation OpenNext non terminés.** |
| `npm run typecheck`, après génération des types Next | Réussi. Le premier essai avant génération de `next-env.d.ts` avait signalé les imports WebP ; le second ne les reproduit pas. |
| Tests réseau, frontière Workers, liens éditoriaux | 4/4 réussis, sans dépendance à la base. |
| `npm audit --json`, après override Terser | 0 vulnérabilité. L'installation initiale de l'adaptateur signalait quatre entrées modérées provenant de cette même dépendance. |
| Docker / Supabase local | Docker répond « unable to start » ; Auth sur le port 59021 expire avec une limite de 5 s. Aucun reset/seed ni nouvelle migration exécuté. |
| Suites complètes navigateur / Node avec données | Non rejouées. La base validée conserve ses preuves historiques **65/65 et 13/13 en une exécution**, dans `VALIDATION-CANDIDAT-PREVIEW.md` ; ce ne sont pas des résultats de cette branche. |
| Wrangler `whoami` | Non authentifié. Aucun compte temporaire créé. |
| Worker hébergé / URL workers.dev / build hébergé | Aucun : accès et recette distincte non provisionnés. |

### sharp et comparaison vinext

Probe privé : un Worker minimal importe le `sharp` verrouillé et tente un encodage WebP 1 × 1. `wrangler deploy --dry-run` réussit (53,43 KiB gzip), mais `wrangler dev --local` échoue au démarrage avec « Could not load the sharp module using the linuxnull-x64 runtime » et les modules natifs/WASM manquants. Cette taille ne mesure **pas** l'application Benzart. Preuves : `sharp-probe.log` et `sharp-runtime.log`.

L'implémentation d'OpenNext installée remplace les modules natifs `.node` par des modules qui lèvent une erreur au chargement. Le code actuel importe sharp au sommet de `lib/uploads.ts`, donc l'empaquetage réussi ne suffit pas. **Le pipeline images bloque la validation du runtime complet.**

vinext `1.4.8` a été évalué par ses peer dependencies et sa documentation : React `19.3.1` convient, mais son runtime Workers ne charge pas davantage les addons Node-API comme sharp. Son adoption apporterait Vite et une autre implémentation des API Next sans résoudre cet obstacle. Aucun changement d'adaptateur, installation de vinext ni réécriture de l'application n'est effectué. [Limitation documentée par vinext](https://github.com/cloudflare/vinext/blob/main/README.md).

### Solution Images à vérifier avant activation

La piste retenue pour expérimentation est le binding **Cloudflare Images**, avec des octets privés, sans rendre un upload accessible par URL publique et en conservant les objets dans Supabase Storage. Ce binding n'est pas activé dans Wrangler. Il faut isoler le processeur sharp existant pour Netlify et ajouter un processeur Workers ; changer seulement l'optimisation `next/image` ne remplace pas le réencodage sécurisé des uploads.

Avant acceptation : conserver ticket signé, contrôle de propriétaire/admin/TOTP, quotas PostgreSQL, 8 Mio et 25 mégapixels maximum, JPEG/PNG/WebP exclusivement, refus d'animation et de formats déguisés, décodage réel, réorientation, dimension maximale 1800 × 1800 sans agrandissement, WebP qualité 84, retrait de métadonnées et nettoyage temporaire après échec. Vérifier les images tronquées et les décodeurs simultanés. Le binding `.info()` doit être complété par les contrôles nécessaires au refus d'animation ; une simple conversion de la première frame ne satisfait pas le contrat. Ne pas remplacer un refus par une acceptation silencieuse.

Préparer des fixtures limites et comparer leurs résultats avec sharp ; vérifier ensuite le vrai binding sur recette, car un mock/local ne prouve ni le décodage hébergé ni ses limites. Aucune image privée dans Cache API, un optimizer public ou les logs. Contrôler le retrait d'un modèle/avis sur les URLs directes et toutes les variantes optimisées ; l'optimizer OpenNext ne reproduit pas tous les réglages de cache d'images de Next. [Binding Images](https://developers.cloudflare.com/images/optimization/binding/) · [Images avec OpenNext](https://opennext.js.org/cloudflare/howtos/image).

Coût à connaître **avant activation** : Images Free comporte 5 000 transformations uniques/mois ; sur le plan payant, premières 5 000 incluses puis 0,50 USD/1 000 transformations uniques/mois selon la grille consultée. Les appels `.info()` sont gratuits. Aucun abonnement ni dépassement payant autorisé ici. Fixer plan, plafond et alertes avec Mohamed, sans déplacer les médias vers Images Storage. [Tarifs Images](https://developers.cloudflare.com/images/pricing/).

### Limites du plan

Aucun plan de compte Cloudflare n'est confirmé. Relever dans le compte la mémoire (documentation consultée : 128 Mo), le CPU Free (10 ms/requête), le CPU Paid (30 s par défaut, plafond configurable jusqu'à 5 min), sous-requêtes, taille de bundle, startup et limites d'assets. La documentation Limits actuelle indique 64 MiB pour la taille du Worker, tandis qu'OpenNext présente encore d'anciens seuils : vérifier la limite applicable dans le compte et le résultat du vrai déploiement, sans supposer que le plan Free convient au SSR. Mesurer bundle brut/gzip, pic mémoire, CPU p95/p99 et startup sur le vrai candidat, avec marge. Aucun chiffre du probe n'est une mesure de capacité du site. [Limites Workers](https://developers.cloudflare.com/workers/platform/limits/).

## Commandes et Workers Builds

Configuration versionnée : `wrangler.jsonc`, **placeholders uniquement pour les identifiants et URL**. Remplacer le nom et le self-binding par le même nom de Worker de recette dans une configuration revue. Ne pas y ajouter de clé, domaine Live ou route de zone. La configuration de production sera préparée séparément après validation ; les garde-fous actuels refusent le projet Supabase Live et `SITE_LIVE=true`.

Commandes locales exactes, depuis ce worktree après rétablissement de Supabase :

```powershell
npm ci
npm run typecheck
npm run cf:build
npm run cf:dry-run
# .dev.vars privé : mêmes secrets locaux, SITE_URL correspondant au port 8787.
npm run cf:preview
npm run cf:audit
```

Le lanceur de preview utilise le port Wrangler par défaut 8787. Avant le build local Workers, aligner `SITE_URL=http://127.0.0.1:8787` dans l'environnement de build privé **et** `.dev.vars` ; la tentative de compilation rapportée utilisait 3068 et ne sert donc pas de build pour cette preview. Pour un autre port, appeler le CLI avec un port explicite après avoir aligné les origines. Ne pas réutiliser un build généré avec une autre origine pour les tests CSRF/canonical.

Dans Workers Builds, pour le seul Worker de recette :

| Réglage | Valeur exacte |
| --- | --- |
| Repository | `Medkechad00/benzartdecor` |
| Branche de recette | `codex/cloudflare-workers` exclusivement |
| Root directory | `/` |
| Install command | `npm ci` |
| Build command | `npm run cf:build` |
| Deploy command | `npm run cf:audit && npm run cf:deploy` |
| Node | `24.18.0` |
| Preview/branches supplémentaires | Désactivées jusqu'à revue de leurs variables et accès |

Le deploy script vérifie projet de recette distinct, désindexation, purge désactivée, absence des placeholders et correspondance HEAD / branche GitHub / audit. Workers Builds doit disposer de l'historique Git nécessaire à l'audit ; s'il utilise un clone superficiel, récupérer les objets/références manquants avant l'audit, sans pousser. Exécuter le build Linux sur le SHA GitHub vérifié et relever l'ID/version du déploiement. Le script ne valide pas à lui seul les déclencheurs Netlify ni le pipeline images.

### Variables par environnement et portée

Le tableau concerne local Workers et recette hébergée. **Aucune valeur réelle dans Git.** Pour le futur Live, produire un jeu indépendant après accord ; ne jamais copier les secrets de recette en production.

| Variable | Portée | Type / disposition |
| --- | --- | --- |
| `NODE_VERSION` | Build hébergé | Public, version ci-dessus |
| `SITE_URL`, `SITE_LIVE` | Build + runtime | Public ; origine exacte de recette, `false` pour indexation |
| `SUPABASE_URL` | Build + runtime | Public ; local en local, projet de recette vérifié en hébergé |
| `SUPABASE_ANON_KEY` | Build + runtime | Clé publique Supabase, soumise à RLS ; configuration privée ici, jamais privilégiée |
| `SUPABASE_SERVICE_ROLE_KEY` | Runtime ; Build seulement si génération de pages l'exige | Secret privilégié ; ne pas l'exposer aux branches non autorisées |
| `INTAKE_JWT`, `WORKER_JWT`, `SELECTION_SECRET`, `CRON_SECRET` | Runtime | Secrets serveur distincts par environnement ; aucune nécessité de valeurs réelles au build tant qu'aucune fonction privilégiée n'y est appelée |
| `BENZART_RUNTIME` | Runtime | Public, `cloudflare` ; ne pas l'activer sur Netlify |
| `BENZART_DEPLOY_ENV` | Runtime | Public, `local` ou `recette` ; informatif |
| `BENZART_RECETTE_SUPABASE_REF` | Build/deploy | Public, project ref de recette vérifié, jamais celui du Live |
| `PURGE_PROSPECTS` | Runtime + garde du build/deploy | Public, obligatoirement `false` |
| `BENZART_CRON_ENABLED` | Runtime | Public, `false` tant que recette/ordonnanceur unique non validés |
| `BENZART_PREPROD_FIXTURES` | Build + runtime si utilisé | Public, `false` par défaut ; opt-in possible sur cette recette Workers avec origine workers.dev et ref Supabase distinct épinglé. Refusé sur un domaine final, le Live ou Netlify. |
| `BENZART_COMPONENT_REVIEW` | Build + runtime | Public, désactivé hors revue locale |
| `BENZART_AUDIT_NO_CACHE` | Build local | Public, `true` pour la tentative locale avec cache webpack désactivé |
| `NEXT_PUBLIC_LICENSED_FONTS` | Build | Public, `true` seulement avec les deux fontes approuvées ; ne pas accepter une régression typographique en hébergé |
| `BENZART_FONT_SOURCE_URLS` | Build uniquement | Secret : JSON des deux liens signés courts vers les fichiers approuvés du Storage de recette |
| `NEXT_PUBLIC_GA_ID` | Build | Public, vide en recette |
| `NEXT_PUBLIC_VERCEL_ANALYTICS` | Build | Public, `false` en recette |
| `RESEND_API_KEY` | Runtime | Secret, absent tant qu'aucune boîte de test n'est autorisée |
| `ALERT_FROM`, `ALERT_TO` | Runtime | Configuration confidentielle, boîte de test autorisée exclusivement en recette |
| `MAILPIT_URL` | Runtime local uniquement | Public technique ; aucune URL localhost dans le Worker hébergé |
| `CLOUDFLARE_ACCOUNT_ID` | Deploy/CI uniquement | Identifiant public du compte, pas une variable applicative |
| `CLOUDFLARE_API_TOKEN` | Deploy/CI si requis | Secret avec droits minimaux, jamais dans le bundle/runtime applicatif |

Les variables `NEXT_PUBLIC_*` sont fixées par le build : redéployer après modification. Pour les autres variables, ne pas présumer que les valeurs runtime remplacent le HTML et la CSP déjà générés ; conserver la même origine et le même projet au build et au runtime. Le code de génération utilise le catalogue public : ne provisionner la service role au build que si une dépendance réelle le démontre. Les variables Build et les secrets runtime doivent être renseignés séparément dans Cloudflare.

`scripts/prepare-cloudflare-fonts.mjs` accepte les fichiers locaux approuvés ou les deux liens signés de recette, vérifie origine, chemin et empreintes et ne journalise pas les URLs. Il ne lit pas le projet Live. Les fontes sont privées dans Git mais nécessairement servies aux navigateurs : confirmer les droits pour cette distribution sur le Worker, puis provisionner les fichiers via le canal de build privé. IBM Plex Sans Arabic reste avec sa licence OFL. Aucun contournement du garde Netlify des polices n'a été ajouté.

## Audit de publication et rotation

L'audit initial a recensé **373 fichiers au HEAD**, 67 nouveaux objets Git et un seul commit non présent dans les références distantes : `4cf63ca...`. L'audit final doit être refait **après** création du commit de migration. `scripts/audit-cloudflare-publication.mjs` inspecte les objets nouveaux, messages des commits nouveaux, arbre final, assets `public`, `.next/static`, assets et bundles OpenNext lorsqu'ils existent. Il cherche notamment clés privées, JWT littéraux, clés Supabase secret, Resend et GitHub, credentials littéraux et URLs Storage signées. Il compare aussi les secrets de l'environnement chargé, sans les afficher. Le relevé privé contient chemins, types et empreintes ; aucune valeur trouvée n'est imprimée.

L'audit intermédiaire après compilation a inspecté 495 objets/fichiers et 121 fichiers d'assets, sans motif secret détecté. Les deux fichiers Champagne locaux sont explicitement signalés comme assets de build sous licence, ignorés par Git. Aucun `.env` réel, `.dev.vars` réel, dump, PDF privé ou capture de dashboard dans la sélection. Les trois fichiers IBM Plex suivis ont leur licence OFL. Les captures publiques historiques sont déjà dans l'historique partagé ; le commit candidat n'ajoute aucun média binaire privé. La source du guide et les migrations de devis sont du code, pas des exports de demandes.

Limite : les bundles/HTML OpenNext complets n'existent pas, puisque le build s'est arrêté avant la transformation ; leur audit reste bloquant. Une recherche automatisée n'atteste pas à elle seule l'absence de données clients : relire les fichiers sélectionnés et toute nouvelle donnée/media, vérifier les fichiers ignorés avec `git status --ignored` sans les ajouter, puis inspecter les assets générés et les sourcemaps avant publication.

Contrôle après création du commit de migration : **666 objets/fichiers inspectés, dont 280 fichiers générés/publics**, avec `.next/server` et l'index inclus. Aucun motif secret détecté. Les deux commits nouveaux accessibles seraient le candidat initial `4cf63ca...` et le commit de migration (SHA obtenu par `git rev-parse HEAD`) ; aucun autre commit local n'est inclus. Seuls les deux fichiers Champagne approuvés sont signalés parmi les assets locaux sous licence, avec empreinte vérifiée. Le worktree suivi est propre et `main` distant reste sur `6307c2f...`. **Contrôle de publication global non validé** : déclencheurs Netlify, build complet et bundles OpenNext restent à vérifier ; aucun push.

Si un secret réel apparaît : bloquer le push des commits concernés, donner uniquement chemin/commit/type. Révoquer/remplacer la service role ou secret Supabase concerné, les JWT internes qui en dépendent si leur signature est affectée, la clé Resend ou le token fournisseur ; révoquer les URLs signées selon leur mécanisme. Remplacer les secrets de sélection/cron et invalider les autorisations affectées si exposés. Si déjà partagé, coordonner la rotation et le traitement d'historique ; ne pas effacer ou réécrire automatiquement le remote. Aucune rotation n'est demandée sur la seule base des recherches actuelles, qui n'ont trouvé aucun secret réel.

## Recette hébergée à exécuter

Avant toute écriture : obtenir le project ref de recette, vérifier dans le compte Supabase nom/ID/URL et comparer exactement avec les variables. **Refuser `payfkahfedzyojexgbck`**, Live selon le dernier rapport, même si un nom historique contient « preprod ». Créer/vérifier une recette hébergée distincte, données fictives, accès limités, `SITE_LIVE=false`, crons et purge désactivés. Ne pas exécuter `import-quote-guide-local.mjs`, `local:setup`, les tests destructifs locaux ou un seed contre un projet hébergé. Leurs gardes locaux restent en place.

Appliquer la migration `202612120001_active_admin_session` après sauvegarde des définitions/ACL et contrôle de ses dépendances. Utiliser le plan SQL déjà répété dans `PREVIEW-NETLIFY-CANDIDAT.md`. Vérifier liste des migrations, corps `SECURITY DEFINER` et `search_path`, privilèges, colonnes `auth.sessions`, application relançable et sessions AAL2. Ne pas se contenter d'un retour CLI sans contrôle SQL. Ne lancer aucun outil de migration sur une cible non identifiée.

| Vérification recette | État / preuves à fournir |
| --- | --- |
| Auth atelier | À faire : connexion réelle + TOTP, rôle actif, AAL1/non-membre/révoqué refusés, logout puis rejeu du JWT non expiré refusé par API/RPC/RLS/Storage et refresh |
| Confidentialité | À faire : brouillons, devis et médias privés refusés en anonyme ; aucune réponse privée partagée, y compris après connexion d'un autre compte ; cookies HTTPS |
| Réseau et quotas | Tests unitaires 3/3 réseau/frontière réussis ; identité `cf-connecting-ip` conditionnée au contexte `request.cf` puis transmise par un header interne réécrit à l'entrée. Tester sur vrai Worker spoof des headers génériques et internes, IPv4/IPv6, défaut d'identité, quota commun entre cookies, autre IP, 429 + `Retry-After`, expiration. Régressions bornées, pas de charge en Live. Netlify garde son header garanti propre. |
| Images | Bloquant sharp ; expérimenter Images avec protections ci-dessus, puis upload → décodage → réencodage → Storage → affichage public/privé et retrait, vrais fichiers limites, dépassements et quota partagé |
| Ressources | À faire : plan réel, bundle applicatif, CPU/mémoire/startup, budgets et logs sans contenu privé |
| Maintenance | À faire : reprises après panne, baux concurrents, idempotence DB et fournisseur, pas de double e-mail. Resend seulement avec boîte autorisée ; sinon ne pas activer les envois |
| Public hébergé | À faire : FR/EN/AR, RTL/clavier, navigation/langue, liens, canonical/hreflang réciproques, sitemap/robots/noindex, images et polices réellement chargées |
| Parcours et éditorial | À faire : catalogue → configuration → devis, offres existantes, estimation figée et acompte idempotent en recette, PDF arabe rendu et inspecté, quatre nouveaux contenus et leurs liens localisés |

Le relevé historique attend 54 URL (18/langue) avec **les mêmes publications que la recette locale**. Le guide supplémentaire n'est autorisé publiquement qu'en local : si maintenu en brouillon dans la recette hébergée, ses trois routes doivent être 404 et absentes du sitemap ; à inventaire autrement identique, attendre 51 URL, pas 54. Énumérer les routes réellement publiées, leur statut et les différences de modèles/guides, sans publier un guide pour satisfaire le compteur. Aucun inventaire HTTP hébergé n'a encore été mesuré.

### Ordonnanceurs

Inventaire suivi : `vercel.json` prévoit `/api/maintenance/` chaque minute ; `scripts/worker.mjs` appelle cette route toutes les 30 s en local et refuse une origine distante ; l'API exige `CRON_SECRET`. Aucun Netlify Scheduled Function/cron dans `netlify.toml` ou les fichiers suivis. Vérifier aussi dashboard Netlify, services externes et éventuels hooks avant de conclure à l'absence d'ordonnanceur hébergé.

Le handler `scheduled` est préparé dans le même Worker. Aucun trigger actif (`crons: []`, `BENZART_CRON_ENABLED=false`). Après validation en recette, préparer `* * * * *` UTC pour remplacer l'ordonnanceur effectivement utilisé, avec un seul ordonnanceur d'alertes au cutover. Garder `PURGE_PROSPECTS=false` ; le nettoyage technique des temporaires fait déjà partie de la maintenance existante et doit être testé séparément. Ne pas activer le handler avec des secrets de production pour une recette.

## Séquence de cutover — accord de Mohamed requis

1. Terminer et signer la recette hébergée sur le SHA GitHub et l'ID de version Worker exacts. Relever la version et le déploiement Netlify de retour, sans les supprimer. Vérifier la compatibilité du précédent code avec le schéma après migration et la correction de révocation : restaurer l'ancienne fonction `is_admin` réintroduirait le défaut S01, ce n'est pas un rollback acceptable par défaut.
2. Faire une sauvegarde Supabase chiffrée de PostgreSQL **et des objets Storage**, hors Git, avec inventaire et exercice de restauration isolé. Conserver séparément les données entrées depuis la sauvegarde. Capturer définitions/ACL de migration. Relever les 14 brouillons commerciaux, préparation Rive, prix/offres Rive et Ronde, médias, révisions, publications et guides ; comparer leurs empreintes et états avant/après. Les preuves historiques existent, mais aucun nouveau relevé Live n'a été fait ici.
3. Préparer le domaine canonique décidé et sa configuration Auth (Site URL, redirect allowlist, cookies HTTPS, parcours TOTP/récupération), CSP, variables build/runtime, secrets serveur et politique de cache. Configurer règles de contournement cache pour API/dashboard/médias privés ; pas de Cache Everything. Préparer alertes erreurs/CPU/quota/file et un canal indépendant de Resend.
4. **Attendre l'accord de bascule avant toute modification du domaine, de la base Live ou du statut du guide.** Appliquer seulement la migration SQL vérifiée sur la bonne base après cet accord. Conserver Supabase et les données existantes : aucune copie globale de recette. Transférer le guide seulement avec le statut explicitement autorisé, sans modifier les publications existantes. L'indexation reste une décision distincte ; ne pas déduire `SITE_LIVE=true` de l'accord de domaine.
5. Basculer uniquement la route/domaine prévu vers la version Worker vérifiée, avec build canonique concordant. Arrêter l'ancien ordonnanceur avant d'en activer un seul sur Workers. Ne pas activer la purge. Vérifier les requêtes et alertes pendant la fenêtre de surveillance.
6. Smoke tests production autorisés après bascule : HTTPS, redirections historiques, pages FR/EN/AR, images/fontes, connexion atelier, offres et estimation sans écriture, canonical/hreflang, robots/sitemap et logs Worker. Une demande fictive ou un e-mail en production exige un accord explicite séparé ; autorisations complètes, charge, quotas et pannes restent en recette.
7. Rollback si erreur : vérifier d'abord la compatibilité des lectures Storage du build Netlify conservé avec `media_reads_through_application` ; utiliser un build compatible ou le retrait vérifié de cette seule policy, conformément au protocole en tête de document. Conserver la fonction sécurisée `is_admin`. Remettre ensuite le domaine sur Netlify ; n'avoir qu'un ordonnanceur actif et garder les nouvelles demandes. Ne restaurer la base qu'après diagnostic et rapprochement des nouvelles écritures, jamais en recopiant la recette. Refaire les smoke tests et consigner l'incident.

## Accès et actions encore nécessaires

1. Rétablir Docker/Supabase local pour finir le build et les régressions avec données. Le cache npm a libéré de l'espace, mais Docker ne démarre toujours pas ; aucun reset de ses volumes n'a été tenté.
2. Fournir l'accès à la configuration Netlify pour vérifier production branch et déclencheurs avant push.
3. Dans Cloudflare : authentifier Wrangler avec le compte propriétaire ou fournir un token limité dans le canal privé ; confirmer account ID, nom du Worker de recette et plan/plafond. Aucun changement DNS nécessaire pour la recette `workers.dev`.
4. Fournir un projet Supabase hébergé de recette distinct, son ref confirmé et ses secrets dans les réglages privés. La migration, les données fictives et tests seront exécutés seulement après vérification de cette identité.
5. Après résolution du processeur images et connaissance des coûts, décider de l'activation du binding Images et des plafonds. Provisionner les fontes approuvées pour le build privé, les variables du tableau, et éventuellement une boîte de test Resend autorisée.
6. Après réussite des contrôles, relier uniquement la branche de migration à Workers Builds avec les commandes ci-dessus. Conserver les crons désactivés pendant le premier déploiement ; relever SHA, build ID, version et lien `workers.dev`, puis terminer la matrice hébergée.

La bascule, l'indexation et les tests d'écriture/e-mail en production ne sont pas demandés à ce stade. Ils restent soumis aux accords distincts définis plus haut.
