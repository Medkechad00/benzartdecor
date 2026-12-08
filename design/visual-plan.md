# Guides et Atelier · composition du 3 décembre 2026

## Révision Atelier du 4 décembre 2026

Deux compositions documentaires remplacent les trois répétitions. Même famille typographique, mêmes surlignages et mêmes liens éditoriaux que l’accueil. Le brief actuel prime les quotas de hauteur et l’interdiction générique de légendes de la skill design consultée.

| Section | Question et visuels réels | Composition desktop et mobile | Source, cadrage et traitement |
| --- | --- | --- | --- |
| Ouverture | Que regarde-t-on avant de dessiner le plateau ? Une scène de deux planches brutes dans leur cadre. | Fil d’Ariane puis H1 sur la grille. Dessous, photo sur environ 2/3, note en tête du tiers restant. Mobile : H1, image, note et lien étapes. | `public/photos/atelier.webp`, 960×1280. Carré desktop avec point focal 50 % / 40 % après comparaison au portrait : les deux rives naturelles et l’intervalle restent présents, une partie du cadre métallique sort du champ. Le 4/5 reste au mobile. Aucun panoramique. Photo prioritaire ; note à côté, aucun texte superposé. Source Benzart existante, réemploi demandé ; aucune provenance Rive transparente inférée. |
| Étude Rive transparente | Où le noyer rejoint-il la surface transparente ? Deux vues d’une même pièce. | Vue entière environ 62 %, détail 38 %, mêmes bords supérieur et inférieur. Dessous, une ligne éditoriale modèle/observation/lien. Mobile : vues empilées séparées de 12 px, ensemble 4/3 puis détail 16/9, avant texte et action. | `supabase/demo/photos/rive-transparente.webp` et `rive-detail.webp`, chacune 960×1280. Vue entière avec deux extrémités ; détail resserré à ×1,7 sur le chant avant et la résine au contact du noyer, sans modifier l’asset. Next Image, lazy, sizes proportionnés. |
| Identité, choix, commande, livraison | Qui répond et comment avancer ? | Chapitres existants conservés ; aucune section répétant la fabrication. Note identité déplacée après l’étude pour préserver la lecture des deux échelles. | Zéro visuel supplémentaire. Les FAQ sont intégrées par le parent en fin de parcours. |

La hauteur suit la photo et les paragraphes réels. Aucun min-height de section, centrage vertical ou padding d’écran n’est ajouté. Les règles nouvelles sont contenues dans un CSS module Atelier ; les autres pages restent intactes.

Direction documentaire et éditoriale, dans le système de l’accueil validé. Le designer et le rédacteur ont convenu de l’ordre et du contrat `editorialPagesCopy` avant intégration. Le texte répond à une décision ; aucune longueur artificielle n’est imposée.

## Grille et rythme

Conteneur existant 90rem maximum, gouttières `clamp(1.25rem,4.8vw,4.5rem)`. Titres jaunes inline clonés à chaque ligne. Lecture 62ch maximum. Espacement entre sections `--space` (52–96px). Desktop : ouverture 5/7 ou texte seul ; chapitres utiles 4/8 ; comparaisons 6/6. Mobile sous 760px : texte puis photo, une colonne, marges 20px, aucune hauteur fixe. Arabe : ordre logique RTL, pas de tracking latin.

