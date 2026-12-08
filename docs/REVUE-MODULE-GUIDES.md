# Recette locale · Module Guides

Depuis le dashboard, ouvrir **Guides** à l’adresse `/dashboard/guides/`. Cliquer sur le titre ou sur un état FR, EN ou AR pour ouvrir la traduction. Le panneau **Publication** permet d’enregistrer le brouillon, d’ouvrir son aperçu enregistré, de publier les changements ou de retirer cette langue. La première publication réserve le slug localisé. Les emplacements de l’accueil et des collections se règlent depuis la liste. Un rang plus bas place le guide plus haut dans l’index.

La migration `202612060001_guides.sql` ajoute les guides, leurs traductions, les emplacements, la vue des versions publiques et la règle de lecture des photos publiées dans le bucket privé `catalogue`. La migration `202612060002_seed_guides.sql` importe les cinq guides et les quinze traductions. Elle conserve les enregistrements existants si elle est relancée. Les guides historiques sans photo de carte personnalisée conservent leur choix de visuel dans le catalogue. Les vues comparatives historiques et le retour à la configuration des deux guides de dimensions reprennent leurs composants existants.

Pour préparer la pile locale, démarrer Supabase puis lancer `npx --no-install supabase db push --local`. `npm run db:types` régénère les types à partir de cette base. Les migrations distantes seront appliquées lors d’une étape distincte.

## Contrôles de recette

- `npm run build`, `npm run typecheck` et `npm test` ont réussi. Les quatre tests métier, d’accès et de confidentialité sont passés.
- `npx --no-install playwright test guides-dashboard.spec.mjs --workers=1` a validé les deux parcours sur le build optimisé local, servi sur le port 3017 et sélectionné par `GUIDE_TEST_URL`. Le retrait EN renvoie une 404 et retire ses liens, hreflang et URL du sitemap. Le sixième guide FR a été publié, associé à l’accueil et à une collection, puis déplacé dans l’index. Son original importé est resté inaccessible avant publication et après retrait. Les tests retirent le guide de recette et restaurent les emplacements et le texte EN qu’ils ont modifiés.
- Les quinze URLs historiques ont répondu 200 après restauration, avec canonical propre à chaque route, hreflang réciproques et présence dans le sitemap. Le compte de recette de Mehdi ouvre la liste. Le compte visiteur est redirigé vers la connexion.
- La suite complémentaire `site-trilingue.spec.mjs` a été interrompue dans ses trois scénarios par un sélecteur Playwright qui correspond aux deux menus de langue existants. Les parcours dédiés aux guides ciblent explicitement le menu testé.
- La reprise du SQL d’import a été vérifiée dans une transaction locale annulée en fin de test. Elle conserve un titre de brouillon modifié et une traduction retirée et maintient quinze versions historiques.
- Avec `GUIDE_CAPTURES=1`, la recette enregistre les captures dans `.local/recette-guides/`.
