# Benzart Decor · audit éditorial, sécurité, SEO et QA

Audit du 12 décembre 2026. **Décision : prêt pour validation avant publication**, pour le candidat local décrit ci-dessous. Les corrections de sécurité sont locales : cette décision ne certifie pas leur présence sur le Live.

Complément postérieur : le [relevé du candidat de preview](VALIDATION-CANDIDAT-PREVIEW.md) remplace les résultats agrégés ci-dessous pour la qualification du commit : 65 scénarios navigateur dans une seule exécution et 13 cas Node, option Netlify comprise. Le [plan Netlify](PREVIEW-NETLIFY-CANDIDAT.md) précise l'isolement, la répétition de migration et les contrôles restant hébergés.

## 1. Version et périmètre

- Worktree : `benzart-guides-articles/Benzart-Decor-Dossier`, branche `codex/guides-articles-lot-1`.
- SHA de départ : `6307c2faf81bf0d70f8a9ca08c68f81929a5f6d1`. Modifications locales non commitées ; aucun push ni déploiement.
- Recette : `http://127.0.0.1:3064`, API Supabase `59021`, PostgreSQL `59022`, Mailpit `59024`, projet `benzart-guides-articles`.
- `SITE_LIVE=false`, polices licenciées actives, purge prospects désactivée, messagerie exclusivement locale. Le build de production local utilise `.next` et `BENZART_COMPONENT_REVIEW=false` ; les premières vérifications en développement utilisaient le répertoire de revue. Tous deux conservent la direction visuelle approuvée.
- 20 migrations locales : de `202611260001` à `202612120001_active_admin_session`. La dernière corrige la révocation de session ; aucune migration distante appliquée.
- Versions installées conformes au lockfile : Next.js 16.4.6, React/React DOM 19.3.1, TypeScript 5.9.3, supabase-js 2.119.2. Le `node_modules` partagé contient aussi des paquets Motion non utilisés par ce lot ; ils n'ont pas été modifiés.

### Live observé, distinct du candidat

