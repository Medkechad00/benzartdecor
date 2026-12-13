# Reprise Cloudflare Workers — 13 décembre 2026

Base demandée : `codex/cloudflare-workers`, `5cb113a78b65ef65e8f87f4bbf363c12b1c8e753`. L'hébergeur cible unique est Cloudflare Workers, avec Supabase Auth/PostgreSQL/Storage conservés. Objectif de plan : **Workers Free**, sans souscription payante automatique. Le Live, le DNS et son indexation restent en place.

## Push Git indépendant de la recette

La nouvelle consigne de Mohamed remplace le précédent prérequis de build complet avant push. Le push est autorisé dès que l'audit du candidat final, de ses assets et des commits nouveaux passe **et** que l'absence de déclencheurs Netlify/Vercel est vérifiée. Il n'autorise aucune fusion, force-push, promotion ou modification de `main`.

Le contrôle initial a retrouvé exactement la branche et le SHA demandés, avec un worktree propre. Le remote est `https://github.com/Medkechad00/benzartdecor.git`. `main` distant est toujours `6307c2faf81bf0d70f8a9ca08c68f81929a5f6d1` lors de cette reprise. Aucun push n'est effectué tant que les réglages serveur ci-dessous ne sont pas vérifiés.

## Vérification Netlify

La session navigateur disponible présente encore l'écran de connexion du projet `benzartdecor`. Mohamed indique ne pas encore disposer des valeurs. Ne pas conclure à l'absence de déclencheurs à partir de `netlify.toml` ou de la branche GitHub par défaut.

Écrans à ouvrir dans le projet :

1. **Project configuration → Developer settings → Continuous deployment → Build settings → Configure** : passer **Build status** à **Stopped builds**. Ce réglage bloque les builds Git, les Deploy Previews, les branch deploys et les demandes par build hook/API ; le déploiement déjà publié est conservé. Relever également les builds déjà en cours ou en file et les annuler, sans toucher au déploiement publié.
2. **Continuous deployment → Branches and deploy contexts → Configure** : relever la production branch actuelle, choisir **Branch deploys = None**, désactiver les **Deploy Previews**. Ne pas changer la production branch pour désigner la branche Cloudflare.
3. **Continuous deployment → Build hooks** : relever les noms et branches des hooks, sans montrer leurs URLs. Supprimer les hooks Benzart devenus inutiles ou constater qu'ils sont bloqués par **Stopped builds**. Vérifier les services externes qui les appellent.
4. Relever le dépôt Git connecté. Il peut rester lié avec les builds arrêtés ; une déconnexion/reconnexion ultérieure réactive les builds et doit être évitée pendant la migration. Ne pas supprimer le site, ses domaines ou ses variables de production.

