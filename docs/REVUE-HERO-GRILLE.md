# Benzart Decor · Hero et sélection

4 décembre 2026 · [Aperçu local](http://127.0.0.1:3010/)

## Fond navbar–Hero

La section Collections hérite du fond `body`, défini avec `var(--paper)` dans `app/globals.css`. Ce token vaut `#fff`. Le Hero et la navbar de l’accueil utilisent désormais exactement `var(--paper)`. Les styles calculés donnent `rgb(255, 255, 255)` pour les trois zones. Le même résultat est vérifié après défilement. La navbar actuelle est en `position: relative` ; elle n’est pas sticky.

## Hero

Sur desktop, le H1 surligné et le bloc introduction/actions partagent la rangée supérieure. La photo occupe ensuite toute la largeur du conteneur. La vue oblique `rive-transparente.webp` remplace la vue de face : son cadrage horizontal conserve les deux extrémités et les bords du plateau. Le cadre mesure 576 px de haut à 1440 px. La photo commence vers 330 px sous le haut de page et reste largement visible dans le premier écran.

Sur mobile, l’ordre du DOM et de la composition est titre, photo, introduction puis actions. Le cadre de la photo devient presque carré. Les actions conservent le traitement du lien de livraison : texte souligné, icône orientée et cible de 44 px.

## Grille et carte partagée

La sélection affiche trois colonnes à 1440 px, deux à 820 px et une à 390 px. Deux rangées de trois photos de même format sur desktop ; noms et liens alignés par rangée. La vue de détail de Rive transparente introduit le grain, puis les autres modèles montrent leurs plateaux et leur contexte.

Chaque carte partagée affiche une photo, le nom du modèle et « Voir le modèle » dans la langue active. Les paragraphes de finition et les dimensions sont retirés du rendu et des propriétés du composant. Les informations des fiches restent disponibles. Les collections conservent leur grille de comparaison à deux colonnes sur desktop.

## Captures demandées

| Largeur | Hero avec navbar | Sélection complète |
| --- | --- | --- |
| 1440 px | [Hero desktop](recette/home-hero-grid/fr-hero-1440.webp) | [Six modèles desktop](recette/home-hero-grid/fr-selection-1440.webp) |
| 390 px | [Hero mobile](recette/home-hero-grid/fr-hero-390.webp) | [Six modèles mobile](recette/home-hero-grid/fr-selection-390.webp) |

## Vérification en arabe

Le titre et le premier modèle se lisent à droite sur desktop. Le bloc introduction/actions est à gauche du titre ; les icônes suivent le sens de lecture. Sur mobile, titre, photo puis introduction/actions gardent leur ordre. Les photographies ne sont pas inversées.

[Hero AR desktop](recette/home-hero-grid/ar-hero-1440.webp) · [Hero AR mobile](recette/home-hero-grid/ar-hero-390.webp)

## Vérification des cartes et liens

`node scripts/verify-home-hero-grid.mjs` contrôle FR, EN et AR à 1440, 820 et 390 px : fond commun, hiérarchie du Hero, colonnes, alignements, six modèles distincts, images chargées et absence de débordement horizontal. Il vérifie la simplification des cartes dans les deux collections et ouvre réellement chacun des six liens FR pour relever le H1 de la fiche. Aucun changement de formulaire ni de données métier.

[Mesures, liens et résultats](recette/home-hero-grid/verifications.json)

`npm run typecheck` et `npm run build` passent. Revue visuelle effectuée sur les captures du Hero, de la sélection et de la page complète à 1440 et 390 px. Les captures de livraison masquent uniquement les outils de développement et le lien d’évitement hors écran pendant la prise de vue.
