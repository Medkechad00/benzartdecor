# Passe CPU Workers Free — 14 décembre 2026

Base : `a1c96d33909dd4279214a2394267bdc508d28ff2`, version hébergée `53f11b41-d721-4e1e-b2d1-86346af7a489`. Périmètre : les 11 anciens échecs, sans nouvelle campagne globale pendant le diagnostic. Aucun changement de plan, DNS, main, Live, SQL ou indexation.

## Mesure initiale bornée

Deux passages séquentiels, 22 requêtes, chacune identifiée par un en-tête technique et son CF-Ray. Les réponses sont toutes 200 pendant cette reprise ; cela n'efface pas les 11 réponses 503 et les dépassements CPU précédents. CPU reçu pour 17 des 22 traces, absence explicitement conservée pour les autres.

| Route | CPU passage 1 (ms) | CPU passage 2 (ms) |
|---|---:|---:|
| `/en/guides/custom-table-quote/` | 315 | 68 |
| `/en/coffee-tables/ronde-fumee/` | 147 | 69 |
| `/tables-basses/cadre-geometrique/` | 93 | 84 |
| `/ar/tawilat-qahwa/cadre-geometrique/` | indisponible | 61 |
| `/en/coffee-tables/riviere-fumee/` | indisponible | 84 |
| `/tables-a-manger/rive-transparente/` | 111 | indisponible |
| `/ar/tawilat-taam/rive-transparente/` | 66 | 78 |
| `/en/dining-tables/riviere-verte/` | 99 | indisponible |
| `/tables-a-manger/bords-naturels/` | 72 | indisponible |
| `/ar/tawilat-taam/bords-naturels/` | 80 | 84 |
| `/en/dining-tables/ronde-en-noyer/` | 60 | 90 |

`assets.run_worker_first=true` fait entrer toutes les requêtes dans le Worker. Les assets statiques peuvent être résolus par le middleware ; les pages HTML passent par le serveur Next. Le cache incrémental et le cache de tags OpenNext sont `dummy` : les pages pré-rendues ne sont pas servies depuis ce cache et le rendu recommence. La médiane des mesures disponibles au second passage est 84 ms, nettement au-dessus des 10 ms Free.

## Éligibilité aux assets et coût local

Les 11 pages existent dans le manifeste de pré-rendu, mais elles ont **toutes une revalidation à 60 secondes** et les tags mutables catalogue, contacts, témoignages, guides et conditions ; les fiches ont aussi le tag FAQ. Leur HTML ne peut pas être servi inconditionnellement comme un asset figé sans perdre les mises à jour, les retraits et la navigation actualisée. Cette voie n'est pas activée. Le cache Static Assets OpenNext est lui-même documenté en lecture seule sans revalidation.

Un profil workerd local isolé utilise les mêmes artefacts et seulement la clé anon de la recette distincte. Il refuse les méthodes autres que GET, les cookies et les jetons d'authentification entrants, ainsi que les chemins hors des 11 URL. Les compteurs de lectures ne journalisent ni paramètres, ni en-têtes, ni contenus. Les échantillons V8 locaux incluent des attentes I/O : ils servent à localiser les appels, pas à inventer des mesures CPU Cloudflare.

Les lectures réseau sont déjà dédupliquées : une lecture des modèles, contacts, témoignages et guides par rendu, plus conditions/FAQ selon la page. En revanche, le code transforme les corps des 18 traductions de guides pour construire une navigation qui utilise seulement leurs liens. Avant correction : 711 substitutions et 27 constructions de formatteur au premier guide ; 242 substitutions et 13–14 formatteurs sur les fiches.

## Correction ciblée

Le cache Next conserve des données publiques validées et les conditions avec leurs mêmes tags et durée ; une nouvelle clé évite de réinterpréter l'ancien format. Le développement des textes de conditions se fait seulement à la lecture du corps concerné. React `cache` partage ce résultat dans un rendu, pas entre les requêtes. Les formatteurs numériques réutilisés ne contiennent ni texte métier, ni données de session. Les lectures d'autorisation, le retrait des médias et les réponses privées ne sont pas changés.

