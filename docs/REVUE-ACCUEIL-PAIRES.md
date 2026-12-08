# Benzart Decor · Une table, deux échelles

4 décembre 2026 · [Aperçu local](http://127.0.0.1:3010/)

## Hero

Rive transparente ouvre la page : vue de trois quarts sur sept colonnes, H1 surligné sur cinq colonnes, petit tirage de la seconde vue du même modèle. Le tirage montre le mouvement du veinage près du bord de résine transparente. Introduction et liens suivent le même axe. Le Hero mesure 828 px à 1440 × 900, en plus des 72 px de navbar ; les actions restent dans le premier écran.

Le fond reste `var(--paper)` pour le Hero et la navbar. Sur téléphone, titre, vue entière, introduction et actions se suivent ; le petit tirage est réservé au desktop pour préserver la priorité de la table et des liens.

Après essai avec les photos, le cadrage du petit tirage a été remonté pour conserver le veinage et le bord de résine tout en écartant la chaise du champ.

## Collections

Deux liens typographiques et un seul cadre photo sur desktop. Tables à manger présente `rive-face.webp`, avec ses chaises ; Tables basses présente `ronde-fumee.webp`, devant son canapé. Ce sont des vues différentes du Hero.

L’image change au survol ou au focus clavier. Le focus clavier prend la priorité si le pointeur reste sur l’autre entrée. Le soulignement fin suit l’entrée active. Chaque lien ouvre directement sa destination ; aucun clic de sélection intermédiaire. L’interaction utilise CSS `:has`, sans nouveau composant client ni état JavaScript.

Sur écran tactile, les deux entrées ont chacune leur photo et leur lien visibles, y compris lorsque le pointeur est déclaré grossier sur un écran large.

## Six modèles par paires

| Rangée | Première pièce | Seconde pièce | Largeurs |
| --- | --- | --- | --- |
| 1 | Rive transparente, vue de face | Ronde en noyer, vue de dessus | 60 / 40 |
| 2 | Ronde fumée, devant canapé | Rivière fumée, vue de biais | 40 / 60 |
| 3 | Bords naturels, plateau entier | Rivière verte, vue de trois quarts | 60 / 40 |

Les photos d’une paire ont la même hauteur et la même ligne de base. Les cadrages et la hauteur de 605 px environ à 1440 px préservent les extrémités des tables longues. À 390 px, les six cartes passent en une colonne.

La carte partagée est désormais un article : photo liée à la fiche puis ligne blanche avec nom et véritable composant `EditorialLink`, déjà utilisé pour « See delivery details ». Le lien passe sous le nom si nécessaire. Les collections utilisent la même carte dans leur grille de comparaison.

## Captures des trois sections

[Desktop · 1440 px](recette/home-pairs/fr-1440.webp) · [Tactile · 390 px](recette/home-pairs/fr-390.webp)

[Arabe desktop](recette/home-pairs/ar-1440.webp) · [Arabe tactile](recette/home-pairs/ar-390.webp)

## Vérification clavier

Dans les trois langues : survol de Tables basses, changement de photo, Tab vers cette entrée, puis Maj+Tab vers Tables à manger. La photo et le soulignement suivent le focus, même si le pointeur reste sur l’autre entrée. Entrée ouvre directement la collection. Les cartes utilisent des liens HTML nommés et un focus visible.

## Vérification tactile

À 390 × 844 avec émulation tactile réelle du navigateur : deux photos de collection visibles, grand cadre partagé masqué, un seul toucher sur chaque intitulé ouvre directement la bonne collection FR, EN ou AR. Les six modèles et leurs actions sont visibles en une colonne.

## Vérification FR/EN/AR et RTL

Titres, absence de débordement, six modèles distincts, chargement des photos et destinations vérifiés à 1440 et 390 px. Les colonnes et les liens suivent le sens arabe ; les images gardent leur orientation. Les six liens FR de la sélection ont été ouverts et comparés au H1 des fiches. La carte simplifiée est présente dans les deux collections.

## Commandes

- `npm run typecheck` : PASS.
- `npm run build` : PASS après les derniers ajustements.
- `node scripts/verify-home-pairs.mjs` : PASS, six configurations FR/EN/AR, clavier, survol, tactile, six fiches et cartes partagées ; aucune erreur JavaScript relevée.
- Captures des trois sections exportées en WebP, 1440 × 4199 px et 390 × 5302 px pour le français. Les outils de développement et le lien d’évitement hors écran sont masqués uniquement pendant la capture.

[Mesures et interactions](recette/home-pairs/verifications.json)
