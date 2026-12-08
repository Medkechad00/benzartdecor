GATE: OPEN 46 (rounds used up)

# Benzart Decor · Recomposition de l’accueil

4 décembre 2026 · aperçu local : http://127.0.0.1:3010/

## Décisions de design

Identité conservée : fond clair, noir, jaune, Champagne & Limousines en FR/EN et IBM Plex Sans Arabic en AR. Les H2 gardent leur surlignage près des mots. La direction du brief remplace les choix aléatoires de palette et de composition proposés par la skill.

- **Hero.** Titre sur fond clair, photo de Rive transparente à droite et actions en bas du bloc texte. La vue de face montre les deux extrémités, le piètement et le grain. Sur mobile, le texte, la photo puis les actions se suivent. L’ancien dérivé mobile au ratio 1:2 est écarté pour conserver la silhouette et la définition.
- **Collections.** Deux destinations alignées, titres au-dessus des photos et lien sur toute la composition. La table à manger est entourée de ses chaises ; la table basse apparaît devant son canapé. Une seule colonne sur téléphone.
- **Six tables.** Deux vues larges ouvrent la sélection, suivies de quatre cadres plus compacts. Rive transparente, Ronde fumée, Bords naturels, Ronde en noyer, Rivière verte et Rivière fumée restent des liens HTML individuels. Les tailles de chargement des images suivent les nouveaux emplacements.
- **Carte partagée.** Photo, nom, finition et dimensions de référence. Les informations passent sous l’image, sur fond clair. Les collections utilisent deux colonnes comparables sur desktop ; le téléphone affiche une colonne. Le même composant sert aussi les suggestions des fiches.
- **Réalisations et avis.** Aucun avis publié n’est présent dans les données locales. L’accueil montre donc trois réalisations avec les descriptions du catalogue, explicitement présentées comme des notes de l’atelier. Les anciennes citations fictives ne sont plus affichées. Le parcours des avis publiés conserve citation, signature, traduction, accès à l’original et trois photos au maximum. Les mots précèdent la photo dans le DOM. Un avis sans photo occupe toute la largeur disponible ; un projet unique n’affiche pas de navigation.
- **Actions.** `EditorialLink`, utilisé par « See delivery details » dans la commande EN, fournit la référence. Le contenu partagé de `SplitAction` et des boutons de formulaire reprend son texte souligné, son icône directionnelle et son espacement. Les anciens pavés découpés sont retirés. Les liens restent des ancres et les formulaires gardent un bouton `type="submit"`. Le contraste s’adapte aux bandeaux photo et au footer sombre. Aucun déplacement au survol du CTA vérifié.

## Captures pleine page

[Desktop · 1440 px](recette/home-redesign/desktop.webp) · [Mobile · 390 px](recette/home-redesign/mobile.webp)

## Vérification de l’accueil et des collections

`node scripts/verify-home-composition.mjs` : PASS sur les accueils FR, EN et AR et les deux collections FR à 1440, 390 et 320 px. Réponses HTTP 200, six modèles distincts sur l’accueil, photos chargées, absence de débordement horizontal, langues et directions correctes. Les canoniques, alternatives de langue et directives de désindexation sont relevés dans le JSON.

[Mesures et parcours](recette/home-redesign/verifications.json)

## Vérification des titres français et du RTL

Titres longs de l’accueil et des collections contrôlés aux trois largeurs. En arabe, le titre du hero se place à droite et la photo à gauche ; les collections et la sélection se lisent de droite à gauche. Les photos gardent leur orientation. Les séquences numériques des formats sont isolées en LTR et les flèches suivent la langue.

[Arabe · desktop](recette/home-redesign/ar-1440.webp) · [Arabe · mobile](recette/home-redesign/ar-390.webp)

## Vérification des parcours et du formulaire

