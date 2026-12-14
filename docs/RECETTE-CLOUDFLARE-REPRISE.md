# Reprise Cloudflare Workers — 13–14 décembre 2026

## État de la recette hébergée — 14 décembre 2026

Cette section prévaut sur les blocages historiques plus bas. Wrangler OAuth est maintenant authentifié. Compte retenu : `benzartdecor` (`e09cd49c07858d317917eb7cfebb65b9`), distinct du second compte personnel. La page **Workers plans** affiche **Free — Current plan**, 100 000 requêtes/jour et 10 ms CPU/requête. L'API des abonnements retourne une liste vide ; aucun abonnement payant n'a été activé. L'inventaire Workers avant déploiement est vide. Le contrôle Images API retourne 403 avec ce jeton OAuth : ce résultat porte sur sa portée, pas sur la compatibilité du binding réel, encore à tester.

Supabase : création initiale refusée par le quota de deux projets Free actifs. Mohamed a explicitement autorisé la pause de BPMS PFF (`zhynmlxiiknrsduevlii`). Au contrôle suivant, ce projet ne figurait plus dans l'API, sa lecture directe retournait 404 et l'interface HiXaM.Dev affichait **0 projects**. Aucune commande de pause n'a donc été envoyée ; son devenir n'est pas attribué à cette intervention. La nouvelle création Free a ensuite réussi : **`benzart-cloudflare-recette`, ref `umnzfuvpyabrudypknxb`, organisation Benzart, région eu-west-1, ACTIVE_HEALTHY**. L'organisation Free a été vérifiée dans l'interface avant création. `payfkahfedzyojexgbck` demeure explicitement interdit pour toutes les opérations de recette.

Après vérification du ref/nom/organisation/état et de l'absence de tables applicatives, les définitions/ACL initiales ont été conservées en privé et les 20 migrations appliquées dans une transaction, avec historique de versions. Dernière version : `202612120001` ; `public.is_admin()` contient la garde `auth.sessions`. Compteurs avant fixtures : zéro modèle, zéro demande. Aucun import de la base locale ou Live. Sept modèles de démonstration explicitement marqués recette, leurs photos de démonstration, trois traductions du guide devis de recette et un compte atelier fictif ont été ajoutés uniquement à cette nouvelle base. Les publications existantes du Live restent inchangées.

Auth de recette : URL prévue `https://benzart-cloudflare-recette.benzartdecor.workers.dev`, redirections limitées à cette origine, inscription publique désactivée, TOTP activé. Connexion et TOTP réussis directement sur Supabase hébergé, `is_admin() = true`. Ce contrôle n'est **pas** une validation de connexion par le Worker. Les jetons des rôles SQL limités sont propres au nouveau projet : RPC en lecture `submission_result` et `worker_can_remove` répondent 200 ; accès direct à `models` refusé avec 403/42501. Le 401 initial sur la racine de description `/rest/v1/` ne concernait pas ces RPC. Aucune substitution par la service role pour les rôles limités. Clés, mot de passe et session restent dans des fichiers privés ignorés, jamais dans Git ou les journaux partagés. Aucun e-mail envoyé, cron et purge désactivés.

### Régressions du candidat corrigé

La deuxième suite complète a isolé deux autres contrôles interactifs utilisables trop tôt : impression du devis et enregistrement d'un témoignage. Ils restent désormais désactivés jusqu'au montage React, comme les conditions/FAQ. Les tests bloquent réellement les bundles React, vérifient l'indisponibilité avant hydratation, puis rétablissent les bundles et vérifient l'action. Les validations serveur, consentements et permissions restent inchangés.

- Build complet actuel : `npm run cf:build` réussi ; compilation Next 32,5 s, TypeScript 13 s, 53/53 pages en 8,3 s, puis transformation OpenNext complète (patches 36,563 s).
- Sept scénarios ciblés : **7/7 en 3,8 minutes**, galerie mobile/desktop, guide EN→AR normal et avant hydratation, saisie des conditions, impression et témoignages compris.
- Suite complète suivante : **66/67 en 25,9 minutes**. Échec Guides B : réponse 500 à la place de 404 ; le journal workerd montre des annulations PostgreSQL 57014 pendant la pression mémoire. Le même scénario relancé isolément réussit en une minute. Ne pas convertir les 500 en 404 ni relever les délais SQL pour masquer ce résultat.
- Suite complète finale workerd : **67/68 en 27,6 minutes**. Seul incident : collection FR à 768 px répondant 500, avec trois annulations PostgreSQL 57014 sous pression mémoire locale. Le scénario repasse isolément **1/1 en 33,3 s**. Ce résultat ne constitue pas une suite complète intégralement verte ni une validation hébergée.
- Node complet : **26 réussites, zéro échec, un cas ignoré sur 27**, en 91,9 s. Le cas ignoré exige une identité de proxy Netlify/Vercel ; les contrats Cloudflare passent. Les permissions, la révocation de session, les quotas atomiques, les images et la reprise de messagerie passent. Une première tentative était perturbée par une file de demandes fictives anciennes : le test priorise maintenant sa seule ligne d'outbox, sans changer les autres messages ni le traitement applicatif.
- Intégrité après tests : **44 modèles préexistants, zéro statut/configuration modifié**, dont les brouillons commerciaux ; 28 lignes fictives supplémentaires issues des tests. **54 URL**, toutes 200 et noindex, avec canonical et hreflang.
- Dernier build complet local : compilation 36,7 s, TypeScript 15,6 s, 53/53 pages en 7,2 s, OpenNext terminé (patches 26,511 s). Dry-run : **8 506,41 KiB brut, 1 712,32 KiB gzip**. Ces mesures ne valident pas le CPU/mémoire du plan hébergé.