Le domaine [Live](https://benzartdecor.netlify.app) renvoie dans sa CSP `https://payfkahfedzyojexgbck.supabase.co`, projet **benzart-preprod**. Les huit lectures publiques de contrôle n'effectuent aucune écriture, connexion atelier ou scan actif. Le HTML de l'accueil et la liste de ses scripts sont identiques à ceux du [déploiement immuable observé](https://6b1d8812b5a1103a2ba30729--benzartdecor.netlify.app), identifiant `6b1d8812b5a1103a2ba30729`, associé à la version approuvée `6307c2f` dans les éléments de préparation.

Preuves privées : `.local/editorial-audit/live-passive.json`, `live-deployment-comparison.json` et `.local/preflight/target-proof.json`. La comparaison HTTP confirme le contenu servi ; aucun accès à l'API de gestion Netlify n'a été utilisé pendant cette passe pour certifier de nouveau son SHA Git.

**Le Live est actuellement désindexé** : `X-Robots-Tag: noindex, nofollow` sur les pages publiques et `Disallow: /` dans robots.txt. Cette configuration distante reste inchangée. Son éventuelle ouverture à l'indexation exige une décision séparée.

## 2. Intégration éditoriale

Le bloc FR/EN/AR de Mohamed est la référence. Une seule fiche guide devis porte les trois traductions et leurs SEO/slugs. Les cinq guides historiques, leurs quinze traductions et leurs routes sont conservés. La recette contient **6 guides et 18 traductions**.

L'import local relançable contrôle l'identité et les collisions, conserve les traductions déjà présentes et ne peut se connecter qu'à `59021` avec le site `3064`. Le test vérifie d'abord les trois brouillons : tables internes et médias protégés, projection publique vide, trois URL 404 et liens absents. Il publie ensuite successivement FR, EN et AR **dans cette recette seulement**, avec un, deux puis trois hreflang. Le guide reste publié localement pour permettre la relecture anonyme ; aucune fiche guide hébergée n'est créée pendant cet audit.

| Contenu | FR | EN | AR |
| --- | --- | --- | --- |
| Guide devis | `/guides/devis-table-sur-mesure/` | `/en/guides/custom-table-quote/` | `/ar/adilla/talab-ard-sier-tawila/` |
| Livraison | `/livraison/#access` | `/en/delivery/#access` | `/ar/tawsil/#access` |
| Rive transparente | `/tables-a-manger/rive-transparente/#plateau-en-photos` | `/en/dining-tables/rive-transparente/#plateau-en-photos` | `/ar/tawilat-taam/rive-transparente/#plateau-en-photos` |
| Ronde fumée | `/tables-basses/ronde-fumee/#devant-le-canape` | `/en/coffee-tables/ronde-fumee/#devant-le-canape` | `/ar/tawilat-qahwa/ronde-fumee/#devant-le-canape` |

Préfixer ces chemins par `http://127.0.0.1:3064`. Éditeur local : `/dashboard/guides/d8a01254-86c6-413c-813f-acd82ed2c9ea/?lang=fr` (ou `en`, `ar`).

Les ancres historiques Livraison `#preparation`, `#access`, `#delivery-access` restent valides. Les liens vers le nouveau guide dépendent de la publication de sa traduction active. Les conditions partagées fournissent le délai et l'acompte. L'exemple de Casablanca est explicitement fictif. Les sections produits ciblent les UUID commerciaux et réutilisent leur galerie/configurateur ; la préparation privée Rive transparente reste distincte.

## 3. Sécurité défensive

### Matrice des droits

« Refus » inclut une réponse interdite ou un jeu de lignes vide selon la ressource. Les autorisations sont contrôlées côté serveur et par SQL/RLS, sans se limiter à l'affichage du dashboard.

| Ressource / opération | Anonyme | Sans rôle | Atelier AAL1 | Admin AAL2, session active |
| --- | --- | --- | --- | --- |
| Pages, modèles, guides et photos publiés | Lecture | Lecture | Lecture | Lecture |
| Dashboard protégé | Redirection | Redirection | Redirection | Accès |
| API atelier | 401 | 403 | 403 | Autorisée |
| Modèles privés, guides internes et brouillons | Refus | Refus | Refus | Lecture/édition autorisée |
| Demandes, événements, devis brouillons et finalisés | Refus | Refus | Refus | Lecture et RPC prévues |
| Réécriture directe d'une demande ou d'un PDF finalisé | Refus | Refus | Refus | Refus |
| Galerie catalogue privée / inspiration rattachée | Refus | Refus | Refus | Lecture |
| Écriture directe dans les quatre buckets | Refus | Refus | Refus | Refus ; pipeline serveur requis |
| Temporaires et photos de témoignage non publiées via Storage direct | Refus | Refus | Refus | Refus ; proxy atelier autorisé selon le cas |
| Lecture de la file d'alertes | Refus | Refus | Refus | Lecture |
| Réclamation des tâches de traitement (`claim_alerts`) | Refus | Refus | Refus | Refus ; rôle worker seulement |
| Auto-attribution d'un rôle atelier | Refus | Refus | Refus | Refus |

La révocation du membre bloque les accès même avec une session Auth encore ouverte. La migration `202612120001` vérifie également la correspondance entre `session_id`, l'utilisateur et une session Auth non terminée. Le test conserve volontairement un JWT AAL2 non expiré : après déconnexion, API, RPC, RLS et Storage refusent l'accès et le refresh est impossible. Le délai `auth.sessions.not_after` est aussi testé. Les JWT expirés sont refusés par Auth, PostgREST et l'API.

Les rôles techniques restent séparés : intake reçoit les demandes et quotas ; worker réclame et termine les tâches prévues, sans lire les coordonnées clients. Les fonctions privilégiées ont un `search_path` fixé et des grants limités. Les projections publiques des guides et conditions retirent les brouillons et champs internes.

### Entrées, sessions, cache et traitements

- Origine obligatoire identique au site sur les écritures HTTP. JSON limité à 64 000 octets, y compris en lecture du flux ; JSON malformé refusé.
- Réservation limitée aux JPEG/PNG/WebP, 8 Mio ; décodage réel du format, refus du SVG et des images multipages, limite 25 mégapixels, deux décodeurs simultanés. Réencodage WebP, orientation corrigée, dimension maximale 1 800 px.
- Cookies atelier HttpOnly, SameSite Strict, Secure en HTTPS ; cookie de pré-authentification de cinq minutes, cookie d'accès borné par le JWT. Les réponses privées sont `private, no-store`, désindexées et non partagées en cache.
- CSP, `frame-ancestors 'none'`, `object-src 'none'`, `nosniff`, Referrer-Policy et X-Frame-Options vérifiés. La CSP garde `unsafe-inline` selon l'architecture actuelle ; un durcissement par nonce serait un chantier séparé.
- Quotas atomiques, séparation des identités, refus 429 avec `Retry-After` et absence de cache contrôlés localement. Les en-têtes génériques d'IP restent non fiables hors plateforme.
- Les demandes répétées conservent leur référence et ne créent pas une seconde tâche. La reprise après indisponibilité temporaire de la boîte locale et le second passage du worker sont testés. Le message contient uniquement la référence et l'URL privée du dossier. Ces essais ne constituent aucune preuve d'acceptation Resend ni de réception Gmail.
- La purge prospects reste désactivée. Les cas de rétention SQL utilisent des transactions annulées. Le nettoyage des fichiers temporaires prévu par le worker reste borné aux objets éligibles.

### Secrets et dépendances

Les clés et configurations réelles restent dans `.env.local` et `.local/`, ignorés par Git. La recherche vérifie les fichiers suivis et les nouveaux fichiers non ignorés, ainsi que l'absence des valeurs privées dans les bundles navigateur. Les captures du dashboard et les PDF fictifs restent dans les emplacements privés de test. `npm audit --json` ne signale aucune vulnérabilité connue au moment du contrôle. Ce constat ne garantit pas l'absence de toute vulnérabilité inconnue.

### Médias et préservation du catalogue

Les **23 empreintes SHA-256** correspondent à la copie de référence. Les **19 médias privés** sont refusés dans Storage anonyme et renvoient 404 sur le proxy public. Les **15 fiches privées** (14 modèles et préparation Rive transparente) restent absentes de la projection anonyme. Les deux configurations commerciales et leurs offres de **17 000 MAD** et **7 000 MAD** restent identiques. Les brouillons ne sont pas publiés pour faire fonctionner les tests historiques ; ceux-ci utilisent leurs propres fixtures fictives et les retirent ensuite.

La comparaison finale conserve les champs métier des 17 modèles d'origine, des cinq guides historiques et de leurs quinze traductions, des placements, conditions et réglages. Les seuls écarts techniques relevés sont les deux dates locales `published_at` de la réplication et les cinq dates `saved_at` après restauration des sélections catalogue ; les sélections elles-mêmes sont identiques. La pile contient aussi quinze modèles fictifs retirés issus des tests : ils ne doivent pas être comptés parmi les quatorze brouillons commerciaux. L'import éditorial relancé crée **zéro** traduction supplémentaire et garde les corrections existantes.

Les tests de retrait exigent le refus immédiat des médias privés. Pour le HTML et le sitemap pré-rendus, les tests attendent une convergence bornée à deux secondes après l'invalidation ; cela ne constitue pas une garantie de purge instantanée des caches CDN du site hébergé.

## 4. SEO technique et éditorial

| Contrôle HTML du candidat de recette | FR | EN | AR |
| --- | --- | --- | --- |
| URL publiques inventoriées | 18 | 18 | 18 |
| Réponses 200 | 18 | 18 | 18 |
| Canonical, titre, description, H1 unique, OG titre | Conformes | Conformes | Conformes |
| Hreflang réciproques et `lang` | Conformes | Conformes | Conformes |
| Direction de lecture | LTR | LTR | RTL |
| Écarts avec le sitemap | 0 | 0 | 0 |
| Liens internes cassés / ancres manquantes dans l'inventaire | 0 | 0 | 0 |

Les 54 URL couvrent les accueils, deux collections, deux produits publiés, six guides, atelier, livraison, projet, contact et pages juridiques. Avec zéro témoignage publié, les pages Réalisations sont des 404 attendues. Les six anciennes URL de guides redirigent en 308 vers leur route locale conservée ; la normalisation du slash final est vérifiée dans les trois langues. Les trois 404 de contrôle renvoient leur langue attendue.

Le sitemap exclut dashboard, aperçus et brouillons. La recette reste désindexée. Les nouvelles sections ne créent aucune URL canonique supplémentaire. Les liens Guide devis → Projet, Livraison `#access` et guides de dimensions restent dans la langue active. Le guide a ses trois titres SEO, descriptions et slugs approuvés.

Le relevé HTTP ne détecte pas de JSON-LD sur ces pages : aucune donnée structurée présente ne peut être déclarée validée. Des données Article/Product ou une image Open Graph dédiée seraient des améliorations SEO distinctes à valider, sans ajout automatique dans ce lot. Les métadonnées de partage textuelles et les images du contenu sont contrôlées.

Preuves : `.local/editorial-audit/seo-http.json` (inventaire, tailles HTML hors ressources, liens et ancres), `live-passive.json` (indexation Live). Les mesures LCP/CLS de laboratoire et leur profil, lorsqu'exécutées, figurent dans les résultats complémentaires ; aucune donnée terrain n'est disponible.

## 5. QA FR/EN/AR

Les quatre contenus ont été ouverts avec JavaScript actif à 390 et 1 440 px (24 captures), avec contrôle de débordement, images, liens, canonical/hreflang et clavier. Livraison et les deux sections produits passent aussi à 768 px. La passe publique couvre six familles de pages dans les trois langues à 390/768/1 440 px ; le parcours HTML ajoute 320/820/1 024 px sur les pages clés.

Les neuf scénarios de navbar vérifient descente, arrêt, petit mouvement, remontée, focus, langue, menu mobile, focus piégé et réduit-motion. Les sommaires juridiques et leurs cibles restent visibles sous la navbar. Le formulaire est dans le flux à 1 440 × 500 px et sticky seulement lorsque sa hauteur le permet ; champs invalides et bouton restent accessibles.

Les deux offres commerciales sont testées dans les trois langues sur mobile et ordinateur. La destination hors Maroc supprime le montant de Ronde fumée, reste sur devis et persiste au changement de langue. La langue et le téléphone ne changent pas la destination. Les liens WhatsApp sont décodés ou interceptés localement, sans message envoyé.

Les parcours devis vérifient le montant vide sur devis, la livraison inconnue distincte de 0 MAD, l'acompte à 50 %, le conflit d'édition et la réimpression inchangée de V1 après V2. Le PDF arabe est réellement généré puis rendu avec Poppler : chiffres, MAD, cotes et pourcentage sont isolés pour conserver leur ordre visuel. Le premier rendu avait révélé une inversion corrigée dans `PrintableQuote`.

### Captures

- Éditorial : `.local/editorial-audit/{quote,delivery,rive,ronde}-{fr,en,ar}-{390,1440}.png`.
- Pages et sections publiques : `docs/recette/ui-public/after/` ; ces captures publiques sont ignorées par Git selon les règles du dépôt.
- Séquences de scroll : `docs/recette/ui-public/scroll-{fr,en,ar}-{390,768,1440}/`, de `01-top.png` à l'état menu/langue.
- PDF arabe privé : `.local/editorial-audit/devis-ar.pdf` et son rendu PNG ; PDF et captures atelier complémentaires dans `test-results/`.

Les douze rendus de sections à 1 440 px ont également été inspectés visuellement : `.local/editorial-audit/section-{quote,delivery,rive,ronde}-{fr,en,ar}.png`. Les photos validées, l'ordre RTL, les groupes de dimensions et les liens sont lisibles ; la largeur de lecture des longs paragraphes du guide est conservée.

| Capture de section à ouvrir localement | FR | EN | AR |
| --- | --- | --- | --- |
| Guide devis | [FR](../.local/editorial-audit/section-quote-fr.png) | [EN](../.local/editorial-audit/section-quote-en.png) | [AR](../.local/editorial-audit/section-quote-ar.png) |
| Livraison | [FR](../.local/editorial-audit/section-delivery-fr.png) | [EN](../.local/editorial-audit/section-delivery-en.png) | [AR](../.local/editorial-audit/section-delivery-ar.png) |
| Rive transparente | [FR](../.local/editorial-audit/section-rive-fr.png) | [EN](../.local/editorial-audit/section-rive-en.png) | [AR](../.local/editorial-audit/section-rive-ar.png) |
| Ronde fumée | [FR](../.local/editorial-audit/section-ronde-fr.png) | [EN](../.local/editorial-audit/section-ronde-en.png) | [AR](../.local/editorial-audit/section-ronde-ar.png) |

## 6. Anomalies et corrections

| ID | Gravité / nature | Observation et impact | Correction et vérification |
| --- | --- | --- | --- |
| S01 | Élevée, autorisation | Après déconnexion, un JWT encore valide gardait les droits RLS directs alors que l'API répondait 401. | Session Auth active exigée dans `is_admin` ; test de replay SQL/RPC/Storage, refresh et échéance de session. Migration locale uniquement. |
| S02 | Moyenne, disponibilité | L'identité réseau ne reconnaissait que Vercel ; Netlify partageait le quota d'adresse inconnue. | En-tête Netlify de plateforme et variables runtime prises en compte ; tests unitaires et simulation HTTP bornée. Validation de l'environnement Functions à refaire après déploiement autorisé. |
| Q01 | Moyenne, RTL PDF | Ordre visuel des cotes et de MAD ambigu dans le PDF arabe. | Isolation bidirectionnelle des groupes numériques, montants et noms latins ; régénération et contrôle visuel. |
| SEO01 | Faible, métadonnées | Le gabarit ajoutait une seconde marque aux titres SEO complets, y compris en arabe. | Titres complets conservés comme titres absolus ; assertion sur les trois titres approuvés et nouvelle passe des métadonnées. |
| C01 | Faible, recette éditoriale | Exemples locaux de témoignages signalés seulement dans la carte. | Mention explicite hors carte, limitée aux exemples de recette. Aucun témoignage fictif activé sur le Live. |
| T01 | Défauts des tests | Slugs/UUID et prix de démonstration supposés identiques au catalogue commercial ; compteur fixé à six guides. | Fixtures propres, conservation des publications et brouillons, compteurs et paramètres vérifiés selon les données présentes. |
| T02 | Défauts des tests | Anciens composants, libellés, balises AVIF et position de description supposés. | Sélecteurs du composant actuel, attente des images lazy, prix comparés à la configuration et tests dédiés des offres validées. |
| T03 | Défauts des tests | Ports et conteneur d'une ancienne pile codés en dur. | Ressources issues de `localStack`, URL Playwright locale et nettoyage limité aux fixtures. |
| E01 | Environnement | Disque descendu sous 15 Mo ; première suite interrompue. | Espace libéré par Mohamed, cache webpack persistant désactivable uniquement pour l'audit local. Aucun effacement des sauvegardes/médias. |
| E02 | Environnement | Démarrage de la seconde pile pendant des contrôles : délais SQL transitoires. | Pile de restauration arrêtée pendant les tests navigateur ; scénarios concernés rejoués isolément. |

La validation de la session s'appuie sur le mécanisme documenté par [Supabase](https://supabase.com/docs/guides/auth/sessions). La distinction entre variables de build et de Functions vient de la [documentation Netlify](https://docs.netlify.com/build/functions/environment-variables/). Les en-têtes d'IP non garantis par la plateforme ne sont pas acceptés.

## 7. Exécution et décision finale

### Commandes et résultats

| Vérification exécutée | Résultat observé | Preuve locale privée |
| --- | --- | --- |
| `npm run build` final, recette désindexée | Réussi ; compilation 35,2 s, TypeScript 9,0 s, génération statique terminée | `.local/editorial-audit/build-final.log` |
| `npm run typecheck` | Réussi, aucune erreur | `typecheck-final.log` |
| `npm test` | 13 cas : 12 réussis, 1 optionnel ignoré par défaut, 0 échec | `node-tests-final.log` |
| Cas HTTP optionnel des quotas, activé en simulation Netlify locale | 1 réussi ; les **13 cas Node distincts** ont donc été exécutés avec succès | `quota-full-http.log` |
| Suite Playwright complète puis reprises ciblées | **65 scénarios distincts validés**, aucun restant ignoré ; voir détail des reprises ci-dessous | `playwright-final.log`, `playwright-rechecks*.log` |
| Dernière reprise après correction des titres : `editorial-lot` et `seo-trilingue` | **9/9 réussis**, 3,2 min ; brouillon/publication progressive, 12 rendus, 24 captures et métadonnées | `playwright-seo-final.log` |
| `node tests/production-catalogue.mjs --temoignages` | Réussi en simulation locale Live sur 3105 ; catalogue, témoignage, médias et retrait | `production-catalogue.log` |
| `node tests/production-migration.mjs` | Réussi en simulation locale Live : brouillon, publication partielle FR/EN, ajout AR, retrait ; routes, médias, langues, indexation | `production-migration.log` |
| `npm run test:capacite`, simulation Netlify | 6 profils sur 7 réussis au premier passage ; froid 1 964 ms > budget 1 800 ms, sans erreur HTTP | `capacity.log`, `.local/capacity.json` |
| Recontrôle unique du profil froid après build final, sans autre audit actif | **Réussi : p95 1 376 ms**, budget inchangé 1 800 ms ; quatre réponses 200 à 2 req/s dans un nouveau processus | `cold-final.json` |
| `npm run test:restauration`, seconde pile locale 59121 | Réussi : **22 tables, 34 empreintes de fichiers**, 20 migrations, reconnexion atelier avec TOTP ; 22,924 s | `restoration.log` |
| `npm run test:mobile -- .local/editorial-audit/mobile.json` | Trois mesures locales détaillées ci-dessous | `mobile.json` |
| Inventaire HTTP et sitemap FR/EN/AR | **54/54 URL 200**, 18 par langue, aucun écart de sitemap, lien cassé ou ancre manquante ; 9 redirections 308 et 3 erreurs 404 attendues | `seo-http.json` |
| Empreintes et refus anonyme des médias du lot | **23/23 empreintes**, 19 médias privés et 15 fiches privées protégés | `private-media.json` |
| Recherche dans les fichiers suivis et nouveaux non ignorés | **371 fichiers**, aucune clé détectée ; `.env.local` et preuves privées ignorées | `tracked-scan.json` |
| `npm audit --json` et `git diff --check` | 0 vulnérabilité connue ; aucun défaut d'espacement Git | `npm-audit.json` et sortie de commande |

La suite navigateur complète a initialement donné **47 succès et 18 échecs**. Les reprises après correction ont donné successivement **13/18**, **3/5**, **1/2**, puis **1/1**. Les 65 scénarios sont ainsi couverts avec succès, mais ce résultat n'est **pas une exécution complète unique sans échec**. Les défauts de tests et incidents d'environnement sont distingués dans les lignes T01–T03 et E01–E02. La dernière reprise de neuf scénarios couvre les modifications finales de métadonnées. Les contrôles SQL/RLS et Storage s'exécutent dans les tests Node ; aucun script lint séparé n'est défini dans `package.json`.

La capacité à chaud passe aux profils 5, 20 et 50 req/s, avec p95 de 27, 32 et 30 ms ; les 60 estimations ont un p95 de 93 ms. La pointe des confirmations donne quatre refus 429 attendus, sans erreur 5xx. Vingt-cinq demandes fictives uniques et six répétitions idempotentes sont vérifiées en base. Il s'agit du profil court documenté, pas de `--complet` ni d'une mesure de capacité de l'hébergement.

La restauration utilise une pile distincte `benzart-editorial-restore`, sans worker actif ; ses six conteneurs ont été arrêtés après vérification, ses données conservées. Les 34 fichiers restaurés incluent les fixtures de tests ; les 23 médias du catalogue de référence font l'objet d'un contrôle distinct.

### Mesures de laboratoire et messagerie

La fiche Ronde fumée a été mesurée dans Chrome 158.0.8127.108 à 390 × 844 px, DPR 2, CPU ralenti ×4, latence 80 ms, téléchargement 1,6 Mbit/s et envoi 750 kbit/s. Cache navigateur désactivé ; un passage préalable de chauffe serveur/images exclu, puis trois passages mesurés. LCP : **1 868 / 1 896 / 1 860 ms**, médiane **1 868 ms**. CLS : **0,0090 / 0,0090 / 0,0137**. TTFB : 87 / 83 / 83 ms ; image principale transférée : 55 732 octets. Ces résultats locaux ne remplacent aucune donnée terrain, réseau mobile réel ou mesure CDN.

Mailpit reçoit une seule alerte pour la référence fictive `BD-798CAF3F2C0541`, avec uniquement référence et lien privé vers le Bureau ; le second passage du worker n'en renvoie aucune. L'échec temporaire et la reprise sont aussi testés. Aucun appel Resend, aucun envoi Gmail et aucune purge réelle n'ont été effectués pendant cet audit.

### Fichiers modifiés

- Contenus et rendu : `lib/quote-guide-copy.json`, `lib/public-page-copy.ts`, `lib/product-detail-copy.ts`, `lib/editorial-pages-copy.ts`, `lib/guide-content.ts`, `lib/meta.ts`, `components/Delivery.tsx`, `EditorialGuide.tsx`, `ModelStory.tsx`, `QuoteGuideLink.tsx`, `Product.tsx`, `ProductPage.tsx`, `ClientStories.tsx`, `PrintableQuote.tsx`, `app/public-ui.css`, `app/dashboard/(prive)/guides/editor.tsx`.
- Sécurité : `lib/http.ts`, `lib/request-network.mjs`, `supabase/migrations/202612120001_active_admin_session.sql`.
- Recette isolée et import : `supabase/config.toml`, `next.config.ts`, `playwright.config.ts`, `scripts/import-quote-guide-local.mjs`, `scripts/capacity.mjs`, `scripts/mobile-metrics.mjs`.
- Tests : fixtures catalogue, nouvelles suites éditoriales/offres/session/validation/liens/réseau, suites Node permissions et quotas, suites navigateur et profils de simulation production adaptés au catalogue courant. La liste exhaustive est disponible avec `git status --short` dans ce worktree.
- Documentation : ce rapport et `docs/PREPARATION-GUIDES-ARTICLES-LOT-1.md`. Aucun changement de dépendance ni de lockfile.

### Limites et étapes suivantes

Le candidat est **prêt pour la relecture locale avant publication**. Aucun défaut reproductible élevé ou moyen ne reste ouvert dans le périmètre testé. Le Live conserve sa version et sa configuration d'indexation ; les corrections S01/S02/Q01 n'y sont pas encore appliquées. Aucun test d'exploitation ni compte de test n'a été utilisé contre lui.

Le guide est publié **uniquement en recette** pour la revue anonyme. Cette passe ne crée aucun brouillon dans le dashboard hébergé et ne vérifie pas son éditeur avec un compte atelier distant : les écritures et tests actifs distants sont exclus par la dernière consigne. Le guide hébergé, le transfert distant, la migration, le push, le redéploiement et la publication restent des étapes séparées.

Après autorisation d'un futur déploiement : appliquer et vérifier la migration de révocation, confirmer l'identité réseau réellement fournie aux Functions Netlify, refaire les parcours atelier avec TOTP et le retrait des médias/caches CDN, vérifier canonical/hreflang et conservation des liens publics, puis décider séparément de l'indexation du Live. La délivrabilité Resend/Gmail et les données de performance terrain restent non vérifiées par cet audit local.
