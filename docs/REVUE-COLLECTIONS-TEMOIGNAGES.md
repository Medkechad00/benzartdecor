# Benzart Decor · Collections et « Nos tables, chez vous »

4 décembre 2026 · [Prévisualisation locale](http://127.0.0.1:3010/)

## Collections

Deux liens `EditorialLink` restent sur le même axe que le titre et l’introduction, puis une galerie unique occupe la largeur du conteneur. Les liens restent des ancres HTML indépendantes de la photo, avec retour à la ligne autorisé.

La rotation ouvre sur Ronde fumée devant le canapé, puis alterne Bords naturels avec ses chaises, Rivière fumée devant le canapé et une vue de face de Rive transparente. Le cadrage de trois quarts du Hero n’est pas repris. Le cadre desktop en 4:3 conserve le canapé comme repère d’échelle ; le téléphone utilise un cadre 4:5.

Chaque vue reste environ cinq secondes. Fondu CSS de 250 ms sur l’opacité, sans changement de dimensions ; la photo précédente reste sous la suivante pour éviter un éclaircissement du fond pendant le fondu. La lecture démarre lorsque la galerie entre dans le champ et se suspend hors champ ou lorsque l’onglet est masqué.

Commande pause/reprise, navigation manuelle par flèches, suspension lorsque le focus entre dans la galerie. Après une reprise manuelle, le focus reste prioritaire jusqu’à sa sortie. En mouvement réduit, aucun défilement automatique ni fondu ; les flèches permettent toujours de parcourir les photos.

## Témoignages et travail de l’agent contenu

L’agent contenu a examiné les sources et la base locale en lecture seule : aucun enregistrement dans `client_stories`, donc aucun avis réel confirmé. Les textes de `supabase/demo/temoignages.ts` sont fictifs et leurs photos sont celles du catalogue.

Les trois exemples sélectionnés concernent les chaises et le passage autour de Bords naturels, l’ouverture du balcon près de Ronde fumée et la lumière dans la résine de Rive transparente. Les extraits fidèles et leurs traductions naturelles FR/EN/AR sont conservés dans `lib/home-testimonials-copy.ts`. L’omission dans le premier extrait est signalée par `[…]`. Aucun prénom ni aucune ville n’a été inventé.

La mention « Exemple de mise en page » est placée hors de la carte avec l’explication : textes fictifs, photos catalogue, aucune livraison confirmée. L’attribution indique « Client fictif ». Ces exemples sont réservés au mode local `review` ; aucune publication ni écriture en base n’a été effectuée.

Pour les données réelles, le composant accepte uniquement des témoignages publiés et consentis. La photo provient du même enregistrement `client_stories`, jamais d’un remplacement par une photo catalogue. Le prénom ou les initiales enregistrées et la ville sont repris tels quels. La citation originale reste accessible si une traduction est affichée. Sans photo autorisée, le texte conserve un rendu lisible sur toute la largeur disponible.

La composition réserve environ 60 % à la photo et 40 % à la citation. La citation noire, l’attribution et « Voir cette table » sont regroupés. À 390 px, la photo précède immédiatement la citation avec 20 px d’écart. Le portrait ne défile jamais automatiquement. La prochaine photo est décodée avant le changement simultané de photo, citation et attribution.

## Captures

| Section | Desktop · 1440 px | Mobile · 390 px |
| --- | --- | --- |
| Collections | [Capture](recette/collections-temoignages/fr-collections-1440.webp) | [Capture](recette/collections-temoignages/fr-collections-390.webp) |
| Nos tables, chez vous | [Capture](recette/collections-temoignages/fr-temoignages-1440.webp) | [Capture](recette/collections-temoignages/fr-temoignages-390.webp) |

## Vérification des destinations

Les deux liens de collection ont été activés au premier clic sur desktop et au premier toucher sur mobile dans les trois langues. Les URL FR, EN et AR attendues sont relevées dans le rapport. Les deux liens restent visibles quel que soit l’index de la galerie.

## Vérification de la rotation et de la pause

Rotation réelle mesurée à 5462 ms sur le serveur de développement, cadre identique avant/après, transition d’opacité de 250 ms. Pause manuelle puis reprise testées, et absence de changement pendant plus de cinq secondes avec le focus dans la galerie. Le mode mouvement réduit garde la première photo après plus de cinq secondes et permet une navigation manuelle instantanée.

## Vérification de la lecture d’un avis

FR, EN et AR à 1440 et 390 px : une citation à la fois, texte complet non tronqué, photo et citation associées, avertissement de prévisualisation hors carte, attribution fictive explicite et lien du bon modèle. Le passage manuel au deuxième exemple change photo et citation ensemble. Aucun changement automatique après plus de cinq secondes de lecture.

## Commandes et résultats

- `npm run typecheck` : PASS.
- `npm run build` : PASS.
- `node scripts/verify-home-collections-stories.mjs` : matrice FR/EN/AR, destinations, avis et rotation validés. Le dernier passage de mouvement réduit a été repris séparément après un rechargement de développement, puis validé.
- [Mesures et interactions](recette/collections-temoignages/verifications.json) : PASS, aucune erreur JavaScript relevée.

Intervention limitée aux Collections et aux témoignages de l’accueil. Le Hero, la sélection des six tables et les fiches n’ont pas été recomposés.
