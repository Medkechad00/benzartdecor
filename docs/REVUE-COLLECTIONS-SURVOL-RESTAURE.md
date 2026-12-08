# Collections à survol et sous-titre des témoignages

Retouche locale du 4 décembre 2026, limitée à ces deux sections de l’accueil.

## Collections

Les styles de l’index à survol étaient toujours présents dans `app/home-composition.css` : corps 46,8 px et graisse 700 à 1440 px en FR/EN, espacement de 48 px entre les liens et flèches de 22,4 px à l’autre extrémité. Ils sont réutilisés. Le titre et son introduction occupent désormais la partie supérieure de la colonne des liens. La photo partage toute la hauteur de cette colonne. À 1440 px, les écarts mesurés entre le haut du H2 et celui de la photo, puis entre le bas du dernier lien et celui de la photo sont de **0 px**, dans les trois langues.

Deux photos seulement : Rive transparente avec ses chaises par défaut, Ronde fumée dans son salon au survol ou au focus du lien Tables basses. Le cadre reste stable. Le composant de carrousel n’est plus monté : aucune rotation automatique ni commande de galerie. Les liens restent des liens HTML directs. À 390 px, ils suivent le cadre photo et ouvrent leur collection dès le premier appui. Le sens RTL et les flèches arabes sont conservés.

## Témoignages

Le sous-titre précédent a été retrouvé dans `lib/component-review-copy.json` et réutilisé en FR, EN et AR. En français : « Voyez comment chaque table prend place dans la pièce et lisez ce que ses propriétaires en disent. » Aucun libellé « Exemple de mise en page » n’est rendu. Les attributions « Client fictif » et leurs traductions restent visibles en prévisualisation.

La structure de la carte et la navigation manuelle n’ont pas changé. Les trois avis ont été parcourus, dont le plus long, Bords naturels. La citation reste alignée en haut de la photo sur desktop ; les commandes restent dans la carte, 12 px au-dessus de son bord inférieur. Sur mobile, la citation et l’attribution restent intégralement lisibles.

## Vérifications

- `npm run typecheck` : réussi.
- `npm run build` : réussi.
- `node scripts/verify-home-hover-restoration.mjs` : réussi pour FR/EN/AR à 1440 et 390 px ; alignements, deux états au survol, navigation au clavier, cadre stable, six destinations localisées testées par un clic ou un appui unique, réponses 200, sous-titres et navigation des trois avis. Aucune erreur JavaScript.
- Captures desktop reprises avec la section entièrement visible avant le survol pour conserver le bon état pendant la capture. Les deux états photographiques ont été inspectés, ainsi que les captures mobiles et le RTL.
- Aucun changement de routes, de métadonnées ou de publication. Les exemples restent limités à la prévisualisation locale.

[Relevés détaillés](recette/collections-survol-restaure/verifications.json)

## Captures

| Section | 1440 px | 390 px |
| --- | --- | --- |
| Collections, salle à manger | [Desktop](recette/collections-survol-restaure/fr-collections-1440.webp) | [Mobile](recette/collections-survol-restaure/fr-collections-390.webp) |
| Collections, salon au survol | [Desktop](recette/collections-survol-restaure/fr-collections-coffee-1440.webp) | — |
| Témoignages, avis le plus long | [Desktop](recette/collections-survol-restaure/fr-temoignages-1440.webp) | [Mobile](recette/collections-survol-restaure/fr-temoignages-390.webp) |

Les captures EN et AR aux deux largeurs sont enregistrées dans le même dossier.
