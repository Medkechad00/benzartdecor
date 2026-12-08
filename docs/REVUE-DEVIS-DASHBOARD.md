# Recette locale · Reprise des devis

Ouvrir **Demandes → dossier → Préparer le devis PDF**. Le chemin direct est `/dashboard/demandes/<référence>/devis/`. Le bouton **Enregistrer le brouillon** conserve la désignation, les deux montants et le champ existant « Destination et délai convenus ». Un montant de livraison vide reste à définir. Une valeur de 0 MAD indique une livraison offerte.

**Finaliser V1** ouvre la première version datée. L’historique permet de rouvrir et d’imprimer chaque version. Depuis une version finalisée, **Ouvrir le brouillon** reprend ses valeurs comme point de départ de la correction suivante. Le passage au statut « Devis PDF envoyé » reste l’action du dossier après transmission au client.

La migration `202612070001_inquiry_quotes.sql` ajoute un brouillon par demande et des versions datées distinctes. Elle réutilise le contrôle atelier avec TOTP. Le RPC vérifie le numéro de révision sous verrou pour refuser les écritures concurrentes devenues obsolètes. Les versions conservent aussi les libellés, la langue et les conditions imprimées à la finalisation. L’estimation d’origine reste dans la demande. Les dossiers historiques restent lisibles sans reprise de données.

## Commandes locales

- `npx --no-install supabase db push --local` puis `npm run db:types`.
- `npm run typecheck`, `npm run build` et `npm test`.
- `npx --no-install playwright test devis-dashboard.spec.mjs site-trilingue.spec.mjs parcours-commercial-migration.spec.mjs --workers=1`.

## Résultats

- Build et typecheck réussis. Les quatre tests de `npm test` ont réussi.
- Les trois scénarios de `site-trilingue.spec.mjs` ont réussi avant et après le changement du devis. Le test cible le menu visible de l’en-tête et vérifie l’URL et la langue après chaque changement. Aucun défaut du site n’a été reproduit dans ces scénarios.
- Les deux scénarios de `devis-dashboard.spec.mjs` ont réussi. Deux sessions distinctes ont vérifié la persistance, le refus d’une sauvegarde obsolète, le dossier ancien, la finalisation de V1 puis V2, la réimpression de V1 et le refus d’accès anonyme. La demande arabe sur devis a conservé son estimation d’origine et distingue les frais vides de la livraison à 0 MAD.
- Le scénario commercial existant a réussi sur mobile. Le PDF V1 de recette a été extrait et vérifié visuellement sur une page. Il présente 13 500 MAD pour la table, 500 MAD pour la livraison et 14 000 MAD au total, ainsi que la désignation et le délai en anglais. V2 affiche 15 000 MAD. Le statut de la demande n’a pas changé à l’impression.
