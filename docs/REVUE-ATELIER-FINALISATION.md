# Atelier : deux compositions documentaires

Révision locale du 4 décembre 2026. Périmètre : `WorkshopPage.tsx`, son nouveau CSS module et les documents design associés. La rédaction finale appartient à l’agent contenu ; la FAQ et ses réponses sont intégrées depuis le composant du parent.

## Décisions après essai

L’ouverture place le fil d’Ariane puis le H1 sur toute la grille. La photo des deux planches occupe ensuite deux tiers des colonnes, la note courte étant alignée en haut du tiers voisin. Après comparaison aux photographies sources, le cadre 4/5 essayé sur desktop a été remplacé par un carré focalisé à 50 % / 40 %. Les deux rives et leur intervalle restent lisibles ; une partie du cadre métallique est hors champ. Cela réduit cette photo d’environ 208 px de hauteur. Le mobile garde un 4/5. Aucun panoramique, centrage vertical ni min-height de section n’est employé.

Les blocs « Le dessin commence avec le noyer » et « Du bois au plateau fini » sont fusionnés en une étude de Rive transparente : ensemble et détail dans un rapport 1,6 / 1, sans texte sur les photos. Le détail est recadré à ×1,7 autour de la jonction noyer/résine. Sous les vues, une seule rangée rassemble le modèle, une observation et une phrase sur les variations, puis son lien. Au téléphone, les deux vues sont empilées à 12 px l’une de l’autre.

La scène de bois brut n’est pas présentée comme l’origine de Rive transparente. Les trois photos Benzart, toutes 960×1280, ont été inspectées : `public/photos/atelier.webp`, `supabase/demo/photos/rive-transparente.webp`, `supabase/demo/photos/rive-detail.webp`. Aucune photo de stock, image générée ou preuve client inventée.

## Mesures et recette

Commande : `node scripts/verify-workshop-finalisation.mjs`. Résultat : **PASS**, 12 cas, aucune erreur JavaScript. Routes FR `/atelier-et-commande/`, EN `/en/workshop-and-orders/`, AR `/ar/alwarsha-wattalab/` ; largeurs 1440, 768, 390 et 320 px. Les dernières captures ont été prises après stabilisation des fichiers partagés ; les interruptions HMR intermédiaires ne sont pas comptées comme validation.

| Contrôle | Résultat observé |
| --- | --- |
| Ouverture à 1440 px | Photo 830,5×830,5 px. Haut de la note aligné exactement au haut de la photo en FR, EN et AR. |
| Étude à 1440 px | Ensemble 781,6×586,2 px et détail 488,5×586,2 px ; écart des lignes de base : 0 px. |
| Mobile 390 px | Photo brute 350×437,5 px ; vues de la pièce 350×262,5 et 350×196,9 px, séparées de 12 px. |
| Reflow | Aucune largeur de document supérieure à la largeur du viewport, jusqu’à 320 px, dans les trois langues. |
| Images | Trois images chargées par page, sans ressource manquante. |
| Commande | Libellé explicite localisé ; clic sur le lien atteint l’ancre `#order`, présente dans la page. |
| Modèle | Lien Rive transparente localisé, destination répondant 200 dans les trois langues. |
| RTL | Photo principale à droite, note à gauche ; vue entière avant détail dans le sens de lecture ; noms latins isolés avec `bdi`. |

La hauteur totale FR passe de 5111 à 5191 px au desktop, en incluant la FAQ ajoutée par le lot d’achat ; au mobile, elle passe de 6341 à 5926 px. Cette mesure de page complète ne prétend pas isoler la seule réduction des compositions photographiques.

## Revue visuelle

| Dimension | État | Preuve ou limite |
| --- | --- | --- |
| Clarté de la tâche | Passe | Deux scènes, puis lien de commande et lien modèle explicites. |
| Hiérarchie et typographie | Passe | Fonts existantes conservées ; H1 desktop sur une ligne FR, titres jaunes par ligne ; textes FR/EN/AR inspectés. |
| Grille et espacement | Passe | Note alignée en haut, vues sur la même base, aucune hauteur minimale de section. |
| Visuels et authenticité | Passe | Trois sources Benzart inspectées, provenance brute distincte de la pièce finie. |
| Couleur et accessibilité | Paires de texte passent | Encre/papier 16,19:1 ; secondaire/papier 7,80:1 ; encre/jaune 11,01:1 ; focus/papier 6,62:1. Aucun overlay. Ce contrôle n’est pas une certification d’accessibilité exhaustive. |
| Responsive et interactions | Passe pour le périmètre testé | 12 cas sans overflow, ancre de commande et destinations modèle contrôlées ; captures RTL inspectées. |
| Cohérence et performance | Partiel | EditorialLink et Next Image conservés, source prioritaire puis images lazy, sizes proportionnés au détail agrandi. Pas de mesure CWV nouvelle. |

## Captures

| Vue | 1440 px | 390 px |
| --- | --- | --- |
| Avant, page complète | [Desktop](recette/atelier-finalisation/avant-1440.webp) | [Mobile](recette/atelier-finalisation/avant-390.webp) |
| Après, page complète FR | [Desktop](recette/atelier-finalisation/fr-apres-1440.webp) | [Mobile](recette/atelier-finalisation/fr-apres-390.webp) |
| Ouverture FR | [Desktop](recette/atelier-finalisation/fr-ouverture-1440.webp) | [Mobile](recette/atelier-finalisation/fr-ouverture-390.webp) |
| Rive transparente FR | [Desktop](recette/atelier-finalisation/fr-rive-1440.webp) | [Mobile](recette/atelier-finalisation/fr-rive-390.webp) |
| Après EN | [Desktop](recette/atelier-finalisation/en-apres-1440.webp) | [Mobile](recette/atelier-finalisation/en-apres-390.webp) |
| Après AR | [Desktop](recette/atelier-finalisation/ar-apres-1440.webp) | [Mobile](recette/atelier-finalisation/ar-apres-390.webp) |

[Relevés des 12 cas](recette/atelier-finalisation/verifications.json). Les captures d’ouverture et de détail EN/AR sont également dans ce dossier. Le build global, les guides, les FAQ et la vérification juridique sont couverts par la livraison du parent.
