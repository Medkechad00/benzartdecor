# Benzart Decor — guides, collections et Atelier

Revue locale du 3 décembre 2026 sur la version actuelle de `ui/optimisation`. Aucun déploiement. Les modifications déjà présentes dans le dossier ont été conservées.

## Composition et contenu

Le designer UI/UX et le rédacteur ont défini ensemble la composition et les textes avant intégration. Leur inventaire et les sources commerciales sont consignés dans [le plan éditorial](../design/editorial-content-plan.md).

- **Budget** : introduction puis comparaison sur toute la largeur, avec deux grandes photos Benzart, légendes de lecture, explications du travail et liens vers un format identique sur les deux fiches. Les photos ne prétendent pas montrer des exemplaires de mêmes dimensions. Aucun tarif numérique n’est affiché dans le guide.
- **Dimensions repas** : convives, largeur des chaises, piètement, tracé du plateau, circulation et hauteur, puis liste des mesures à conserver.
- **Dimensions table basse** : canapé, longueur disponible, hauteur d’assise, gabarit, circulation et essai depuis le siège.
- **Noyer/résine** : détail du chant, vues entières comparées, singularité du bois et choix du dessin dans la pièce.
- **Atelier** : photo de fabrication, interlocuteurs à Marrakech, détail du noyer, choix possibles, table finie, commande, livraison et invitation à partager modèle, photo/croquis, mesures et destination.

Les cinq pages sont rédigées en FR, EN et AR. Elles réutilisent les polices, couleurs, marges, surlignage jaune par ligne, liens secondaires et boutons découpés de l’accueil validé. La homepage n’a pas été modifiée dans cette intervention.

## URL finales de revue

Base locale : `http://127.0.0.1:3010`.