Source : [arrêt des builds Netlify](https://docs.netlify.com/build/configure-builds/stop-or-activate-builds/) et [contrôles de branches](https://docs.netlify.com/deploy/deploy-types/branch-deploys/).

## Vérification Vercel

Le connecteur a retrouvé `benzartdecor`, projet `prj_KF0breOHEJsxqLAeC9i5D0MCgr6C`, dans l'équipe `team_NIHfp8BqJOIVS1oSRfsAGv97`. Sa réponse résumée ne fournit pas l'état Git/hooks : cette absence de champ **ne prouve pas** qu'ils sont déconnectés.

Action effectuée après « do it yourself » : l'API Vercel a accepté `previewDeploymentsDisabled:true` sur ce seul projet. La projection de lecture ne renvoie pas ce champ, donc son effet n'est pas vérifiable séparément par ce connecteur. L'inventaire `get_git_deployment_context` ne classe pas `benzartdecor` parmi les projets Git liés de l'équipe ; le projet `benzartresin`, lié à un autre dépôt, est conservé. Aucun déploiement existant ni domaine n'a été supprimé. L'API GitHub confirme zéro webhook de dépôt et zéro workflow Actions ; l'inventaire des installations GitHub App renvoie 403 avec l'identité disponible. Les Deploy Hooks Vercel ne sont pas exposés par ce connecteur et restent à vérifier. La connexion Netlify reste requise : aucun statut « Stopped builds » n'a pu être lu ou appliqué.

Dans **projet → Settings → Git**, relever le dépôt et la production branch, inventorier les **Deploy Hooks** sans exposer leurs URLs, supprimer les hooks de déploiement devenus inutiles, puis sélectionner **Disconnect** dans **Connected Git Repository**. Cela retire les déclencheurs Git de production et de preview du projet. Vérifier tous les autres projets éventuellement reliés au même dépôt. Annuler les nouveaux builds en attente/en cours. Conserver les déploiements existants ; ne pas utiliser **Pause Project**, qui rendrait le service indisponible. [Réglages Git Vercel](https://vercel.com/docs/project-configuration/git-settings).

Dans **GitHub → dépôt → Settings → Webhooks / Integrations** et **Actions**, vérifier les appels Netlify/Vercel, y compris ceux d'outils externes. Aucun workflow `.github` n'est suivi dans la base de cette branche. Ne pas retirer globalement une GitHub App utilisée par un autre projet. Les protections dans `vercel.json` ou un script d'ignore ne remplacent pas le contrôle des déclencheurs serveur.

Preuves attendues avant push : statut Netlify Stopped, production branch relevée, previews/branches arrêtées, hooks inventoriés/bloqués, Git Vercel déconnecté, deploy hooks et autres intégrations vérifiés, aucune nouvelle exécution en file. Après le push, comparer le SHA et vérifier l'absence de nouveau déploiement sur les deux plateformes. Les valeurs de hooks et secrets restent privées.

## Supabase de recette et variables privées

La lecture de l'inventaire Supabase accessible ne retrouve qu'un projet Benzart : `benzart-preprod`, ref **`payfkahfedzyojexgbck`**, qui sert le Live. Son nom ne permet pas de l'utiliser en recette. Aucun projet Benzart de recette distinct n'a été retrouvé et aucune écriture distante n'a été tentée.

Créer dans **Supabase Dashboard → organisation → New project** un projet nommé par exemple `benzart-cloudflare-recette`, sur une capacité Free disponible. Conserver son mot de passe dans un gestionnaire privé. Ne pas souscrire, supprimer ou mettre en pause un autre projet pour libérer une place sans décision de Mohamed. Communiquer uniquement le nouveau project ref ; les clés restent dans les réglages privés.

La CLI de gestion Supabase fonctionne en lecture. L'organisation Benzart a été retrouvée, mais sa réponse ne fournit pas son plan. La création CLI propose des tailles de compute `micro` et supérieures sans option Free explicite : aucune création n'a été tentée avant vérification de la facturation de l'organisation. Les plans Supabase sont liés à l'organisation, et la capacité Free est limitée à deux projets actifs sur les organisations concernées ; ne pas supposer qu'un nouveau projet est gratuit parce que le projet Live porte le nom « preprod ». [Facturation Supabase](https://supabase.com/docs/guides/platform/billing-on-supabase).

Dans le nouveau projet, **Settings → API Keys** contient les clés. L'URL du projet est aussi accessible via **Connect / Data API**. Les identités techniques `INTAKE_JWT`/`WORKER_JWT` doivent être propres à ce projet, compatibles avec sa configuration de signature et les rôles SQL créés par les migrations ; ne pas réutiliser les jetons locaux ou Live, ni remplacer ces rôles limités par la service role.

Dans le Worker de recette :

- **Settings → Build → Build variables and secrets** : renseigner les variables de build du tableau de `MIGRATION-CLOUDFLARE.md`, et marquer les valeurs sensibles comme secrets.
- **Settings → Variables and Secrets** : renseigner séparément les variables/secrets runtime. Les secrets Build ne sont pas automatiquement ceux du runtime Workers.
- Garder `SITE_LIVE=false`, `PURGE_PROSPECTS=false`, `BENZART_CRON_ENABLED=false`, analytics désactivées, et un `SITE_URL` correspondant exactement à l'URL de recette. Ne pas ajouter de custom domain.

Une configuration hébergée privée doit fixer `BENZART_RECETTE_SUPABASE_REF` au nouveau ref. Avant migration ou données fictives, vérifier le nom/ref/URL dans le compte et dans chaque scope, exclure explicitement le Live, sauvegarder les définitions/ACL, puis appliquer et vérifier `202612120001_active_admin_session`. Aucun `local:setup`, seed destructif ou import réservé au localhost ne doit être lancé contre la recette hébergée. [Variables Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/).

## Réparation du pipeline images

`lib/image-reencode.ts` conserve le traitement sharp pour Node/Netlify : vérification du format décodé, 25 mégapixels, une page, rotation, réduction sans agrandissement et WebP qualité 84. Le recadrage public AVIF a été extrait de `/media/[path]` sans changer sa géométrie ni sa qualité.

Pour le build Workers, `BENZART_BUILD_TARGET=cloudflare` sélectionne `lib/image-reencode.cloudflare.ts` via `NormalModuleReplacementPlugin`. L'alias initial n'était pas suffisant : le premier Worker généré chargeait encore sharp pour certaines routes. La compilation corrigée contient le processeur Cloudflare et les appels à `getCloudflareContext().env.IMAGES` ; une validation admin sans écriture renvoie 400, au lieu du 500 natif de la première tentative.

Le processeur `cloudflare/images.mjs` :

- borne les octets à 8 Mio, vérifie les signatures et structures JPEG/PNG/WebP, les fins de fichiers, les CRC PNG et le nombre de chunks ; refuse PNG/WebP animés avant transformation ;
- utilise `IMAGES.info()` pour vérifier le format réel et les dimensions, limite à 25 mégapixels, puis demande un vrai réencodage WebP à 1800 × 1800 maximum, sans agrandissement ;
- borne le flux de sortie, vérifie à nouveau sa structure et ses dimensions, et retire les chunks de métadonnées WebP en ne conservant que les données pixel/alpha ;
- conserve les autorisations, cookies, tickets signés, quotas PostgreSQL, buckets privés et nettoyages temporaires existants. Aucun original n'est stocké en secours si le traitement échoue. Sans binding, l'upload échoue avec une indisponibilité serveur.

Cette étape supplémentaire de retrait est nécessaire : le binding Images ne propose pas `metadata:none` et peut conserver des métadonnées par défaut. Les octets sont traités directement, sans créer d'URL publique pour les inspirations privées ni déplacer les objets vers Images Storage. [Métadonnées Images](https://developers.cloudflare.com/images/optimization/features/#metadata).

Le binding distant n'est pas activé dans la configuration versionnée. Seule une configuration locale ignorée utilise `images.remote=false`. Elle ne prouve ni les limites CPU du plan hébergé ni le comportement exact du décodeur distant.

Un second défaut a été découvert pendant la reprise navigateur : l'optimiseur OpenNext lit les sources relatives via `ASSETS.fetch`, qui ne connaît pas les routes `/media/` et `/photos-clients/`. Le Worker adapte ces seuls chemins publics : lecture applicative anonyme, sans cookie ni jeton transmis, validation habituelle de publication/RLS, puis optimisation. Le flux Next est adapté en flux d'octets pour le lecteur BYOB d'OpenNext, sans charger la photo entière en mémoire. Les réponses optimisées de ces médias sont `private, no-store` côté navigateur et CDN pour revérifier l'accès après retrait. Les routes admin, les URLs signées et les sources externes ne sont pas envoyées à ce proxy. Trois tests de contrat passent (lecture anonyme, 404 d'un média retiré, absence de proxy privé/externe), et une vraie photo optimisée locale répond maintenant 200.

## Plan Free et coûts

Le compte et le plan Cloudflare restent à vérifier après la connexion Wrangler annoncée par Mohamed. Aucun compte temporaire, abonnement, R2, Durable Object ou option payante n'a été activé.

Une tentative `wrangler login` a été lancée directement : ouverture de l'autorisation OAuth, puis expiration sans code d'autorisation. Le journal masque l'URL OAuth et ses paramètres. Wrangler n'est donc pas authentifié. La session Netlify accessible reste une page de connexion ; les outils de navigateur natif échouent également au démarrage de leur noyau. Ces limites ne permettent pas de vérifier les déclencheurs ou le plan en prétendant disposer d'une session propriétaire.

Le simulateur Images local est sans facturation. Images Free autorise 5 000 transformations uniques/mois ; les nouvelles transformations échouent au-delà du quota au lieu de devenir automatiquement payantes. Images Paid est distinct : premières 5 000 incluses, puis 0,50 USD/1 000. Rester sur Free et vérifier les services disponibles dans le compte avant tout binding hébergé. Le budget CPU/mémoire du vrai Worker reste à mesurer ; un dry-run ne valide pas son aptitude au plan Free. [Tarifs Images](https://developers.cloudflare.com/images/pricing/).

## Résultats locaux — à distinguer de la recette hébergée

| Contrôle | Résultat constaté |
| --- | --- |
| Redémarrage Docker/Supabase | Docker redémarré, passerelle et Storage de la seule pile de recette relancés ; Auth Windows et interne répondent 200 ; 20 migrations, dernière `202612120001`. Aucun reset/seed. |
| Ressources | Après accord, piles `benzart-audit-restore` et `benzart-audit-security` arrêtées, volumes conservés ; recette `benzart-guides-articles` et atelier `benzart-refonte-bureau` conservés actifs. |
| Build Next natif | Réussi ; compilation 50 s, TypeScript 16,2 s, 53 pages statiques générées. |
| Suite Node complète | 20/20, une exécution, 0 ignoré, 91,628 s, sur le serveur Next natif. |
| Extraction du recadrage natif | Test supplémentaire réussi : WebP sans EXIF/ICC, AVIF identifié comme HEIF/AV1 à 400 × 300, refus du fichier invalide. Le premier essai supposait à tort `metadata.format=avif` au lieu de `heif`/`compression=av1` ; assertion corrigée. |
| Contrats images | 6/6 tests Images et processeur natif réussis ; transparence préservée. Le premier passage avait révélé un CRC PNG accepté par le décodeur injecté ; le contrôle CRC explicite le refuse désormais. |
| Images sous workerd, simulateur local | 8/8 réponses conformes : JPEG/PNG/WebP 200, trois fichiers tronqués 400, PNG corrompu 400, SVG déguisé 400. WebP 2400 × 1200 → 1800 × 900, sans EXIF/ICC, réponse privée sans cache. Recadrage AVIF 720 × 540 réussi. |
| Premier build OpenNext | Build complet réussi, mais défaut de résolution découvert ensuite au runtime. Dry-run : 1 761,02 KiB gzip ; ce candidat n'est pas validé fonctionnellement. |
| Première passe navigateur workerd | Interrompue après découverte du défaut sharp : 3 succès, 4 échecs sur les 7 premiers scénarios terminés ; ne constitue pas une validation des 65 scénarios. |
| Build OpenNext corrigé | Réussi : compilation 55 s, TypeScript 16,9 s, génération 53/53, transformation OpenNext terminée. |
| Dry-run corrigé | Réussi : 8 496,41 KiB brut, 1 709,87 KiB gzip, 188 assets. Un seul Worker applicatif et ses assets. |
| Runtime corrigé | Accueil 200/noindex ; validation admin avec TOTP et payload invalide : 400 sans écriture, aucun chargement sharp. Suite navigateur de reprise lancée avec arrêt après deux échecs. |
| Deuxième passe navigateur | 3 succès, 2 échecs et 60 non exécutés, arrêt borné : catalogue/publication corrigé ; deux tests témoignages révèlent le problème des sources dynamiques de l'optimiseur. Ce résultat n'est pas présenté comme un succès. |
| Préservation catalogue après Node | Empreinte des IDs préexistants, statuts et configs inchangée. 14 brouillons commerciaux non seedés conservés ; 15 brouillons au total. Le test d'accès ajoute un nouveau modèle fictif retiré : cela explique l'écart du hash global incluant les nouvelles lignes. |
| Worker hébergé | Non déployé : accès Cloudflare/plan, ref et secrets Supabase de recette distincts non disponibles. Aucun lien workers.dev ni résultat hébergé. |

Les journaux bruts masqués et les résultats du simulateur sont dans `.local/cloudflare/`, ignorés par Git. Les captures, PDF et identifiants fictifs des tests restent privés. Les résultats complémentaires de la suite navigateur et de l'audit final seront ajoutés après leur exécution.

### Résultats finaux de la reprise locale

- Typecheck final réussi. Contrats finaux : 13/13 dans une exécution (images Cloudflare, natif, proxy public, frontière Workers et liens guides), puis identité réseau existante 1/1. La suite Node complète native précédente reste 20/20 ; ces nombres ne désignent pas une nouvelle exécution complète de 25 cas. Audit npm des dépendances de production : zéro vulnérabilité.
- Dry-run final du même build OpenNext, avec le wrapper final : **8 499,01 KiB brut / 1 710,56 KiB gzip**, 188 assets. Il reste sous le plafond de bundle Free annoncé, mais CPU 10 ms et mémoire 128 Mo doivent encore être mesurés sur le compte et le vrai Worker. Aucune mesure locale ne valide ce budget hébergé.
- Suite navigateur workerd : première tranche 33 réussis / 2 échecs / 30 non exécutés ; tranche restante 29 réussis / 1 échec. Relance ciblée des trois échecs : le parcours HTML/métadonnées/navigation aux six largeurs passe en 2,3 minutes avec délai global 420 s ; deux cas échouent encore. **63 scénarios distincts ont donc réussi sur 65, en plusieurs passes ; aucune passe complète 65/65 n'est revendiquée.**
- Réussites locales : upload réel dans Supabase Storage via le processeur Images simulé, validation des fichiers et réencodage WebP, publication/retrait et confidentialité des photos, dashboard/TOTP, demandes fictives et devis, offres FR/EN/AR, quatre contenus éditoriaux et liens localisés. Le PDF arabe d'une page A4 a été régénéré puis rendu et inspecté : RTL, montants et absence de débordement vérifiés.
- Écart galerie 390 px : le retour à la première vue échoue à l'égalité exacte de sa signature canvas. Le diagnostic retrouve les mêmes URL source et largeur ; sur 576 canaux d'une vignette 12 × 12, 117 diffèrent, écart maximal 4/255, somme 123. Cela n'établit pas encore la cause ; le contrôle existant n'est pas assoupli et le résultat reste en échec. La galerie 1440 px passe.
- Écart guide → modèle : un clic immédiat sur le lien de retour, après EN → AR, suit la fiche canonique au lieu de la fixture choisie. Avec attente de fin de chargement, le contexte contient bien la fixture, le lien correct apparaît et reste correct après rechargement. La piste est le lien de secours avant hydratation ; aucun défaut du cache n'est démontré. Aucune configuration KV/R2 ni modification de publication n'a été ajoutée pour masquer cet écart.
- Inventaire final local : les 54 URL du sitemap répondent toutes 200, désindexées, avec canonical et hreflang présents. Cela contrôle le HTML sur localhost ; l'inventaire hébergé devra être recalculé selon les contenus effectivement publiés en recette.
- Les 14 brouillons commerciaux sont conservés (15 brouillons au total), avec les deux modèles publiés. Les tests ajoutent des lignes fictives retirées ; l'inventaire final est de 27 retirés. Aucun nettoyage global, reset ou recopie de recette vers le Live n'a eu lieu. La pile locale `benzart-revue-exploitation` a aussi été arrêtée avec l'accord donné, volumes conservés ; atelier et recette restent actifs.
- Aucun test hébergé, mesure CPU distante, e-mail Resend, activation de cron ou écriture dans le projet Live n'a été effectué. La recette Workers n'est pas validée et aucun lien `workers.dev` n'est livré.

### Actions indispensables dans les comptes

1. Ouvrir la session propriétaire Netlify sur le projet indiqué plus haut. Dès qu'elle est accessible, vérifier/appliquer l'arrêt des builds et inventorier les déclencheurs ; le push peut alors avancer sans attendre le Worker.
2. Autoriser personnellement l'OAuth Wrangler (`npx wrangler login`), puis vérifier le compte et son plan Free. Ne pas coller le code ou les clés dans le chat.
3. Vérifier le plan/capacité de l'organisation Supabase et créer un projet Free distinct du Live si la capacité est disponible. Renseigner ses secrets dans les canaux privés de build/runtime listés ci-dessus.
4. Après ces accès : activer seulement le binding Images disponible sur Free, déployer le SHA effectivement poussé, relever build/version/URL `workers.dev`, puis exécuter les tests hébergés. Le simulateur et les requêtes localhost ne les remplacent pas.

## Audit Git et assets

L'audit de reprise au SHA de départ a inspecté 666 objets/fichiers et 280 assets, sans secret détecté. Les commits nouveaux étaient `5cb113a...` et son parent `4cf63ca...` ; aucune autre branche locale n'est publiée par ce push.

L'audit a été élargi aux caches HTML OpenNext et au bundle final du dry-run. Un motif Resend apparent dans `next/dist/build/webpack-config.js` a été analysé : il s'agissait d'un fragment interne d'identifiant compilé, fichier identique à la dépendance Next installée. Le motif exige maintenant les bornes du token complet ; aucun secret réel n'a été identifié. L'audit avec tous les bundles du premier build a inspecté 2 731 objets/fichiers et 2 345 assets sans détection restante. Les fontes Champagne approuvées sont signalées comme assets de build sous licence et restent hors Git ; IBM Plex garde sa licence OFL.

Refaire l'audit après staging puis après le commit final, en incluant tous les commits nouveaux et tous les assets reconstruits. Ne pas pousser les `.env`, `.dev.vars`, configurations locales privées, rapports bruts, captures, PDF, dumps ou fontes sous licence. En cas de vraie clé, bloquer la publication et appliquer la procédure de rotation du rapport initial, sans afficher sa valeur ni réécrire automatiquement l'historique partagé.

Le contrôle du staging final a inspecté **2 749 objets/fichiers et 2 348 assets**, sans secret détecté. Il inclut le diff, les deux commits encore absents du remote (`5cb113a…`, `4cf63ca…`), les caches HTML, le code serveur et le bundle dry-run final. Les quatre seuls chemins sensibles générés sont les copies de build des deux fontes Champagne approuvées par empreinte ; elles restent hors Git. Les 15 fichiers proposés ne contiennent aucun fichier d'environnement privé, dump, PDF, capture ou police. La configuration Supabase de ports de test a été sauvegardée en privé puis restaurée avant staging. Ce succès d'audit ne lève pas le blocage des déclencheurs Netlify.

## Retrait futur de Netlify et Vercel — après validation

Ce retrait reste une proposition pour validation de Mohamed, après recette Cloudflare, accord de bascule, tests sur le vrai domaine et fenêtre de rollback convenue.

1. Relever les domaines, zones DNS autoritatives, versions publiées, fonctions, ordonnanceurs et dépendances des deux anciens projets. Vérifier qu'aucun autre site ou service ne dépend d'une intégration commune.
2. Après la bascule autorisée, vérifier HTTPS, Auth/TOTP, images/fontes, offres/estimation sans écriture, canonical/hreflang, robots/sitemap et logs sur le vrai domaine. Une demande ou un e-mail fictif de production nécessite toujours un accord explicite.
3. Confirmer qu'un seul ordonnanceur d'alertes fonctionne et que les données Supabase existantes, les brouillons et publications sont préservés. Ne pas recopier toute la recette vers le Live et garder la purge désactivée.
4. Conserver les déploiements Netlify/Vercel et les informations de rollback pendant la période décidée. Après validation de leur retrait, détacher les anciens domaines sans altérer la zone DNS utilisée par Cloudflare ; retirer les hooks, intégrations et secrets devenus exclusifs aux anciens hébergeurs.
5. Soumettre la liste exacte des projets et dépendances à supprimer, puis attendre la validation finale avant suppression et arrêt d'éventuels abonnements. Supabase n'est pas supprimé. Ne pas désinstaller une GitHub App globale qui servirait encore un autre dépôt.
