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