| Page | Français | English | العربية |
|---|---|---|---|
| Budget | [/guides/prix-table-noyer/](http://127.0.0.1:3010/guides/prix-table-noyer/) | [/en/guides/walnut-table-budget/](http://127.0.0.1:3010/en/guides/walnut-table-budget/) | [/ar/adilla/taklifat-tawila/](http://127.0.0.1:3010/ar/adilla/taklifat-tawila/) |
| Dimensions repas | [/guides/dimensions-table-a-manger/](http://127.0.0.1:3010/guides/dimensions-table-a-manger/) | [/en/guides/dining-table-dimensions/](http://127.0.0.1:3010/en/guides/dining-table-dimensions/) | [/ar/adilla/maqasat/](http://127.0.0.1:3010/ar/adilla/maqasat/) |
| Dimensions table basse | [/guides/dimensions-table-basse/](http://127.0.0.1:3010/guides/dimensions-table-basse/) | [/en/guides/coffee-table-dimensions/](http://127.0.0.1:3010/en/guides/coffee-table-dimensions/) | [/ar/adilla/maqasat-tawilat-qahwa/](http://127.0.0.1:3010/ar/adilla/maqasat-tawilat-qahwa/) |
| Noyer/résine | [/guides/noyer-naturel-ou-resine/](http://127.0.0.1:3010/guides/noyer-naturel-ou-resine/) | [/en/guides/walnut-or-resin/](http://127.0.0.1:3010/en/guides/walnut-or-resin/) | [/ar/adilla/jawz-aw-ratinj/](http://127.0.0.1:3010/ar/adilla/jawz-aw-ratinj/) |
| Atelier | [/atelier-et-commande/](http://127.0.0.1:3010/atelier-et-commande/) | [/en/workshop-and-orders/](http://127.0.0.1:3010/en/workshop-and-orders/) | [/ar/alwarsha-wattalab/](http://127.0.0.1:3010/ar/alwarsha-wattalab/) |
| Collection repas | [/tables-a-manger/](http://127.0.0.1:3010/tables-a-manger/) | [/en/dining-tables/](http://127.0.0.1:3010/en/dining-tables/) | [/ar/tawilat-taam/](http://127.0.0.1:3010/ar/tawilat-taam/) |
| Collection basse | [/tables-basses/](http://127.0.0.1:3010/tables-basses/) | [/en/coffee-tables/](http://127.0.0.1:3010/en/coffee-tables/) | [/ar/tawilat-qahwa/](http://127.0.0.1:3010/ar/tawilat-qahwa/) |

## Routes et retour au modèle

Les liens, canoniques, hreflang et sitemap utilisent `lib/languages.ts`. Les quatre anciennes adresses EN/AR des guides de dimensions redirigent en **308** vers l’index Guides de leur langue. Deux alias français sans `/guides/` sont également redirigés ; les adresses françaises existantes étaient déjà correctes. Les paramètres de requête sont conservés.

`CollectionGuideInvite` présente une invitation propre à chaque collection et emploie exactement `EditorialLink`, le composant de « See delivery details ». La fiche mémorise le modèle consulté ; `ReturnGuide` retrouve sa route dans la langue active. Les dimensions et la finition restent dans la sélection de session existante. Le retour fonctionne aussi en passant par une collection entre la fiche et le guide.

## Contrôles techniques

- `npm run local:start`, puis `npm run local:setup` : pile locale démarrée et migrations appliquées.
- `npm run typecheck` : réussi.
- `npm test` : **4/4 réussis**. Le premier essai avait échoué car le serveur 3000 était arrêté ; le passage sur le build a réussi. Mailpit est réactivé à l’issue du scénario d’échec d’e-mail.
- `npm run build` : build standard et build final de revue réussis, 68 pages générées. Configuration de revue : `BENZART_COMPONENT_REVIEW=true`, `SITE_URL=http://127.0.0.1:3010` et Supabase local.
- `npm run test:e2e` : 22 scénarios réussis au premier passage. Deux tests sélectionnaient le fil d’Ariane en cherchant la navigation globale. Les sélecteurs ciblent désormais la navigation du site et les deux scénarios passent à la relance ciblée.

## Contrôle des pages à 390 et 1440 px

Commande reproductible : `node scripts/verify-editorial-pages.mjs`, sur l’aperçu optimisé 3010. La recette couvre les cinq pages éditoriales et les deux collections dans les trois langues, le HTML initial, les images, les canoniques, les hreflang, le sitemap, les anciennes URL, les liens internes, le clavier, le survol et les retours avec dimensions.

Résultat de la recette finale : **21 URL à deux largeurs**, **12 allers-retours collection → guide**, **6 retours au modèle avec conservation des dimensions**, **6 redirections 308** avec paramètres conservés, **57 liens locaux** et **3 pages 404** vérifiés. Aucune erreur JavaScript. L’ouverture directe de l’ancienne URL anglaise de la table basse aboutit à `/en/guides/coffee-table-dimensions/`. Les 42 captures s’ouvrent sans débordement horizontal aux largeurs contrôlées. [Détail par page](recette/guides-atelier/verification.json)

Dans les trois langues et aux deux largeurs, le premier Tab atteint le lien d’évitement. La tabulation atteint ensuite les liens de comparaison, l’action de fin du guide budget et l’action du pied de page avec un focus visible. Sur mobile, le texte d’ouverture précède la photo. À 1440 px, le texte du guide de dimensions s’aligne à droite en arabe et à gauche en français et en anglais.

## Captures pleine page

Les noms suivent `page-langue-largeur.webp`. Les captures EN/AR et celles des autres pages sont dans `docs/recette/guides-atelier/`.

| Français | 390 px | 1440 px |
|---|---|---|
| Budget | [Mobile](recette/guides-atelier/budget-fr-390.webp) | [Desktop](recette/guides-atelier/budget-fr-1440.webp) |
| Dimensions repas | [Mobile](recette/guides-atelier/guide-fr-390.webp) | [Desktop](recette/guides-atelier/guide-fr-1440.webp) |
| Atelier | [Mobile](recette/guides-atelier/workshop-fr-390.webp) | [Desktop](recette/guides-atelier/workshop-fr-1440.webp) |

## Contrôle du skill design

Le gate générique a rendu `GATE: FAIL 41` au premier passage. Il applique à ces articles des règles de composition de landing page, dont une section par écran, une grille de kit et la suppression des légendes. La demande de revue privilégie les légendes utiles et les composants validés de Benzart. Le contrôle navigateur dédié a confirmé les trois états de focus signalés par le gate.

## Limites de la revue

L’aperçu reste désindexé et utilise Supabase local. Les photographies sont les vrais fichiers Benzart déjà disponibles dans le projet ; aucun visuel externe ou généré n’a été ajouté. La validation publique des médias et la mise en ligne restent distinctes de cette livraison locale. Les mesures sur téléphone physique et sur le domaine déployé ne sont pas revendiquées.
