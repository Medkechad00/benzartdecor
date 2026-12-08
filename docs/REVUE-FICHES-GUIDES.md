# Fiches et guides · Revue locale des 7 et 8 décembre 2026

Les captures principales ont été prises dans Chrome en navigation anonyme avec JavaScript actif, à 390 × 844 et à 1 440 × 900. Le [site de revue](http://127.0.0.1:3010/) lit Supabase local sur le port 55421.

## Pages publiques

| Page | FR | EN | AR |
| --- | --- | --- | --- |
| Rive transparente | [FR](http://127.0.0.1:3010/tables-a-manger/rive-transparente/) | [EN](http://127.0.0.1:3010/en/dining-tables/rive-transparente/) | [AR](http://127.0.0.1:3010/ar/tawilat-taam/rive-transparente/) |
| Ronde fumée | [FR](http://127.0.0.1:3010/tables-basses/ronde-fumee/) | [EN](http://127.0.0.1:3010/en/coffee-tables/ronde-fumee/) | [AR](http://127.0.0.1:3010/ar/tawilat-qahwa/ronde-fumee/) |
| Budget | [FR](http://127.0.0.1:3010/guides/prix-table-noyer/) | [EN](http://127.0.0.1:3010/en/guides/walnut-table-budget/) | [AR](http://127.0.0.1:3010/ar/adilla/taklifat-tawila/) |
| Dimensions repas | [FR](http://127.0.0.1:3010/guides/dimensions-table-a-manger/) | [EN](http://127.0.0.1:3010/en/guides/dining-table-dimensions/) | [AR](http://127.0.0.1:3010/ar/adilla/maqasat/) |
| Dimensions table basse | [FR](http://127.0.0.1:3010/guides/dimensions-table-basse/) | [EN](http://127.0.0.1:3010/en/guides/coffee-table-dimensions/) | [AR](http://127.0.0.1:3010/ar/adilla/maqasat-tawilat-qahwa/) |
| Noyer ou résine | [FR](http://127.0.0.1:3010/guides/noyer-naturel-ou-resine/) | [EN](http://127.0.0.1:3010/en/guides/walnut-or-resin/) | [AR](http://127.0.0.1:3010/ar/adilla/jawz-aw-ratinj/) |
| Commander depuis l’étranger | [FR](http://127.0.0.1:3010/guides/commander-depuis-etranger/) | [EN](http://127.0.0.1:3010/en/guides/order-from-abroad/) | [AR](http://127.0.0.1:3010/ar/adilla/talab-min-alkharij/) |

[Édition de Rive transparente](http://127.0.0.1:3010/dashboard/catalogue/e6a09852-d95d-48ee-a55a-43bb0d6051d9/) · [Édition de Ronde fumée](http://127.0.0.1:3010/dashboard/catalogue/4bd7b8f1-7839-430d-ac75-ace4b66e8ab7/) · [Édition des guides](http://127.0.0.1:3010/dashboard/guides/)

## Captures publiques

| Page | Largeur | Avant | Après |
| --- | --- | --- | --- |
| Rive transparente | 390 px | [Avant](../.local/detail-pages/avant/rive-390.png) | [Après](../.local/detail-pages/apres/rive-fr-390.webp) |
| Rive transparente | 1 440 px | [Avant](../.local/detail-pages/avant/rive-1440.png) | [Après](../.local/detail-pages/apres/rive-fr-1440.webp) |
| Budget | 390 px | [Avant](../.local/detail-pages/avant/budget-390.png) | [Après](../.local/detail-pages/apres/budget-fr-390.webp) |
| Budget | 1 440 px | [Avant](../.local/detail-pages/avant/budget-1440.png) | [Après](../.local/detail-pages/apres/budget-fr-1440.webp) |
| Ronde fumée | 390 / 1 440 px | | [Mobile](../.local/detail-pages/apres/ronde-fr-390.webp) · [Ordinateur](../.local/detail-pages/apres/ronde-fr-1440.webp) |
| Noyer ou résine, arabe | 390 / 1 440 px | | [Mobile](../.local/detail-pages/apres/wood-ar-390.webp) · [Ordinateur](../.local/detail-pages/apres/wood-ar-1440.webp) |
| Dimensions table basse, une photo | 390 / 1 440 px | | [Mobile](../.local/detail-pages/apres/coffee-fr-390.webp) · [Ordinateur](../.local/detail-pages/apres/coffee-fr-1440.webp) |
| Ronde fumée, arabe | 390 / 1 440 px | | [Mobile](../.local/detail-pages/apres/ronde-ar-390-ecran.webp) · [Ordinateur](../.local/detail-pages/apres/ronde-ar-1440-ecran.webp) |

Les captures après masquent l’indicateur de développement de Next.js. Les captures avant reprennent les prises d’origine.

## Gabarits et contenu

- La photo occupe environ sept colonnes sur douze sur ordinateur. À 390 px, les mesures suivent la photo et sa rangée de miniatures quand elle existe. Ronde fumée conserve son unique photo, recadrée pour laisser voir le plateau et les pieds.
- Les libellés, les choix et le montant sont réunis. Les caractéristiques fixes sont lisibles dans la configuration. Le lien de dimensions et les conditions de l’atelier suivent la demande. Les montants affichés viennent du calcul existant.
- Les guides ouvrent sur une action concrète. Les chapitres de texte utilisent une mesure de lecture de 65 ch. Les visuels comparatifs utilisent deux colonnes sur ordinateur, et le détail du noyer figure auprès du texte qui décrit la jonction. Le guide consacré à la commande depuis l’étranger s’ouvre sur la destination de livraison.
- Les quinze traductions locales utilisent les champs du dashboard. L’éditeur permet de sélectionner un modèle publié pour afficher ses cotes et son prix de départ, et de placer la photo d’article dans une section. Le guide Budget reprend la photo de Rive transparente à 220 × 85 × 75 cm, avec piètement métal et prix de départ de 17 000 MAD, livraison comprise. La comparaison utilise ses liens et paramètres existants. L’exemple du guide table basse reprend Ø 70 cm × H 47 cm.
- Le titre visible de Budget est complet. Son titre SEO antérieur reste celui enregistré dans le champ SEO. Les slugs, les ancres, les canoniques et les alternatives restent rattachés aux versions publiées. La copie et les photos des brouillons sont accessibles dans les aperçus privés.

## Parcours avec JavaScript actif

| Parcours local | Résultat |
| --- | --- |
| Rive transparente, 85 → 86 → 85 cm | Le prix de départ de 17 000 MAD revient au format de référence avec piètement métal. À 86 cm ou avec le bois, la fiche affiche « Sur devis ». Le champ vide laisse préparer une demande sur devis. Un champ invalide ou un calcul en cours retire l’ancien montant. |
| Galerie Rive transparente | Vue de trois quarts, vue dans l’axe et détail vérifiés au toucher, puis avec Tab et Espace. |
| Ronde fumée, Maroc → hors Maroc | « Sur devis » remplace l’estimation. Le message du lien WhatsApp reprend la destination et les cotes, avec un montant uniquement pour l’offre applicable. |
| Guide de dimensions | Le changement du FR à l’EN et « Resume my configuration » ramènent vers la fiche anglaise avec Ø 72 cm, H 50 cm et la destination hors Maroc. |
| Rive, Marrakech | Le dossier et le devis reprennent 220 × 85 × 75 cm, le métal et l’estimation de départ de 17 000 MAD, livraison comprise. |
| Ronde, Marrakech | Le dossier et le devis reprennent Ø 70 cm, H 47 cm, Maroc et 7 000 MAD, livraison au Maroc comprise. |
| Ronde, Paris | Le dossier et le devis reprennent Ø 70 cm, H 47 cm et hors Maroc. L’estimation est « Sur devis », avec un montant vide. |
| Aperçus privés | L’aperçu produit AR charge le média privé pour l’atelier et désactive l’envoi. Le brouillon de guide demeure distinct du contenu public et affiche l’exemple du modèle choisi. Les aperçus sont désindexés et protégés par l’authentification. |

Les trois demandes de ce passage ont été supprimées par leurs identifiants. Les dossiers préexistants ont été conservés. La vérification de WhatsApp a porté sur le texte préparé dans le lien.

## Vérification technique

Les 42 rendus, soit sept pages en trois langues et à deux largeurs, répondent en 200. Chaque rendu a un H1 unique, une canonical locale et des alternatives FR, EN et AR réciproques. Les images présentes chargent, le contenu ne déborde pas horizontalement et les réponses locales portent l’en-tête de désindexation. Le sitemap et les paramètres de la comparaison Budget ont été contrôlés. L’ancienne fiche de démonstration Ronde fumée répond 404. [Mesures détaillées](../.local/detail-pages/apres/verification.json)

| Commande | Résultat |
| --- | --- |
| `npm run build` | Compilation optimisée et génération des pages réussies. |
| `npm run typecheck` | Terminé avec le code de sortie 0. |
| `npm test` | 4 tests réussis sur le site local démarré au port 3000. |
| `npm run test:e2e -- tests/browser/guides-dashboard.spec.mjs` | 2 tests réussis au port 3010, avec `GUIDE_TEST_URL` pointant sur ce site. |
| `npm run test:e2e -- tests/browser/fiche.spec.mjs tests/browser/devis-dashboard.spec.mjs` | 6 tests réussis sur le build local, dont la galerie, la reprise de configuration et les devis. |
| `npm run test:mobile -- .local/detail-pages/mobile.json` | Sur Ronde fumée à 390 px, LCP médian de 1,86 s et CLS de 0,020. [Mesures des trois navigations](../.local/detail-pages/mobile.json) |
| `node .local/detail-pages/visiter.mjs` | 42 rendus publics en Chrome. |
| `node .local/detail-pages/parcours.mjs` | Trois demandes vérifiées dans le dashboard et le devis, puis supprimées. |
| `node .local/detail-pages/editeur.mjs` | Choix du modèle dans l’éditeur, brouillon, aperçu privé et publication EN vérifiés. |
