# Alignement des fiches et des guides · Revue locale du 8 décembre 2026

Le guide anglais **Noyer ou résine** et la fiche française **Rive transparente** ont été reproduits à 1 440 × 900 px dans un contexte Chrome anonyme. Les coordonnées et les styles calculés ont été relevés avant la correction. [Guide avant](../.local/retouche-details/avant-guide-1440.png) · [Fiche avant](../.local/retouche-details/avant-produit-1440.png) · [Styles avant](../.local/retouche-details/avant-styles.json)

## Guides

Le comparatif commençait à 69 px du bord gauche. L’ouverture, plafonnée à 59 rem et centrée par `margin-inline: auto`, commençait à 248 px. Les chapitres de 65 ch et la conclusion étaient recentrés à 440 px. La section de détail utilisait une autre largeur et centrait son texte verticalement, 76 px sous le haut de la photo.

Le conteneur de l’article fixe désormais le départ commun. Les paragraphes autonomes sont limités à 65 ch depuis ce bord, y compris dans le guide sans photo. La grille garde ses deux colonnes sur ordinateur et à 768 px. À 390 px, chaque photo, son texte et son lien sont empilés ensemble. Le détail commence à la même hauteur que son titre sur les largeurs à deux colonnes. L’alignement suit le bord droit en arabe.

Le conseil final du guide Noyer ou résine précède la décision et les liens dans la même section. L’ancre `#choice` et les deux textes restent ceux de l’article éditable. Le titre de décision devient un sous-titre jaune. [Guide anglais à 1 440 px](../.local/retouche-details/guide-en-1440.webp)

## Fiches

La section pratique réunit **Après votre demande** et **Questions sur cette table** sur une grille 5/12 et 7/12 alignée en haut. Le délai vient des conditions du dashboard et suit la destination quand la fiche offre ce choix. Les liens Dimensions et Livraison se trouvent avec les étapes qui suivent la demande.

Les questions des placements Modèle et Commande gardent l’ordre de chaque groupe. Une question placée dans les deux groupes s’affiche une fois et conserve les deux ancres. Le retour à la collection suit la dernière question. Le bas de page utilise une seule fois l’espacement standard. [Fiche Rive transparente à 1 440 px](../.local/retouche-details/produit-fr-1440.webp)

## Accordéons

Le doublon provenait du chevron de `UiIcon` et du pseudo-élément global `summary::after`. Le marqueur natif était déjà masqué. Le résumé partagé affiche un seul symbole décoratif ignoré par l’arbre d’accessibilité, à l’extrémité logique de la ligne. Le retrait de 17 px ajouté avant et après chaque ligne de question venait du style global de `details`. La ligne de résumé reçoit toute la zone d’activation. [Une question ouverte et une fermée](../.local/retouche-details/accordeons-fr.webp)

## Liens locaux

- [Noyer ou résine · EN](http://127.0.0.1:3010/en/guides/walnut-or-resin/) · [FR](http://127.0.0.1:3010/guides/noyer-naturel-ou-resine/) · [AR](http://127.0.0.1:3010/ar/adilla/jawz-aw-ratinj/)
- [Rive transparente · FR](http://127.0.0.1:3010/tables-a-manger/rive-transparente/) · [Ronde fumée · AR](http://127.0.0.1:3010/ar/tawilat-qahwa/ronde-fumee/)
- [Commander depuis l’étranger](http://127.0.0.1:3010/guides/commander-depuis-etranger/) · [Accueil AR](http://127.0.0.1:3010/ar/#faq)

## Contrôles en navigateur

| Largeur | Axe commun en FR/EN | Axe commun en AR | Section pratique | Espace entre retour et footer |
| --- | --- | --- | --- | --- |
| 1 440 px | 69,1 px depuis la gauche | 69,1 px depuis la droite | 517 et 724 px, têtes alignées | 96 px |
| 768 px | 36,9 px depuis la gauche | 36,9 px depuis la droite | Deux blocs empilés | 53,8 px |
| 390 px | 20 px depuis la gauche | 20 px depuis la droite | Deux blocs empilés | 52 px |

À 1 440 px, l’espace après le lien de retour était de 211 px. Les géométries vérifient les trois langues, les liens des deux modèles du comparatif et les pages sans photo ou à une photo. [Mesures après](../.local/retouche-details/verification.json)

Avec JavaScript actif, Rive transparente repasse de « Sur devis » à 17 000 MAD quand la largeur revient de 86 à 85 cm. Le guide des dimensions rend la largeur de 86 cm à la fiche. Pour Ronde fumée, choisir une livraison hors Maroc remplace le montant par « Sur devis » et affiche le délai applicable à cette destination.

Sur la fiche FR et l’accueil AR, un clic dans la ligne, Entrée et Espace activent la question. Chrome expose l’état ouvert ou fermé dans son arbre d’accessibilité. Le nom accessible correspond au texte de la question. Quand la réponse s’ouvre, la question suivante descend dans le flux.

| Commande | Résultat |
| --- | --- |
| `npm run typecheck` | Réussi. |
| `npm run build` | Réussi. Compilation optimisée et 68 pages générées. |
| `npm test` | 4 tests réussis. |
| `npm run test:e2e -- tests/browser/fiche.spec.mjs tests/browser/guides-dashboard.spec.mjs tests/browser/order-content.spec.mjs tests/browser/devis-dashboard.spec.mjs` | 10 tests réussis, dont la question placée dans deux groupes, les conditions trilingues et le devis. |
| `node .local/retouche-details/verifier.mjs` | Réussi. 18 rendus principaux aux 3 largeurs, guide texte seul, guide à une photo, accueil et parcours des produits. |