L'ancre EN restait incorrecte après la fin du défilement : le chargement des polices changeait la hauteur du contenu après l'alignement natif du fragment. Le header corrige une seule arrivée initiale après chargement de la page et des polices, si la cible reste masquée. Le premier geste de lecture annule cette correction. Le test avec polices retardées échoue sur l'ancien build, puis passe sur le nouveau ; le parcours éditorial EN mobile passe aussi (2/2 en 2,4 minutes). Les assertions restent strictes. Le profil workerd porte les attentes fonctionnelles à 120 s sans relever les délais SQL. L'explorateur et les traces locales Wrangler ont été désactivés pour réduire la consommation mémoire.

Les fixtures Workers demandent un opt-in `BENZART_PREPROD_FIXTURES=true`, `BENZART_RUNTIME=cloudflare`, `BENZART_DEPLOY_ENV=recette`, `SITE_LIVE=false`, une origine HTTPS workers.dev et un Supabase correspondant exactement au ref épinglé, distinct du Live. Elles restent exclues sur Netlify, sur un domaine final et en production. Cette seule recette peut ainsi présenter les modèles fictifs sans les promouvoir en données commerciales. Les trois contrôles de garde-fous passent, dont le refus de générer un fichier de déploiement pour le Live ou un domaine final.

Le générateur `scripts/prepare-cloudflare-config.mjs` crée une configuration ignorée sans copier les secrets. `BENZART_WRANGLER_CONFIG` permet aux scripts preview/deploy/dry-run de lire ce fichier privé ; le template versionné conserve ses placeholders. Le premier contrôle Git/assets avant ces derniers ajouts n'a détecté aucun secret ; l'audit du SHA final et des nouveaux commits reste obligatoire avant push. Le scanner comprend aussi les PAT Supabase et le contrôle privé inclut les valeurs de configuration locales/hébergées et les jetons Wrangler, sans les imprimer.

Les journaux privés correspondants se trouvent dans `.local/cloudflare/`, préfixes `reprise2-*` et `reprise3-*`. Les preuves locales et Supabase hébergé ne constituent pas encore une preuve de déploiement Workers ni d'usage du véritable binding Images.


## Deuxième reprise depuis `6d09103` — push effectué

Mohamed a confirmé par écrit l'arrêt des builds du projet Netlify `benzartdecor` et la déconnexion du dépôt Git Vercel. Les captures annoncées ne sont pas présentes dans les messages accessibles : aucune inspection visuelle de ces captures n'est revendiquée. Le connecteur Vercel confirme à nouveau l'absence du projet dans les projets Git liés ; GitHub renvoie zéro webhook de dépôt et zéro workflow Actions. Les hooks manuels ne sont pas inventoriés par les accès disponibles. L'arrêt global des builds Netlify confirmé par le propriétaire couvre les déclencheurs Git, branches, previews et hooks ; la déconnexion Vercel retire le déclencheur Git de ce projet.

Après nouvel audit de `6d091030a9f469e6940a38196d03804f708b74b0` et des trois commits nouveaux : 2 748 objets/fichiers, 2 348 assets, aucune détection de secret ; seules les quatre copies de fontes de build approuvées restent signalées et hors Git. Push explicite de ce SHA vers **la seule** ref `refs/heads/codex/cloudflare-workers`, sans fusion ni force-push. Le SHA distant a été relu et correspond exactement. `main` distant reste `6307c2faf81bf0d70f8a9ca08c68f81929a5f6d1`.

