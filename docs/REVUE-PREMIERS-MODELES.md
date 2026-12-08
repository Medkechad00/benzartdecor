# Présentation locale des deux premiers modèles commerciaux

`GATE: OPEN 61` pour le contrôle générique de composition, avec 14 avertissements et aucune dérogation. Le contrôle demande notamment des hauteurs de section en multiples de l’écran et interprète certaines colonnes de la grille comme des décalages. La sélection de deux cartes reprend la grille de l’accueil existant. [Relevé complet du contrôle](../.local/premiers-modeles/controle-composition.json)

Dans **Catalogue → Ordre et mise en avant**, la sélection manuelle de l’accueil affiche Rive transparente, puis Ronde fumée. Les entrées des collections utilisent les couvertures validées issues des galeries commerciales. Le réglage des visuels a persisté après rechargement du dashboard. [Réglages locaux](http://127.0.0.1:3000/dashboard/catalogue/ordre/)

| Modèle | Couverture de collection | Prix de départ pour la configuration photographiée |
| --- | --- | --- |
| Rive transparente | `rive-transparente.webp` | 17 000 MAD, livraison comprise, à 220 × 85 × 75 cm en résine transparente avec pieds en métal |
| Ronde fumée | `ronde-fumee.webp` | 7 000 MAD, livraison au Maroc comprise, à Ø 70 × H 47 cm en résine fumée avec pieds en métal |

Les cartes reprennent les prix et la portée de livraison depuis la configuration du catalogue. Le texte général rappelle que la fiche précise les exceptions. Le guide Budget en arabe invite également à vérifier ce que chaque estimation inclut avant de comparer les montants.

| Point de départ | Destination vérifiée en FR, EN et AR |
| --- | --- |
| Deux cartes de l’accueil et étude de l’Atelier | Chaque carte ouvre sa fiche commerciale. L’étude ouvre Rive transparente. |
| Budget et Noyer ou résine | Le lien nommé ouvre Rive transparente. Les deux liens de comparaison du Budget utilisent les mêmes cotes, dont celles qui donnent le prix de départ de Rive transparente. |
| Guides Dimensions repas et Commander depuis l’étranger | Le lien associé à la photo ouvre Rive transparente. Le bouton général « Choisir ma table à manger » ouvre la collection. |
| Guide Dimensions table basse | Le lien associé à la photo ouvre Ronde fumée. Le bouton général ouvre Tables basses quand aucune fiche n’est mémorisée. |
| Retours depuis les deux guides Dimensions | Une ancienne session portant l’identifiant de démonstration retrouve la fiche commerciale grâce à l’adresse stable et à la langue active. |

Chrome a contrôlé six vues de l’accueil, à 390 × 844 et 1 440 × 900 px dans les trois langues. La sélection contient deux titres et deux boutons, et l’introduction des six modèles est omise. Les couvertures chargent. Le survol et le focus de l’entrée Tables basses révèlent son visuel sur ordinateur. Le clavier permet aussi d’ouvrir la fiche Ronde fumée en FR et en AR. Les trois parcours ont vérifié l’Atelier, les cinq guides, les liens vers les collections, les canoniques, les `hreflang`, le sitemap et `noindex`. Les trois accueils du site local standard répondent aussi en 200 avec deux cartes et `noindex`.

La sélection mesure 1 352 px en français à 390 px de large et 993 px à 1 440 px. Les deux captures couvrent la page française entière. [Mobile à 390 px](recette/premiers-modeles/accueil-fr-390.webp) · [Ordinateur à 1 440 px](recette/premiers-modeles/accueil-fr-1440.webp)

Vérifications locales via `node .local/premiers-modeles/reglages.mjs`, `node .local/premiers-modeles/guides.mjs` et `node .local/premiers-modeles/recette.mjs`. Le typecheck, le build optimisé et les quatre tests de `npm test` ont réussi. Les réglages du catalogue et les traductions éditées ont été enregistrés dans Supabase local.
