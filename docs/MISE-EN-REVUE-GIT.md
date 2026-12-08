# Installer le projet et transférer la revue commerciale

Un checkout Git contient le code, le lockfile, les migrations, les types Supabase, les recettes et les médias de démonstration nécessaires au site. `npm ci`, puis la préparation de Supabase décrite dans le README, permettent de construire le site. Après un premier build, `npm run typecheck` utilise les déclarations TypeScript générées par Next.js. [Installation et exploitation](../README.md) · [Procédure Supabase et sauvegardes](EXPLOITATION.md)

Pour reproduire la vérification visuelle, ouvrir le site local au port 3010 avec `BENZART_COMPONENT_REVIEW=true`, puis exécuter `node scripts/verify-detail-layout.mjs`. Le script mesure les fiches et le guide Noyer ou résine à 390, 768 et 1 440 px et enregistre ses captures dans `.local/finalisation/`.

## Résultats de la recette locale

Le checkout isolé issu de l’index Git a passé `npm ci --prefer-offline --no-audit --no-fund`, `npm run build` (68 pages générées) et `npm run typecheck`, avec la configuration Supabase locale passée au processus. Les quatre tests de `npm test` et les dix scénarios Playwright ciblés (`fiche`, `guides-dashboard`, `order-content` et `devis-dashboard`) ont réussi.

À 1 440 px, les quatre textes autonomes du guide anglais disposent de 1 302 px. Des rangées communes alignent les photos, légendes, titres, descriptions et liens de chaque comparatif. À 390 px, la hauteur suit le contenu de chaque carte. Le contrôle RTL allonge une légende arabe dans le navigateur pour vérifier l’alignement. Sur Rive transparente, Chromium rend les questions en Champagne & Limousines en FR et EN, et en IBM Plex Sans Arabic en AR. Le contrôle vérifie aussi l’indicateur unique et l’activation au clavier.

Les preuves de la recette sont `comparatif-en-1440.webp`, `descriptions-en-1440.webp` et `faq-rive-fr-1440.webp`.

## Données à transférer depuis Supabase

| Donnée | Reprise au moment de la mise en service |
| --- | --- |
| Rive transparente | Reprendre la fiche publiée `e6a09852-d95d-48ee-a55a-43bb0d6051d9`, ses traductions, ses trois photos et son offre métal à 220 × 85 × 75 cm, à partir de 17 000 MAD livraison comprise. |
| Ronde fumée | Reprendre la fiche publiée `4bd7b8f1-7839-430d-ac75-ace4b66e8ab7`, ses traductions et sa photo. Son offre à Ø 70 cm × H 47 cm commence à 7 000 MAD avec livraison au Maroc. Garder le slug du modèle de démonstration distinct du slug commercial. |
| Guides | Reprendre les versions publiées des cinq guides en FR, EN et AR, leurs slugs, leurs champs SEO, leurs cibles et leurs liens vers les modèles d’exemple. Les migrations contiennent les textes d’amorce. Les révisions éditoriales de la revue sont dans Supabase local. |
| Mise en avant | Reprendre la sélection Rive transparente puis Ronde fumée sur l’accueil, les deux photos de couverture des collections et les emplacements des guides. |
| Conditions et coordonnées | Reprendre les conditions et placements de FAQ validés, les coordonnées opérationnelles et les réseaux officiels une fois confirmés. |
| Médias | Importer les photos utilisées dans le bucket Supabase `catalogue` de l’environnement cible. Les chemins des quatre photos commerciales cités ci-dessus correspondent aux fichiers de `supabase/demo/photos/`. Associer chaque autre média éditorial publié à son enregistrement et à son autorisation. |

Les entrées de démonstration, les demandes et devis de recette, les comptes locaux et leurs secrets restent dans la pile locale. Les données réelles de l’atelier se gèrent séparément via la procédure de sauvegarde et de restauration.

## Fichiers conservés sur le poste

Les recettes locales conservent leurs captures et rapports dans `.local/`, `test-results/` et les sous-dossiers de `docs/recette/`. Les deux anciennes captures du dashboard, les références visuelles de travail et les notes de lancement privées restent sur le poste. Les fichiers Champagne & Limousines sont installés avec la licence de l’atelier. Fahkwang et IBM Plex Sans Arabic sont disponibles depuis un checkout standard.
