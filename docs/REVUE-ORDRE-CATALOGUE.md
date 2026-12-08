# Recette locale · Ordre et mise en avant

Ouvrir **Catalogue → Ordre et mise en avant** à l’adresse `/dashboard/catalogue/ordre/`.

- **Sélection d’accueil.** Le mode automatique reprend le choix historique. En mode manuel, ajouter jusqu’à six modèles distincts, déplacer les lignes et enregistrer. Une sélection de trois affiche trois cartes dans les langues où les trois fiches sont disponibles. Une sélection manuelle vide masque le bloc.
- **Ordre des collections.** Chaque collection a sa propre liste et son bouton d’enregistrement. Les publications ultérieures apparaissent à la fin, par date de publication puis identifiant en cas d’égalité. Le classement du catalogue privé reste fondé sur la date de modification.
- **Photos d’accueil.** Choisir un visuel dans la galerie publique de la catégorie. Si le modèle est retiré, si sa traduction est indisponible ou si la photo quitte sa galerie, la page reprend une photo publique de la même catégorie lorsqu’il en reste une. Les liens de collection restent accessibles.

La migration `202612070002_catalogue_display.sql` crée les cinq réglages indépendants, protège leurs écritures par le rôle atelier et publie une vue filtrée. Elle ajoute une date pour les nouvelles publications. Les modèles déjà publiés utilisent leur date de création comme repère initial. Chaque enregistrement vérifie la version du réglage avant d’écrire. Les changements de modèle et de galerie utilisent l’invalidation du catalogue existante.

## Recette

- `npx --no-install supabase db push --local` et `npm run db:types`.
- `npx --no-install playwright test catalogue-display.spec.mjs --workers=1`.
- `npm run typecheck` et build Next.js local.

## Résultats

- Le scénario Playwright a retrouvé les six modèles automatiques avant intervention. Il a enregistré trois modèles, passé la deuxième fiche sans traduction AR et vérifié l’ordre relatif des deux fiches restantes. Le classement public des Tables basses a persisté sans modifier la liste privée. Une publication ultérieure est apparue en fin de collection.
- Le nouveau visuel a été vérifié au survol et au focus. À 390 px, le lien de collection a navigué dès le premier appui. Le retrait de la photo de la galerie, puis le retrait du modèle, ont chacun déclenché le repli. L’URL du visuel isolé et la fiche retirée ont renvoyé 404 après retrait.
- La route privée a redirigé le visiteur vers la connexion et Supabase a refusé l’écriture anonyme. Le compte de recette de Mehdi a ouvert l’écran avec un statut 200.
- Le build optimisé local configuré avec `SITE_LIVE=true` et le typecheck ont réussi. Sur ce build, à 1440 et 390 px, la collection Tables à manger vide affichait son texte de repli. Les deux liens de collection restaient visibles à l’accueil et le lien Tables à manger fonctionnait dès la première interaction, sans image associée.
- Les cinq réglages sont revenus au mode automatique et les fixtures ajoutées par le scénario ont été supprimées.