Après correction locale : 13 substitutions sur le guide et 5 sur les fiches. Les 11 HTML pré-rendus conservent exactement titres, H1, canonical, hreflang et texte principal. Les tests ciblés vérifient aussi l'actualisation des délais et taux, la traduction arabe, l'absence de mutation d'un ancien rendu et la validation des documents publiés. Build Next, TypeScript et OpenNext complets réussis.

## Validation hébergée à consigner

Le nouveau mandat autorise un déploiement de recette **avant** push. Le candidat doit être commité, propre et audité, avec configuration workers.dev et Supabase de recette épinglés. La commande OpenNext officielle est utilisée directement pour cet essai ; le script habituel exigeant d'abord un SHA distant n'est pas assoupli. Aucun push tant que les résultats demandés ne passent pas.

Preuves de cette passe, ignorées par Git : `.local/cloudflare/cpu-pass/`, notamment `baseline-correlated.json`, `asset-eligibility.json`, profils locaux, comparaison sémantique et résultats hébergés. Les résultats finaux et le SHA effectivement déployé seront dans le bilan privé de cette même passe. Si le coût restant dépasse Free, ne pas réintroduire un cache public de réponses authentifiées ou de médias privés pour contourner la limite.

Références : [limites Workers](https://developers.cloudflare.com/workers/platform/limits/), [cache OpenNext](https://opennext.js.org/cloudflare/caching), [performance OpenNext](https://opennext.js.org/cloudflare/perf), guides de la version Next installée sur la mémorisation par rendu et `unstable_cache`.

## Résultat final : budget Free toujours insuffisant, arrêt de la passe

Code candidat commité localement : `36c7ec4f2466857bc712f044360fed3496cc96b5`. Il n'est pas poussé : la branche GitHub demeure à `a1c96d33909dd4279214a2394267bdc508d28ff2`. Le candidat reste uniquement sur le Worker de recette ; aucune promotion vers le Live.

Premier essai hébergé du correctif, version `4a1b8751-29d8-41dc-88c3-262918a04ba0` : **22/22 réponses 200** sur les 11 anciennes URL. CPU disponible pour les 11 premières et 5 secondes requêtes ; premier passage médiane 47 ms, plage 31–336 ms ; second passage médiane 37 ms, plage 27–49 ms. Les réponses mesurées sont toujours `x-nextjs-cache: MISS`. La médiane initiale de 84 ms portait sur 8 traces disponibles ; pour les **5 paires chaudes comparables**, les médianes sont 69 puis 37 ms. Ce gain n'est pas une validation du budget Free de 10 ms.

| URL initiale | CPU avant, chaud (ms) | CPU candidat, chaud (ms) |
|---|---:|---:|
| `/en/guides/custom-table-quote/` | 68 | 27 |
| `/en/coffee-tables/ronde-fumee/` | 69 | 35 |
| `/tables-basses/cadre-geometrique/` | 84 | indisponible |
| `/ar/tawilat-qahwa/cadre-geometrique/` | 61 | 45 |
| `/en/coffee-tables/riviere-fumee/` | 84 | indisponible |
| `/tables-a-manger/rive-transparente/` | indisponible | indisponible |
| `/ar/tawilat-taam/rive-transparente/` | 78 | 37 |
| `/en/dining-tables/riviere-verte/` | indisponible | indisponible |
| `/tables-a-manger/bords-naturels/` | indisponible | indisponible |
| `/ar/tawilat-taam/bords-naturels/` | 84 | indisponible |
| `/en/dining-tables/ronde-en-noyer/` | 90 | 49 |

Une deuxième version du **même code candidat**, `f63a8b11-558a-4c26-aa9a-efd3645b6539`, a été créée par reconditionnement officiel OpenNext `build --skipNextBuild`, puis audit et déploiement. Le timestamp d'initialisation compilé change : le premier passage commence après ce nouveau déploiement, sans requête applicative de préchauffage. Cela ne prétend pas contrôler l'état de toutes les machines/POP de Cloudflare. Chaque requête conserve son CF-Ray et son marqueur pour associer la trace disponible. Plusieurs POP peuvent répondre pendant les passages.

| Passage final | Requêtes | 200 | 500 | 503 | Traces disponibles | exceededCpu dans ces traces |
|---|---:|---:|---:|---:|---:|---:|
| Premier accès après redéploiement | 69 | 14 | 12 | 43 | 34 | 19 |
| Passage suivant, runtime réchauffé | 69 | 26 | 0 | 43 | 38 | 20 |

La trace finale contient 72 événements de cette version pour ces inventaires, **39 arrêts exceededCpu** à environ 9–10 ms et un maximum observé de 730 ms sur une requête tolérée en burst. Les traces absentes restent indisponibles, pas assimilées à un succès ou à zéro CPU. Des 500 AR signalent aussi `The default export is not a React Component` après les interruptions d'exécution. Les mêmes artefacts exécutés dans un nouveau workerd local servent en 200 trois routes témoins, dont deux AR, sans cette erreur ; aucune correction de composant ou assouplissement de sécurité n'est appliqué pour masquer cet état hébergé.

Les **8 groupes de parcours ont été rejoués après ce dernier déploiement : 3 réussites sur 8**. HTTPS/noindex, connexion TOTP et déconnexion passent. Le parcours éditorial rencontre un 500 ; les contrôles upload, fichiers invalides et retrait restent en échec/bloqués faute d'interface/photo disponible ; la demande arabe reste bloquée avec son action désactivée. Ces groupes ne sont pas déclarés validés. Le harnais conserve les huit résultats, puis rejette aussi un attendant de réponse d'upload lors de la fermeture du navigateur ; ce rejet ne transforme aucun échec en réussite. Les 8/8 de la passe précédente sur a1c96d3 ne sont pas reportés sur ce candidat.

Le coût dominant restant est le chemin de rendu Next/React et de conversion des réponses, réexécuté faute de cache incrémental, avec initialisation de ses modules sur le premier accès. Les requêtes d'inventaire sont des GET HTML seuls : ni upload ni transformation Images n'est impliqué. L'échantillonnage local situe 49 échantillons du contrôle fiche chaud dans le handler serveur OpenNext/Next contre un dans le middleware, sans convertir ces échantillons/attentes I/O en millisecondes CPU Cloudflare. Les cinq ou six lectures publiques Supabase restent réalisées ; le correctif élimine le développement inutile des corps de guides, pas ce rendu serveur.

### Compromis nécessaire pour rester Free

Il faut sortir le HTML public du rendu Next systématique : snapshots SSG servis comme assets, **avec publication liée à un build/déploiement** plutôt qu'une modification de la base visible immédiatement, ou un mécanisme de révision/invalidation cohérent à concevoir avant de servir ces snapshots. Le simple cache Static Assets en lecture seule ne préserve pas le contrat actuel. Les écrans atelier et opérations dynamiques doivent également être mesurés et, si nécessaire, alléger leur rendu/initialisation ; mettre leurs réponses ou leurs médias privés en cache public n'est pas une solution acceptable.

Ce compromis constitue un changement du processus de publication/architecture, pas un réglage CPU à augmenter sur Free. Il n'est pas activé dans cette passe. Aucun abonnement payant, second Worker, nouveau service de données ou cache public n'est provisionné. Supabase Auth/PostgreSQL/Storage restent en place, le Live et son indexation sont inchangés. **Arrêt sans push**, conformément au critère demandé.

Les fichiers de résultats corrélés sont `baseline-correlated.json`, `candidate-correlated.json`, `inventory-cold-correlated.json`, `inventory-hot-correlated.json`, `journeys-results.json` et `summary.json`, dans `.local/cloudflare/cpu-pass/`. Les profils et outils locaux de cette passe sont arrêtés.