Rive transparente ouverte depuis l’accueil puis depuis Tables à manger : même URL et même H1. Navigation manuelle entre les réalisations vérifiée. Le CTA du bandeau photo ouvre Projet sur mesure. Son focus est visible et sa géométrie reste identique au survol. Le bouton du formulaire signale le téléphone manquant ; une saisie fictive puis Entrée produisent un POST local 200 et une confirmation avec référence. Le premier Tab atteint « Aller au contenu ». Le traitement typographique du CTA et du lien de livraison est identique dans les styles calculés.

## Vérification d’un et de plusieurs avis

`node scripts/verify-story-layout.mjs` : PASS. Le vrai composant `StoryProjects` est rendu avec un puis deux projets à 390 et 1440 px. Ces citations sont explicitement fictives et injectées uniquement dans le DOM d’une page de test isolée, sans publication ni écriture en base. Texte de 22 px minimum, photo séparée, ordre texte puis photo sur mobile et absence de contrôles avec un avis unique.

[Mesures des avis](recette/home-redesign/story-layout.json)

## Commandes et état local

- Docker Desktop et `npm run local:start` : pile locale démarrée. Une première tentative a attendu la disponibilité de PostgreSQL.
- `npm run local:setup` : PASS, migrations appliquées et données locales préparées.
- Serveur 3010 avec `BENZART_COMPONENT_REVIEW=true`, URL locale du site et URL locale Supabase.
- `npm run typecheck` : PASS.
- `npm run build` : PASS après les modifications finales.
- `npm test` : 4/4 PASS, avec un serveur de production local sur 3000 comme l’exige la suite. Ce serveur de test a été arrêté ensuite ; l’aperçu de revue reste sur 3010.
- Captures finales : script `shoot.mjs` de la compétence design, à 1440 × 900 et 390 × 844, pleine page.

## Contrôle générique de la compétence design

Le contrôle de la skill garde **46 alertes ouvertes**, sans dérogation ajoutée. [Liste intégrale des alertes et avertissements](recette/home-redesign/gate.json).

Plusieurs règles génériques divergent de cette intervention : le contrôleur ne reconnaît pas les liens éditoriaux comme CTA, attend une image de hero sur au moins 80 % de la largeur, interdit les répétitions de photos et impose une hauteur de section fixe ainsi qu’une grille propre à son kit. Il signale aussi les coordonnées existantes, le vocabulaire des noms de modèles, les compositions déjà présentes de l’atelier et des guides et le bandeau photo final. Ces alertes ne sont pas présentées comme résolues. Les constats exploitables sur le cadrage mobile, les tailles d’images des cartes et le débordement à 320 px ont été corrigés et vérifiés dans la recette ciblée.

Les contrastes du texte, les noms accessibles, les libellés de formulaire, l’ordre des titres, le focus, les liens et la présence des images passent dans le dernier contrôle. Aucun visuel de remplacement ni fait commercial n’a été ajouté. Les photos proviennent du catalogue Benzart local.

## Mesure de performance de l’aperçu

`perf.mjs http://127.0.0.1:3010/ --profile .taste-skill/chrome-home-perf` : trois passages par largeur, sur le serveur de développement. Ce relevé ne remplace pas une mesure sur le build de production.

| Mesure | 1440 px | 390 px |
| --- | --- | --- |
| Transfert total | 1903,4 Kio | 1413,6 Kio |
| Images transférées | 714,5 Kio | 234,1 Kio |
| LCP médian, navigateur local CPU | 1416 ms | 1564 ms |
| Décalage de mise en page | 0,005 | 0,000 |
| Requêtes cassées | 0 | 0 |

Le script retourne 4 FAIL au total : poids JavaScript de développement et 19 images sans attributs HTML width/height, à chacune des deux largeurs. Les images Next utilisent `fill` avec des cadres dimensionnés en CSS ; le relevé de stabilité ci-dessus reste faible. Le script garde aussi quatre avertissements cumulés sur le transfert desktop, le logo et l’agrandissement de la photo du bandeau final existant. La performance du build de production reste à mesurer séparément.

La validation visuelle par Mohamed reste à faire section par section sur le hero, les collections, la sélection et les réalisations. Les guides et le parcours de commande restent des points de revue distincts.
