# Revue locale des contenus et parcours V3

Les références éditoriales livrées à la racine sont la [stratégie SEO V3](../Benzart-02-Strategie-SEO-V3.md) et les [contenus V3](../Benzart-03-Contenus-V3.md). La révision part de `73b4085`. Le français conserve ses URL. Les deux pilotes utilisent « Bords naturels », ses photos publiées, son identifiant de catalogue et ses tarifs du dashboard.

## Pages à relire

| Langue | Collection repas | Fiche pilote | Livraison | Guide avec retour |
|---|---|---|---|---|
| Français | [/tables-a-manger/](http://127.0.0.1:3000/tables-a-manger/) | [Bords naturels](http://127.0.0.1:3000/tables-a-manger/bords-naturels/) | [/livraison/](http://127.0.0.1:3000/livraison/) | [Dimensions](http://127.0.0.1:3000/guides/dimensions-table-a-manger/) |
| العربية | [/ar/tawilat-taam/](http://127.0.0.1:3000/ar/tawilat-taam/) | [Bords naturels](http://127.0.0.1:3000/ar/tawilat-taam/bords-naturels/) | [/ar/tawsil/](http://127.0.0.1:3000/ar/tawsil/) | [المقاسات](http://127.0.0.1:3000/ar/maqasat/) |
| English | [/en/dining-tables/](http://127.0.0.1:3000/en/dining-tables/) | [Bords naturels](http://127.0.0.1:3000/en/dining-tables/bords-naturels/) | [/en/delivery/](http://127.0.0.1:3000/en/delivery/) | [Size guide](http://127.0.0.1:3000/en/dining-table-dimensions/) |

Les autres entrées françaises comprennent l’[accueil](http://127.0.0.1:3000/), le [guide budget](http://127.0.0.1:3000/guides/prix-table-noyer/), le [choix du plateau](http://127.0.0.1:3000/guides/noyer-naturel-ou-resine/), les [matières à l’atelier](http://127.0.0.1:3000/atelier-et-commande/#matieres) et le [projet sur mesure](http://127.0.0.1:3000/projet-sur-mesure/).

## Ce qui a été repris de la V1

Le catalogue fournit les photos, finitions, mesures, fourchettes et associations. Le même configurateur appelle le service d’estimation dans les trois langues. Le formulaire transmet la sélection signée et reçoit sa référence après enregistrement. Le stockage privé traite les photos facultatives des fiches et des projets. Le dashboard conserve le numéro, la note, la page d’entrée et l’estimation, et affiche la langue de la demande. Son rapport distingue modèle, langue, source, devis envoyés et acomptes reçus.

Le site utilise des liens de langue explicites, un attribut HTML `lang` rendu côté serveur et le sens de lecture RTL en arabe. La résidence, l’indicatif téléphonique et la langue du navigateur ne déterminent ni la langue de la page ni la destination. Le premier formulaire demande uniquement le téléphone comme champ obligatoire. L’atelier convient ensuite de la destination, des frais et du délai avant validation du devis PDF.

## Recette du 27 novembre 2026

Les trois parcours ont été exécutés sur Chrome à 390 × 844 avec écran tactile émulé. Chaque visite commence sur la livraison, ouvre la collection puis la fiche. Elle essaie une longueur personnalisée de 217 cm, revient du guide avec cette valeur et retrouve la fourchette en MAD en sélectionnant le format tarifé de démonstration. Les contrôles comparent la référence de confirmation avec la demande privée, la langue, la sélection et l’estimation hors livraison réellement enregistrées.

| Situation testée | Vérification spécifique |
|---|---|
| Résident à Marrakech, français | Délai national attaché à une livraison au Maroc et validation du téléphone sur la fiche. |
| Achat depuis l’étranger pour un domicile à Tanger, arabe | Lecture RTL, saisie du numéro en chiffres arabes orientaux, coordination avec le réceptionnaire, photo facultative lisible par l’administrateur et refusée au visiteur. |
| Commande depuis le Canada pour le Ghana, anglais | Coût et délai du transport confirmés sur devis pour toute destination internationale. Confirmation anglaise avec référence. |

Les canoniques et les alternatives réciproques sont contrôlées dans le HTML des douze pages pilotes et leur présence dans le sitemap local. Le guide budget ouvre les deux modèles avec les mêmes dimensions. Il affiche deux fourchettes uniquement si l’atelier a approuvé deux tarifs au même format. Les deux exemples V3 de tailles différentes restent des cas de démonstration.

Le build configuré avec `SITE_LIVE=true` a été servi sur la boucle locale, sur le port 3105. Les sept fiches de démonstration répondent 404 et leurs sept requêtes d’estimation répondent 409. Leurs mesures et tarifs sont exclus des collections, du comparatif et du sitemap. Les alternatives du pilote sont retirées si « Bords naturels » est indisponible. Le site de revue sur le port 3000 est désindexé.

Le build Next.js et le contrôle TypeScript passent. Les 12 scénarios Playwright et les 4 tests Node passent. La recette couvre six largeurs de 320 à 1 440 px, la galerie, la publication, l’enregistrement du devis et l’acompte idempotent. Les règles serveur, PostgreSQL et Storage ont été vérifiées avec un visiteur, un compte sans rôle, un administrateur et un administrateur révoqué. La notification en échec pendant l’arrêt de Mailpit a été reprise après son redémarrage.

Pour rejouer la recette avec la pile locale démarrée, lancer `npm run local:setup`, `npm run build`, puis `npm start`. Dans un autre terminal, lancer `npm run typecheck`, `npm test`, puis `npm run test:e2e`. Si des demandes fictives attendent leur notification, exécuter `npm run worker -- --once` jusqu’à ce que `sent` soit nul avant le test Node de la messagerie. La commande `npm run local:access` fournit les accès au dashboard. Le test de séparation production, `node tests/production-catalogue.mjs`, exige un build préparé avec `SITE_LIVE=true` et `SITE_URL=http://127.0.0.1:3105`. Reconstruire ensuite avec les réglages de revue locale.

## À valider avant publication

- L’atelier confirme les photos autorisées, les noms, les mesures réelles, les finitions et les tarifs. Pour le comparatif, obtenir deux prix validés aux mêmes dimensions. Pour les places assises, mesurer le plateau, les chaises et le piètement.
- Valider le vocabulaire des pilotes AR/EN, le numéro WhatsApp, les modalités nationales et ce qui est inclus dans chaque devis international. La licence web Champagne & Limousines et les mentions légales doivent être confirmées.
- Les garanties, certifications et cas de livraison documentés attendent les justificatifs, les conditions approuvées et l’autorisation des images. Aucun pays ni client n’est présenté comme une réalisation de l’atelier sur la base des essais.
- Après connexion du domaine, vérifier les événements consentis dans GA4 et Vercel Analytics, puis l’indexation dans Search Console. Rapprocher les visites, estimations, demandes, devis et acomptes par modèle et langue. Le pays de recherche et la destination de livraison sont deux informations distinctes.