Contrôles après push : aucun déploiement Vercel sur la branche ou le SHA ; aucun statut ni check GitHub Netlify/Vercel. La liste publique Netlify consultée après le push ne montre aucun nouveau déploiement ; le dernier publié reste `main@6307c2f`, ID `6b1d8812b5a1103a2ba30729`. L'inventaire privé des hooks et de la file complète Netlify reste inaccessible sans connexion. Ne pas confondre cette limite avec une preuve visuelle des réglages privés.

### Corrections et vérification en cours

La vue mobile était correcte : source, cadrage et alt concordent ; les empreintes SHA-256 des octets de la première vue avant/après le passage par les deux autres vues sont identiques (`e539a883…d8a9982`). Les trois vues ont des empreintes différentes et les quatre captures ont été inspectées. Le canvas par défaut variait après une capture pleine page ; avec `{willReadFrequently:true}`, ses pixels avant/après sont strictement identiques. Le test garde l'égalité stricte et l'exigence de trois vues distinctes, sans seuil de tolérance ni modification du rendu produit.

Pour le retour guide → modèle, un bootstrap statique dans le HTML public résout le lien lors du clic natif, avant React. La liste des cibles est fournie dans des attributs HTML échappés, limitée aux modèles publiés de la catégorie et à leurs routes connues. Le stockage navigateur ne fournit jamais directement une URL de destination. Le bootstrap mémorise aussi l'origine lors du clic sur le guide avant hydratation. Les liens restent de vrais `<a>` et les modifiers/clics auxiliaires restent natifs. Aucun paramètre ajouté aux URL, nouvelle requête Supabase, cookie, cache ou assouplissement CSP.

Le nouveau scénario bloque tous les bundles JS Next/React et parcourt fiche EN → guide EN → guide AR → retour à la fiche choisie. Le profil `playwright.workerd.config.ts` conserve toutes les assertions, le verrou localhost et un seul worker ; il borne chaque scénario à 420 s, les actions et les navigations à 120 s pour le simulateur local. Ce profil ne valide pas la latence de production. Les premières tentatives après redémarrage ont aussi montré des 404 Storage/optimiseur et des délais de navigation sous pression mémoire ; elles restent dans les journaux privés et ne sont pas comptées comme réussies.

Les trois contrôles ciblés ont passé en une exécution (36,3 s). La première suite complète a ensuite terminé à **65/66 en 15,4 minutes** : les deux régressions initiales passent, mais la saisie des conditions de commande enregistrait encore la valeur initiale `4` après une saisie de `6`. Un contrôle avec les bundles React bloqués a confirmé que ces champs restaient actifs sans leurs gestionnaires de saisie. Le hook `useSave` des éditeurs FAQ/conditions maintient maintenant le fieldset désactivé jusqu'au montage React. Le nouveau test vérifie l'indisponibilité avant hydratation, puis la conservation de `6`/`7` lors du changement de langue après montage ; le test métier existant conserve le contrôle de l'enregistrement et de la réimpression du devis. Aucun calcul, règle d'autorisation ou traitement serveur de ces réglages n'a changé.

Après cette première suite complète, les empreintes des statuts/configurations des **44 modèles préexistants** sont identiques, dont les 14 brouillons commerciaux. Cinq lignes fictives retirées supplémentaires viennent des tests. Les résultats de la reconstruction et de la nouvelle suite complète sont consignés ci-dessous après leur exécution.

Avec l'accord de Mohamed, les piles locales `benzart-catalogue-local` et `benzart-decor-v1` ont été arrêtées sans suppression de volumes. Recette et atelier conservés actifs. Les 14 brouillons commerciaux restent présents.

Après la perte de connexion aux outils et l'arrêt du moteur Docker, Docker et les deux piles nécessaires ont été remis en service, sans reset ni seed. Avec l'autorisation élargie de libérer la mémoire, sept conteneurs d'autres projets ont été arrêtés (liste privée dans `.local/cloudflare/paused-unused-containers.txt`), leurs volumes conservés, et le cache Linux de WSL libéré. Les navigateurs de connexion et les services de sécurité sont conservés ; seul le navigateur d'automatisation vide a été fermé. La tentative d'arrêt de MySQL80 n'avait pas les droits nécessaires et n'a pas modifié ce service. Auth, PostgreSQL et Storage des deux piles nécessaires sont revenus sains ; les horloges hôte/conteneur ont été comparées avant les tests TOTP.

Wrangler est encore non authentifié. Le ref fourni à nouveau par Mohamed, `payfkahfedzyojexgbck`, est celui du Live : il a été explicitement refusé pour la recette, sans aucune écriture. La recette hébergée attend toujours une identité Cloudflare/plan Free vérifiés et un projet Supabase distinct. Aucun Worker temporaire ni option payante n'a été activé.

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

### Historique des résultats de la première reprise locale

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
