# Retouches Collections et témoignages

4 décembre 2026 · [Aperçu local](http://127.0.0.1:3010/)

## Collections

Titre et introduction conservés. Sur desktop, les liens secondaires sont empilés dans la colonne gauche et alignés en bas sur le cadre photo de droite. Le bas du dernier libellé et celui du cadre coïncident ; la rangée des commandes reste sous la photo. La rotation automatique, les photos et les commandes sont conservées.

Sur mobile, le DOM et la composition placent la galerie avant les deux liens empilés, immédiatement dessous.

## Témoignages

Le libellé « Exemple de mise en page », ses traductions, le texte explicatif associé et leur espace sont retirés de l’affichage. « Client fictif » et ses traductions restent sous les citations de démonstration. Le mode local et les conditions de publication des avis confirmés sont conservés.

Une seule carte contient photo et colonne de contenu. La citation commence au haut de la photo, suivie de l’attribution et du lien. La navigation fait partie de cette colonne flex : marge supérieure automatique et retrait inférieur de 12 px, sans positionnement absolu. Les avis plus longs disposent de leur hauteur naturelle. Sur téléphone, photo, citation, attribution, lien et navigation se suivent à l’intérieur de la carte.

## Contrôles

`node scripts/verify-home-section-alignment.mjs` vérifie les trois avis FR/EN/AR à 1440 et 390 px, puis sélectionne le plus haut pour les captures. Contrôles : texte non tronqué, absence de chevauchement, navigation contenue dans la carte, écart inférieur de 12 px sur desktop, citation alignée en haut et liens des Collections alignés avec la photo. La rotation automatique a également été observée après modification de la grille.

`npm run typecheck`, `npm run build` et les contrôles navigateur passent. [Mesures](recette/sections-alignement/verifications.json).

| Section | 1440 px | 390 px |
| --- | --- | --- |
| Collections | [Capture](recette/sections-alignement/fr-collections-1440.webp) | [Capture](recette/sections-alignement/fr-collections-390.webp) |
| Témoignage le plus long | [Capture](recette/sections-alignement/fr-temoignages-1440.webp) | [Capture](recette/sections-alignement/fr-temoignages-390.webp) |
