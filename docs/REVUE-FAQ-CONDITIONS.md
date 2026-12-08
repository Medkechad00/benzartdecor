# Recette locale · FAQ et conditions de commande

Ouvrir **Réglages → FAQ et conditions de commande** à l’adresse `/dashboard/reglages/commande/`. Le lien **Conditions** ouvre `/dashboard/reglages/commande/?vue=conditions`.

Dans **FAQ**, une question a un identifiant et trois traductions. Les cases **Utilisé sur** choisissent ses groupes publics. Chaque groupe conserve son propre ordre. Une traduction s’affiche lorsque la question et la réponse sont renseignées. Les ancres historiques restent disponibles lorsqu’une question est retirée de son groupe. Dans **Guides**, le choix **Ajouter une condition partagée** insère un repère dans un paragraphe éditorial. Les vues publique et privée affichent le texte localisé.

| Fait centralisé | Valeur initiale | Emplacements |
| --- | --- | --- |
| Délai habituel au Maroc et point de départ | Quatre à cinq semaines de la réception de l’acompte à la livraison de la table | Étapes et FAQ de l’accueil, bloc pratique des fiches, Atelier, Livraison, guides Budget et Commander depuis l’étranger lorsque leurs champs sont liés |
| Taux d’acompte et part du solde | 50 % du total du devis, livraison comprise, selon le calcul existant | Étapes de commande de l’Atelier, libellé et calcul à la finalisation des nouveaux devis |
| Présentation des frais de livraison | Estimation en MAD pour la table hors livraison. Frais et modalités de livraison détaillés séparément dans le devis | Étapes de l’accueil, fiches et message WhatsApp, FAQ Commande, Livraison, mentions légales pour la mention de l’estimation, guides liés et enregistrement des futures estimations |

**Décisions confirmées par Mohamed.** Au Maroc, compter habituellement quatre à cinq semaines entre la réception de l’acompte par l’atelier et la livraison de la table au domicile du client. Pour l’international, le devis précise le délai selon la destination. L’acompte représente 50 % du total convenu, frais de livraison compris. Sur 10 000 MAD livraison comprise, l’acompte et le solde sont de 5 000 MAD chacun. L’estimation initiale de la fiche reste hors livraison. Le devis distingue les frais à déterminer de la livraison offerte à 0 MAD. [Documentation métier](../Benzart-01-PRD.md#conditions-de-commande-confirmées-par-mohamed)

La migration `202612070003_order_content.sql` importe les questions et leurs placements, puis relie aux conditions les seuls champs historiques de guides qui correspondent exactement à la source importée. Le reste du brouillon et de la version publiée conserve son contenu. Les ajustements futurs des conditions agissent au rendu des champs liés. Les estimations déjà enregistrées gardent leur instantané. Les devis finalisés continuent de lire la langue, les libellés et le taux qu’ils ont archivés.

## Commandes locales

- `npx --no-install supabase db push --local`, puis `npm run db:types`.
- `ORDER_TEST_URL=http://127.0.0.1:3021` avec `npx --no-install playwright test order-content.spec.mjs --workers=1` pour cibler le serveur optimisé local.
- `npm run typecheck` et `npm run build`.

## Recette observée

- La migration et la génération des types ont abouti sur Supabase local. Le build optimisé a compilé et généré 68 routes.
- Le typecheck et les quatre tests de `npm test` ont réussi, dont le contrôle de l’instantané d’estimation avec son libellé de livraison.
- Le scénario Playwright `parcours-commercial-migration.spec.mjs` a réussi à 390 px dans les cas tarifé et sur devis. Il couvre le seuil de tarification, la demande, les valeurs enregistrées, le PDF et le texte du lien WhatsApp sans envoi.
- Deux scénarios Playwright réussis sur le build optimisé. Après modification et rechargement à 390 px, le délai de recette de six à sept semaines est visible sur 18 pages anonymes, couvrant l’accueil et sa FAQ, les fiches, l’Atelier, la Livraison et les deux guides liés dans les trois langues. Les valeurs brutes des brouillons et des révisions publiées des guides sont identiques avant et après l’essai.
- Le devis fictif V1 à 14 000 MAD a été réimprimé après le changement de taux. La comparaison des deux PDF donne le même texte et le même rendu pixel à pixel. Le taux de recette à 40 % et le montant de 5 600 MAD concordent dans V2. L’estimation d’origine est inchangée.
- La question sur le veinage a été modifiée et déplacée sur l’accueil, puis retirée de l’accueil seul. Elle est restée sur la fiche. Une traduction arabe incomplète est restée invisible. Le CTA d’un guide de recette a ouvert l’ancre existante des informations d’accès sur Livraison. L’ouverture anonyme du dashboard a redirigé vers la connexion et l’écriture anonyme en base a été refusée.
- Après les essais, la base locale contient de nouveau la plage de quatre à cinq semaines, l’acompte à 50 % et l’ordre initial de la FAQ d’accueil. La demande et le guide fictifs ont été supprimés.

## Vérification des conditions confirmées le 7 décembre 2026

La migration locale `202612070004_confirmed_order_start.sql` précise la réception de l’acompte par l’atelier. Le rendu commun précise la livraison à domicile au Maroc. Les textes de l’Atelier indiquent que le taux s’applique au total livraison comprise. La vérification à 390 px a couvert six pages publiques par langue, dont les deux guides liés. Les réglages conservent quatre à cinq semaines et 50 %.

Trois devis de recette en FR, EN et AR ont été finalisés avec 9 000 MAD pour la table et 1 000 MAD de livraison. Chacun affiche 10 000 MAD au total, 5 000 MAD d’acompte et 5 000 MAD de solde, y compris après rechargement de V1. Des frais vides restaient à renseigner et bloquaient la finalisation. Une valeur de 0 MAD s’affichait comme telle. Les instantanés d’estimation ont été comparés avant et après finalisation, puis les demandes fictives ont été supprimées.
