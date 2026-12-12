# Revue UI publique du 12 décembre 2026

## Cadre de travail

La base retenue est le commit éditorial `68fc935`. La branche locale est `codex/optimisation-ui-public`, dans `C:/Users/Mohamed/.codex/worktrees/benzart-ui-public/Benzart-Decor-Dossier`. Le lot alertes utilise un autre worktree. Cette passe prépare une relecture locale.

Les pièces jointes annoncées étaient absentes du contexte accessible. Les descriptions de Mohamed et les captures de la version locale avant modification ont servi de référence. Les textes, liens, photos et données métier existants sont conservés. Les captures montrent le catalogue de démonstration local.

L’aperçu est accessible sur [le port 3052](http://127.0.0.1:3052/), avec `BENZART_COMPONENT_REVIEW=true`, les polices Champagne & Limousines et IBM Plex Sans Arabic, et une cible Supabase locale. Les alertes sont désactivées dans la configuration privée de ce worktree. La purge est désactivée.

## Collections Tables à manger et Tables basses

À la demande de Mohamed, le titre « Les modèles » et le compteur ont été retirés des deux collections, dans les trois langues. La grille suit directement l’introduction.

Le paragraphe d’invitation au guide occupe son bloc. Le cumul des marges est retiré et le séparateur de fermeture est unique, y compris dans le rendu sans bandeau de revue. Les H1 de type `pageIntro` utilisent la largeur de leur conteneur.

## Projet sur mesure

Le H1 et son introduction utilisent la largeur du conteneur. Les questions et réponses de la FAQ utilisent la largeur de la section. Un seul indicateur apparaît à la fin logique de chaque question.

Le formulaire reste le second élément de la grille, à droite en LTR et à gauche en RTL. Il devient sticky uniquement lorsqu’il tient dans la hauteur disponible sous la navbar. Une variation de contenu ou de hauteur de fenêtre réévalue ce comportement. Un formulaire plus haut retrouve le flux naturel, sans défilement interne. Sur mobile, il suit toujours le flux.

## Navbar publique

Le fond blanc de l’accueil s’applique aux pages publiques. La navbar garde sa place dans la mise en page. Elle se masque après un déplacement descendant cumulé de 12 px et revient après une remontée de 12 px. L’arrêt préserve son état. Elle reste visible en haut de page, avec un élément focalisé, un sélecteur ouvert ou le menu ouvert.

Le survol reprend le trait jaune actif. Le focus clavier reste visible. La transition est retirée avec `prefers-reduced-motion`. La hauteur réelle du header fournit le décalage des éléments sticky et des ancres.

## Atelier

La vue d’ensemble occupe deux parts de grille et le détail une part. Les photos sont alignées en hauteur. Le grossissement du détail passe de 1,7 à 1,35 pour garder la jonction noyer et résine dans le cadrage. Le nom, les paragraphes, le prix et le lien suivent un axe commun sous les photos.

Sur mobile, l’ordre reste vue d’ensemble, détail, texte, prix et lien. La question de visite et les autres questions Atelier utilisent toute leur section.

## Confidentialité et Mentions légales

Le sommaire est sticky à partir de 761 px et reste dans l’article. Il dispose d’un espace sous la navbar. S’il est plus haut que l’espace disponible, seul le sommaire défile dans sa zone. Sur mobile, il reste dans le flux. Les sections ciblées par les ancres conservent un dégagement sous la navbar.

Le contenu juridique utilise sa colonne. Les séparateurs entre paragraphes juridiques sont retirés. Les ancres, les liens et les textes juridiques sont conservés.

## Passe générale

Les limites des titres éditoriaux qui provoquaient des retours prématurés ont été retirées. Les paragraphes longs des guides, les formulaires, grilles et médias gardent leurs contraintes utiles. Le trait redondant après la FAQ du projet est retiré.

## Captures avant et après

Les captures avant sont en anglais, à 390 et 1 440 px. Les captures après couvrent les trois langues aux trois largeurs demandées. Les liens du tableau ouvrent les versions anglaises à 1 440 px.

| Page | Avant | Après |
| --- | --- | --- |
| Collection | [Avant](recette/ui-public/before/collection-en-1440.png) | [Après](recette/ui-public/after/collection-en-1440.png) |
| Projet sur mesure | [Avant](recette/ui-public/before/project-en-1440.png) | [Après](recette/ui-public/after/project-en-1440.png) |
| Atelier | [Page avant](recette/ui-public/before/workshop-en-1440.png) | [Bloc après](recette/ui-public/after/workshop-block-en-1440.png) |
| Confidentialité | [Avant](recette/ui-public/before/privacy-en-1440.png) | [Après](recette/ui-public/after/privacy-en-1440.png) |

[Captures avant](recette/ui-public/before/) · [Captures après](recette/ui-public/after/)

## Séquences de défilement

Chaque séquence montre le haut de page, la descente, l’arrêt, la remontée et le sélecteur de langue ouvert. À 390 et 768 px, une capture supplémentaire montre le menu plein écran.

[FR à 390 px](recette/ui-public/scroll-fr-390/) · [EN à 768 px](recette/ui-public/scroll-en-768/) · [AR à 1 440 px](recette/ui-public/scroll-ar-1440/)

Les autres langues et largeurs sont disponibles dans le même dossier `recette/ui-public`.

## Vérifications

Les neuf scénarios de navbar passent en FR, EN et AR à 390, 768 et 1 440 px. Ils contrôlent la descente, l’arrêt, les petits mouvements, la remontée, le focus, le sélecteur, le menu mobile, le trait jaune au survol et le mouvement réduit.

Les neuf scénarios de pages principales passent, soit 54 vues des collections, du projet, de l’Atelier et des pages juridiques. Les liens du sommaire ont été activés au clavier et les titres ciblés restent sous la navbar. Les questions de FAQ prennent la largeur de leur section et leur indicateur est unique. Le titre et le compteur de modèles ont ensuite été retirés à la demande de Mohamed. Une vérification ciblée couvre les deux collections dans les trois langues à 390, 768 et 1 440 px. [Contrôle sans titre de grille](recette/ui-public/collection-no-heading.json)

La reprise du sous-titre du projet a été vérifiée séparément après la revue des captures. Le H1 et le paragraphe mesurent chacun 100 % du conteneur dans les neuf combinaisons de langue et de largeur. Les captures du projet ont été renouvelées. [Mesures du titre et du sous-titre](recette/ui-public/project-opening.json)

Le scénario de formulaire passe dans les trois langues à 1 440 × 500 px. Le bouton reste accessible. Une soumission invalide affiche l’erreur et donne le focus au téléphone. À hauteur suffisante, le panneau reprend son comportement sticky.

La passe complémentaire des autres pages a contrôlé 54 vues avec JavaScript actif. Les réponses sont en 200, avec un H1, des métadonnées noindex et sans débordement horizontal. [Relevé des autres pages](recette/ui-public/other-pages.json)

Les douze vues complémentaires à 320 px passent sans débordement. La simulation de zoom à 200 % utilise 720 px CSS pour 1 440 pixels physiques et reste sans débordement. Le contenu garde exactement la même position dans le document lorsque le header se masque, avec un décalage mesuré de 0 px. [Mesures complémentaires](recette/ui-public/small-zoom-flow.json)

Les deux anciens tests d’accueil ciblaient `.hero`, absent du commit de base `68fc935`. Leurs sélecteurs, contenus attendus et positions ont été adaptés à l’accueil approuvé, en conservant le contrôle du cadrage, des liens, du clavier, de la FAQ et du retour à la collection. Leur relance passe à 390 et 1 440 px. [Résultat des tests d’accueil](recette/ui-public/accueil-results.json)

La recette comprend ainsi 21 scénarios Playwright réussis sur leurs dernières exécutions. Le rapport brut de la première exécution conserve les deux échecs des anciens tests avant leur correction. [Premier passage et matrice principale](recette/ui-public/browser-results.json)

`npm run typecheck` passe. Le dernier build se termine avec un code de sortie 0, les 68 pages générées et aucune erreur de lecture Supabase. Le premier build avait échoué à la collecte des pages pendant une indisponibilité de PostgreSQL local. Le redémarrage ciblé de PostgreSQL et de PostgREST a rétabli les lectures. Une interruption ultérieure du port 55421 a été corrigée par le redémarrage de la passerelle Kong de cette même pile. Les lectures anonymes répondent de nouveau en 200. Un passage ultérieur a réessayé automatiquement la génération du projet arabe après un délai de 60 secondes et s’est terminé avec succès.

Commandes exécutées depuis le worktree, avec `BENZART_TEST_SITE_URL=http://127.0.0.1:3052` pour Playwright.

```powershell
npm run local:start
npm run dev -- --webpack --port 3052
npm run typecheck
$env:BENZART_COMPONENT_REVIEW='false'
npm run build
npm run test:e2e -- tests/browser/ui-public.spec.mjs --grep Navbar
npm run test:e2e -- tests/browser/ui-public.spec.mjs tests/browser/accueil.spec.mjs --grep-invert Navbar --reporter=list,json
npm run test:e2e -- tests/browser/accueil.spec.mjs --reporter=list,json
node .local/audit-public.mjs
node .local/qa-small.mjs
node .local/qa-zoom.mjs
node .local/project-opening.mjs
```

La vérification de zoom a d’abord employé `zoom` en CSS, qui conserve les points de rupture du viewport initial. Elle a été remplacée par la simulation de viewport CSS et de densité ci-dessus pour vérifier le reflow. Les mesures de cette simulation sont celles du relevé livré.

La première passe avait également été interrompue par la saturation du disque. Le fichier `app/globals.css` a été restauré depuis Git avant l’application de sa correction. Le diff final ne contient qu’un changement de largeur sur ce fichier. `git diff --check` passe. [Synthèse des contrôles](recette/ui-public/final-checks.json)

## Fichiers concernés

- `components/PublicScroll.tsx`, `PublicLayout.tsx`, `CustomProject.tsx` et `PublicInformation.tsx` pour le header et les panneaux sticky.
- `components/Site.tsx` pour retirer le titre et le compteur des grilles.
- `components/WorkshopPage.tsx` et `WorkshopPage.module.css` pour la composition et les dimensions d’image.
- `components/PurchaseFaqs.module.css` et `components/component-review/preview.css` pour la FAQ et les liens de navigation.
- `app/globals.css`, `public-ui.css`, `public-request.css`, `guide-ui.css`, `home-composition.css` et `final-public-editorial.css` pour les corrections partagées.
- `tests/browser/accueil.spec.mjs` pour les contrôles de l’accueil approuvé.
- `tests/browser/ui-public.spec.mjs` pour la recette des largeurs, ancres, scroll, clavier, RTL et du formulaire sur écran bas.
- Le présent rapport.

## Points à valider avec Mohamed

Valider le cadrage Atelier, le regroupement de sa fiche et les espacements des collections dans l’aperçu. Vérifier le confort du sommaire défilant à 768 px. Les captures jointes d’origine pourront compléter la comparaison lorsqu’elles seront accessibles.

Les captures et rapports bruts restent dans les dossiers ignorés de la recette locale. Le lot reste disponible pour relecture avant push ou déploiement.