| Page / section | Décision et contenu | Visuels exacts | Composition, cadrage et mobile |
|---|---|---|---|
| Budget / ouverture | Comprendre comment comparer un budget | 0 : réserver la force visuelle au comparatif | H1 large, intro 62ch |
| Budget / comparaison | À dimensions constantes, qu’est-ce qui change dans le plateau ? | 2 : `bords-naturels.webp`, `rive-transparente.webp` | Deux photos carrées grandes, point focal 50% 55%, titres et légendes associés ; empilées au mobile. Les photographies ne prétendent pas être à l’échelle. Liens même configuration. |
| Budget / cost | Dimensions, dessin et résine | 0 : informations à rapprocher du devis | Titre 4/12, texte et items 8/12 |
| Budget / quote | Estimation, devis et livraison | 0 : lecture pratique | Même axe avec séparation fine |
| Budget / suite | Commencer une estimation | 0 | Fond wash, titre + explication + bouton collection et lien matière |
| Repas / ouverture | Choisir le format d’après ses chaises et sa pièce | 1 : `rive-face.webp` | Texte 5/12, photo 7/12 carrée focal 50% 62%, chaises visibles ; mobile texte puis photo |
| Repas / measure | Quelles mesures relever ? | 0 | Titre et relevés explicites, grille d’items sans cartes décoratives |
| Repas / layout | Comment tester l’encombrement ? | 0 | Étapes et exemple textuels, lecture 62ch |
| Repas / chairs | Les chaises et le piètement | 0 : la photo d’ouverture permet déjà ce repérage | Chapitre 4/8 |
| Repas / checklist et suite | Que transmettre, puis où reprendre ? | 0 | Checklist sur wash et retour modèle/conﬁguration, sinon collection |
| Café / ouverture | Vérifier longueur, hauteur et circulation autour du canapé | 1 : `ronde-fumee.webp` | Photo carrée focal 50% 45%, canapé et plateau visibles |
| Café / measure, layout, height | Relever les mesures, tracer, essayer assise et duo | 0 : les gestes réels se décrivent précisément | Chapitres 4/8 et items ; pas d’image donnant de fausses cotes universelles |
| Café / checklist et suite | Emporter ses mesures dans le choix de modèle | 0 | Fond wash, ReturnGuide |
| Matière / ouverture | Noyer naturel ou résine ? | 1 : `rive-detail.webp` | Photo du chant transparent, cadrage carré 50% 55% |
| Matière / comparaison | Lire les deux surfaces | 2 : `bords-naturels.webp`, `rive-transparente.webp` | Comparatif large 6/6, même traitement que budget |
| Matière / grain, choice | Variations du noyer puis décision avec lumière de la pièce | 0 | Chapitres 4/8 |
| Matière / suite | Voir le modèle puis comparer à format égal | 0 | CTA collection et guide budget |
| Atelier / ouverture et identity | Qui fabrique, où, comment échanger ? | 1 : `public/photos/atelier.webp` | Photo portrait 4/5, atelier réel, focal 50% 55%. Texte puis photo au mobile |
| Atelier / wood | Lire les veines et les bords | 1 : `rive-detail.webp` | Carré détail 50% 55%, texte adjacent et lien matière |
| Atelier / choices | Ce que le client peut choisir | 0 | Items en 3 colonnes desktop, une mobile |
| Atelier / finished | Une table achevée de l’atelier | 1 : `rive-transparente.webp` | Photo large avec cadrage 4/3 et texte adjacent. Aucune assertion de client/livraison inventée. |
| Atelier / order | Comment passer du projet à la fabrication ? | 0 | Lignes ordonnées, détails de devis et acompte faciles à scanner |
| Atelier / delivery | Où, quand, montage | 0 | Chapitre ancré `livraison`, lien page dédiée |
| Atelier / contact | Que partager pour commencer ? | 0 | Invitation et bouton projet, lien contact |

## Sources d’images

Photos existantes Benzart du dépôt, déjà employées sur l’accueil et le catalogue local. Inspection visuelle effectuée : atelier = deux planches brutes dans un cadre ; naturel = plateau sombre avec bords clairs ; transparente = bois et résine avec chaises ; face = chaises et piètement ; fumée = table devant canapé ; détail = chant noyer/résine. Sources 960×1280, sauf `noyer-detail.webp` 606×1280, montrant surtout de la résine verte en préparation : non retenue pour illustrer le veinage du noyer. Pas de stock ni génération. Autorisation de réemploi issue du brief sur les vrais éléments disponibles ; pas de nouvelles autorisations client/témoignage inférées. Images servies par Next Image, dimensions réservées, sizes adaptés et lazy hors première image.

## Arbitrage de méthode

