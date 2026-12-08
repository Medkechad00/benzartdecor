# Revue design · Guides et Atelier

## Atelier : compositions affinées le 4 décembre 2026

Les trois blocs photographiques ont été remplacés par deux compositions : une scène de bois brut et une étude de Rive transparente à deux échelles. L’image brute reste une scène d’atelier, sans provenance commune supposée avec la pièce finie. Trois sources Benzart 960×1280 inspectées directement : `public/photos/atelier.webp`, `supabase/demo/photos/rive-transparente.webp`, `supabase/demo/photos/rive-detail.webp`. Aucune photo ni affirmation d’un autre projet n’a été ajoutée.

Le cadrage initial 4/5 desktop a été affiné vers un carré focalisé à 50 % / 40 % : il garde les deux rives et l’espace entre les planches tout en retirant environ 208px de hauteur par rapport au 4/5. Le cadre métallique est partiellement hors champ. Sur mobile, 4/5 conserve davantage de contexte. Le H1 desktop occupe la largeur de grille et tient sur une ligne en français, au lieu d’isoler Marrakech. Les deux vues de Rive transparente ont la même ligne de base ; le détail agrandi ×1,7 montre la rencontre du noyer et de la résine. Sur mobile elles restent proches, séparées de 12px, avant l’observation et le lien.

Les textes définitifs FR/EN/AR ont été rédigés par l’agent contenu, puis la note sous les deux vues a été raccourcie avec lui pour conserver une seule rangée courte. Les modèles latins sont isolés avec `bdi` en arabe. Lien de commande explicite vers `#order`, lien modèle localisé avec `tablePath`, et FAQ Atelier du parent insérée avant la conclusion.

Paires mesurées sans changement de palette : encre #20211d / papier #fff : 16,19:1 ; secondaire #51534c / papier : 7,80:1 ; encre / jaune #f5d340 : 11,01:1 ; focus #745900 / papier : 6,62:1. Aucun texte sur photo. Aucune animation, dépendance ou hauteur minimale de section ajoutée.

Les preuves de recette et captures avant/après sont regroupées dans [le rapport Atelier](../docs/REVUE-ATELIER-FINALISATION.md). La recette finale passe sur les 12 cas FR/EN/AR à 1440, 768, 390 et 320 px : absence d’overflow, trois images chargées, alignements, ancre de commande et destinations modèle 200. Les captures desktop/mobile FR et AR ont été inspectées. Les contrôles métier, juridiques et le build global appartiennent au lot du parent.

## Réalisé

Quatre guides et Atelier composés en FR, EN et AR. Collaboration rédaction/design en amont via contrat `editorialPagesCopy`, puis correction conjointe des descriptions de matière pour correspondre aux photographies effectivement retenues. Les modules anciens de ces pages ont été retirés des composants généralistes.

Photos originales du dépôt inspectées individuellement avant choix. Aucun asset de stock, rendu généré ni témoignage fictif ajouté. Budget : deux grandes photos de comparaison ; dimensions : une photo de contexte et quatre chapitres de mesures ; Atelier : trois photos (préparation, rive, table finie). Texte de légende explicite sur la différence entre photographie et configuration comparée.

## Contrôle des captures

Première passe inspectée : `docs/recette/guides-atelier/budget-fr-1440.webp`, `guide-fr-1440.webp`, `workshop-fr-1440.webp`.

- Budget : les deux photos occupent ensemble la largeur du conteneur, surface de bois lisible ; contenu de comparaison au-dessus des explications de devis. Jaune suit chaque ligne du H1/H2. Après inspection, alignement des titres et liens comparatifs affiné par sous-grille pour absorber les différences de longueur de légendes.
- Dimensions repas : photo montre chaises et piètement ; relevés, essai au sol, hauteur et checklist se suivent. Correction du ton du bouton retour, désormais sombre sur fond clair avec icône jaune.
- Atelier : trois temps visuels distincts, détails pratiques accessibles par ancre depuis l’ouverture et chapitre livraison. Correction de la photo d’ouverture, dont une hauteur maximale empêchait l’alignement sur la marge droite ; cadre portrait conservé, grille rééquilibrée.

Les captures finales et la suite mobile/RTL sont en cours de vérification dans la recette du parent ; ne pas confondre cette première inspection avec leur validation définitive.

## Couleurs mesurées

Calcul sRGB sur les tokens utilisés, sans texte superposé aux photos : encre/papier 16,19:1 ; encre/jaune 11,01:1 ; texte secondaire/papier 7,80:1 ; texte secondaire/wash 7,13:1 ; focus/papier 6,62:1. Ces paires couvrent le texte et les titres de ces composants. Les états globaux restent ceux de l’accueil.

## Vérifications et limites

- `npm run typecheck` : passé après intégration puis après nettoyage des anciens composants.
- Gate skill armé puis lancé sur le guide budget ; résultat attendu. Les règles qui imposent palette aléatoire, texte sur une seule page, faux contacts, quotas d’animation et hauteur d’écran ne définissent pas la conformité au brief de ce projet.
- Tests de parcours, redirections, HTML, métadonnées et captures 390/1440 : responsabilité du parent, preuves enregistrées dans `docs/recette/guides-atelier`.
- Revue clavier/RTL complète, 320px et tablette : ne pas déclarer passée avant réception des preuves.

## Évaluation initiale

| Dimension | État | Éléments observés |
|---|---|---|
| Clarté de la décision | Passe | Titres et sections spécifiques aux quatre décisions |
| Hiérarchie/typographie | Passe à 1440 FR | Surlignage multiligne, corps de l’accueil, niveaux sémantiques |
| Grille/espacement | Corrigé, reprise de capture prévue | Comparatif et photo Atelier alignés |
| Authenticité des visuels | Passe | Assets Benzart inspectés, légendes cohérentes |
| Couleur/accessibilité | Paires de texte passent | Ratios ci-dessus ; interactions globales conservées |
| Responsive/interactions | En cours | Première passe desktop seulement inspectée ici |
| Cohérence/performance | Partiel | Composants de l’accueil réutilisés, Next Image et sizes ; pas de mesure CWV nouvelle |

## Dernière passe publique

La sortie de la maquette a été démarrée par la lecture du PRD, des contenus métier, des routes et de l’aperçu 3010. À 390 et 1440 px, l’accueil existant rend sa version validée, la fiche Rive transparente rend déjà cinq éléments d’image (visuel principal et contrôles) et l’index Réalisations répond 404 en l’absence de témoignage publié. Le contrôle de départ a aussi couvert Livraison et Contact FR et AR, Projet sur mesure FR et les deux pages juridiques FR.

| Gabarit | Changement | Dépendance propriétaire |
|---|---|---|
| Livraison | Introduction, trois entrées directes, cas Maroc et international, préparation de l’accès, coût et destination | Aucune nouvelle promesse commerciale |
| Contact | Canaux configurés, explication pour chacun, premier message, orientation modèle ou projet | Confirmer les profils officiels Instagram et Pinterest avant de les afficher |
| Confidentialité | Même texte de référence en FR, EN et AR, sommaire et liens repérables | Durées de conservation, régions de traitement, transferts et statut de la démarche CNDP |
| Mentions légales | Même texte de référence en FR, EN et AR, sommaire et liens repérables | Identifiants professionnels, responsable de publication, adresse légale, coordonnées complètes de l’hébergeur |
| Réalisations et détail | Une photo publiée par carte, jusqu’à trois dans le détail, citation et original préservés, retour au modèle s’il est disponible | Récit, données autorisées, photos et accord des propriétaires |
| 404 | Action vers l’accueil et liens de collections dans la langue active | Aucune |