Ressource consultée : skill `design-taste-frontend`. Ses principes de grille, réalité des assets et clarté rédactionnelle sont retenus. Le brief impose le système de l’accueil et des légendes utiles : aucune palette tirée au sort, aucun contact fictif, aucune hauteur d’écran forcée, aucune animation ajoutée par quota. Contrôle final dans l’aperçu réel, piloté avec le parent.
## Dernière passe sur les pages publiques

Plan accordé avec le rédacteur avant intégration. Toutes les photos sont Benzart, déjà présentes dans le projet. Les réalisations utilisent exclusivement les fichiers autorisés de chaque publication. Aucun nouveau visuel commercial ou client n'est ajouté.

| Page / section | Décision / action | Visuel et composition |
|---|---|---|
| Livraison / ouverture | Localiser la situation de réception avec trois ancres | 1 photo catalogue `supabase/demo/photos/rive-face.webp` (960 × 1280), table et chaises visibles à 50 % 60 %, cadre 4/3 élargi, texte et ancres avant photo mobile. Photo prioritaire, alt localisé sans assertion de livraison. |
| Livraison / destinations | Séparer délai national, commande depuis l’étranger vers le Maroc et expédition hors Maroc | 0 photo. Les deux premières situations forment la colonne Maroc. L’autre colonne est consacrée au devis international. Mobile, liste sans changement d’ordre. |
| Livraison / accès | Relever destination, dimensions et accès puis lire le poste livraison sur le devis | 0 photo. Fond wash et liste en trois colonnes, puis section courte de lecture, une colonne au mobile. |
| Livraison / suite | Transmettre le projet avec sa destination ou poser une question | 0 photo. Titre et actions en deux colonnes, bouton projet et lien éditorial de contact. |
| Contact / ouverture et canaux | Choisir entre message WhatsApp, appel et e-mail selon leurs usages | 0 photo. Titre et introduction 5/12, options 7/12 sur lignes séparées. Premier canal disponible comme CTA principal, autres liens éditoriaux. Texte puis canaux au mobile. |
| Contact / préparer et suite | Retrouver quoi envoyer pour un devis, un choix, une visite. Reprendre par le formulaire ou un modèle. | 0 photo. Trois entrées en lignes denses, puis suite par liens éditoriaux. |
| Confidentialité et légales / ouverture, index et texte | Identifier la politique et atteindre une section précise. Contacter l’atelier pour les droits ou la réutilisation. | 0 photo. Sommaire de 4/12 à côté des sections en 8/12, textes en 65ch et titres jaunes. Sommaire puis sections sur mobile. Messages de revue préservés. |
| Réalisations / liste | Choisir une table installée à examiner | 1 vraie photo publiée par réalisation. Index photo en 2 colonnes, 1 au mobile. Cadrage 4/3 adapté avec titre, données autorisées et lien explicite. Pas de photos de catalogue dans cet index. |
| Réalisation / détail | Examiner l’installation, lire le témoignage et retrouver un modèle publié | 1 à 3 photos autorisées, galerie existante et miniatures si disponibles. Galerie 7/12, citation 5/12 avec langue/texte original. Titre puis galerie, témoignage et CTA sur mobile. |
| Réalisations / suite | Décrire son projet, retourner à l’index depuis un détail | 0 photo. Bouton projet et lien éditorial de retour selon la page. |
| 404 | Reprendre la navigation à partir d’un lien valide | 0 photo. Titre jaune, explication, bouton accueil et liens collections dans la langue active. |
| Fiche modèle | Examiner les photos, ajuster dimensions et finition, lire l’estimation puis envoyer ses choix | Photos réelles existantes, grand visuel et miniatures à gauche en lecture LTR, configuration à droite. À 390 px, titre puis galerie et configuration. Estimation proche de l’action, liens guide et livraison comme appuis à la décision. |
| Projet et formulaires | Commencer même sans cotes définitives, relire les champs, vérifier la confirmation | 0 photo pour garder le formulaire tôt. Colonne courte de préparation et formulaire principal. Confirmation à la place de l’envoi avec référence et lien contextuel, sans nouvel écran artificiel. |
