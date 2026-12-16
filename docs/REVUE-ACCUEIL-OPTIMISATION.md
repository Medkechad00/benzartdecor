# Revue de l’accueil Benzart Decor

Branche `ui/optimisation` · 2 décembre 2026

- [Français](http://127.0.0.1:3010/) · [English](http://127.0.0.1:3010/en/) · [العربية](http://127.0.0.1:3010/ar/)
- Le point de départ est l’accueil servi par l’aperçu local avant cette passe. Les quatre pièces jointes étaient inaccessibles dans la session. Le relevé avant modification se trouve dans `.local/home-before`.

## Photos fournies pour l’accueil et la livraison · 10 décembre 2026

Les neuf visuels distincts de `SECTIONSIMAGES` sont intégrés dans les versions FR, EN et AR. Le hero affiche la même photo dans le cadre principal et en détail sur ordinateur. Les deux photos des collections deviennent les visuels par défaut et le choix du dashboard garde la priorité. Les autres photos illustrent l’atelier, les étapes de commande, « Avant de commander » et l’ouverture de la page Livraison.

- Visuels à fournir pour compléter la série. L’atelier a besoin d’une troisième photo distincte. Le PNG et le WebP de la scie à ruban montrent la même prise de vue, donc le détail existant du plateau turquoise occupe le troisième cadre. Le bandeau « Vous avez déjà une idée de table ? » garde sa photo du catalogue. Les cartes des guides Budget et Dimensions de la table à manger utilisent aussi les photos du catalogue en attendant des couvertures dédiées. Les témoignages utilisent les images associées aux publications autorisées.
- Recette Chrome sur données fictives. Les deux pages ont été contrôlées en FR, EN et AR à 390 et 1440 px, ainsi qu’en FR à 320, 768 et 1024 px. Toutes les nouvelles images se chargent, le clavier affiche le visuel de la collection sélectionnée et les liens et métadonnées suivent la langue. La photo de livraison reste dans sa colonne à 768 et 1024 px. À 390 px avec DPR 2, les versions de 750 px du hero et de la livraison transfèrent environ 33 Kio chacune. [Relevés](../.local/section-images/browser.json)
- `npm run typecheck` et la vérification de syntaxe des deux scénarios mis à jour passent. La recette Chrome a utilisé les données fictives du dépôt sur une API locale de lecture, après l’échec de `npm run local:start` et du redémarrage de Docker Desktop. Le build de production, la mesure LCP avec le protocole de l’audit et les scénarios avec Supabase restent à vérifier.
- Captures FR. [Hero sur ordinateur](../.local/section-images/fr-hero-1440.webp) · [Hero sur mobile](../.local/section-images/fr-hero-390.webp) · [Atelier](../.local/section-images/fr-workshop-1440.webp) · [Livraison](../.local/section-images/fr-delivery-1440.webp)

## Texte sous les photos de l’Atelier

À 1 440 px, le titre démarre sous la première photo et le paragraphe sous la deuxième, avec leurs blocs alignés en haut. La largeur de lecture est limitée à 59 ch. À 390 px, le titre, le paragraphe et le lien se suivent sur le même axe. Les alignements suivent le sens de lecture en arabe.

Les liens Atelier et Livraison utilisent le même composant. Chrome confirme la même typographie, le même soulignement, la même icône par langue et les mêmes états de survol et de focus. Les trois destinations Atelier répondent en 200. Le build et TypeScript passent. [Vérifications](recette/accueil-atelier-texte/verifications.json)

[FR desktop](recette/accueil-atelier-texte/fr-1440.webp) · [FR mobile](recette/accueil-atelier-texte/fr-390.webp) · [AR desktop](recette/accueil-atelier-texte/ar-1440.webp) · [AR mobile](recette/accueil-atelier-texte/ar-390.webp)

## Atelier aligné sur la grille de l’accueil

La page entière a été revue avant et après la retouche. À 1 440 px, les trois cadres de 418 × 313 px reprennent les colonnes de la sélection. Le texte de l’Atelier démarre sur la marge de lecture de 69 px, comme la sélection et la commande. À 390 px, les cadres carrés de 189 px restent dans une bande défilable alignée sur la marge de 20 px. Le noyer brut, la résine et le plateau fini restent visibles dans cet ordre, de droite à gauche en arabe.

La sélection affiche les introductions FR, EN et AR fournies, avec la même classe typographique que le parcours de commande. Le bouton Atelier emploie la variante SECONDARY. Chrome confirme l’absence de déplacement au survol, le contour de focus de 3 px et l’ouverture des trois routes localisées. Le build et TypeScript passent. [Relevés de la page entière](recette/accueil-rythme/releves.json) · [Vérification des interactions](recette/accueil-rythme/interactions.json)

| Langue | 1 440 px | 390 px |
| --- | --- | --- |
| FR | [Pleine page](recette/accueil-rythme/fr-1440.webp) | [Pleine page](recette/accueil-rythme/fr-390.webp) |
| EN | [Pleine page](recette/accueil-rythme/en-1440.webp) | [Pleine page](recette/accueil-rythme/en-390.webp) |
| AR | [Pleine page](recette/accueil-rythme/ar-1440.webp) | [Pleine page](recette/accueil-rythme/ar-390.webp) |

## Bande photo de l’atelier

La référence jointe était inaccessible. La disposition suit les cotes du brief. Les trois photos Benzart montrent la préparation du noyer, un détail de résine et un plateau fini.

- À 1 200 px, le départ est à 170 px du bord de lecture. Les cadres mesurent 372 × 496 px, avec 34 px d’écart et 59 % du troisième cadre visible. Le titre, le paragraphe et le bouton reprennent l’axe de la première photo.
- À 390 px, la première photo entière est suivie d’un aperçu de 61 px. Un geste tactile déplace seulement la bande dans chaque langue. Le sens est inversé en AR. Le clavier permet également de parcourir la bande à 1 200 px.
- Le build de l’aperçu et `npm run typecheck` passent. Les trois boutons ouvrent leur page Atelier localisée. [Géométrie mesurée dans Chrome](recette/accueil-atelier/geometrie.json)

| Langue | 1 200 px | 390 px |
| --- | --- | --- |
| FR | [Desktop](recette/accueil-atelier/fr-1200.webp) | [Mobile](recette/accueil-atelier/fr-390.webp) |
| EN | [Desktop](recette/accueil-atelier/en-1200.webp) | [Mobile](recette/accueil-atelier/en-390.webp) |
| AR | [Desktop](recette/accueil-atelier/ar-1200.webp) | [Mobile](recette/accueil-atelier/ar-390.webp) |

## Retouche des cinq sections

La retouche part de l’aperçu précédent. Les nouvelles références jointes, dont `0cbf7b263135d8b4db74a06652364fb1`, étaient inaccessibles. Les cadrages suivent les indications du brief et utilisent les photos Benzart du catalogue local. Le hero et les rangées suivent le sens de lecture de chaque langue. La photo de préparation est cadrée en horizontal dans l’atelier, puis en portrait dans le duo du parcours.

| Langue | Pleine page à 1440 px | Pleine page à 390 px | Hero à 390 px |
| --- | --- | --- | --- |
| FR | [Desktop](recette/accueil-retouche/fr-1440.webp) | [Mobile](recette/accueil-retouche/fr-390.webp) | [Hero](recette/accueil-retouche/fr-390-hero.webp) |
| EN | [Desktop](recette/accueil-retouche/en-1440.webp) | [Mobile](recette/accueil-retouche/en-390.webp) | [Hero](recette/accueil-retouche/en-390-hero.webp) |
| AR | [Desktop](recette/accueil-retouche/ar-1440.webp) | [Mobile](recette/accueil-retouche/ar-390.webp) | [Hero](recette/accueil-retouche/ar-390-hero.webp) |

- Détails FR à 1440 px. [Hero](recette/accueil-retouche/fr-1440-hero.webp) · [Collections](recette/accueil-retouche/fr-1440-collections.webp) · [Sélection](recette/accueil-retouche/fr-1440-selection.webp) · [Atelier](recette/accueil-retouche/fr-1440-atelier.webp) · [Parcours](recette/accueil-retouche/fr-1440-parcours.webp)
- Détails AR à 390 px. [Collections](recette/accueil-retouche/ar-390-collections.webp) · [Sélection](recette/accueil-retouche/ar-390-selection.webp) · [Atelier](recette/accueil-retouche/ar-390-atelier.webp) · [Parcours](recette/accueil-retouche/ar-390-parcours.webp)
- Rive transparente, accueil à gauche et collection à droite. Les mesures de cadrage, dimensions, padding, espacement, flou, dégradé et ombre sont identiques pour les six essais. [Comparatif à 1440 px](recette/accueil-retouche/comparaison-cartes-1440.webp) · [Comparatif à 390 px](recette/accueil-retouche/comparaison-cartes-390.webp)
- Les 18 liens modèle répondent en 200 avec le bon canonique. Les deux libellés du hero tiennent à 390 px. Dans les six rendus, le contraste minimal du lien secondaire est de 12,82:1 et celui du texte du bouton principal dépasse 4,5:1. Le rendu a été testé au clavier pour le lien secondaire. [Relevés](recette/accueil-retouche/verifications.json)
- `npm run build` en mode revue, `npm run typecheck` et la recette Chrome passent. Des lectures d’images ont répondu 404 pendant la première capture simultanée à froid. Une seconde passe séquentielle a chargé tous les visuels.
- Sur le protocole mobile FR décrit ci-dessous, le H1 reste l’élément LCP. La médiane est de 1,41 s sur trois essais (988, 1 444 et 1 412 ms), contre 1,48 s avant la retouche. La photo du hero transfère toujours 34 484 octets. La page transfère 993 Kio contre 815 Kio, et le CLS médian passe de 0,03947 à 0,00794. [Relevés Chrome](recette/accueil-retouche/lcp-mobile.json)

## Direction à valider

| Section | Question du visiteur | Photo Benzart | Action |
| --- | --- | --- | --- |
| Hero | Quelle table peut convenir à ma pièce ? | Rive transparente en situation, cadrée pour montrer le contour du plateau et ses chaises. | Tables à manger avec le bouton découpé, tables basses avec le lien souligné. |
| Parcours | Comment obtenir un prix et quand recevrai-je la table ? | Détail de Rivière verte. La jonction entre le noyer et la résine illustre ce que le choix de finition change. | Consulter les modalités de livraison. |
| Témoignages | Comment le modèle se présente-t-il une fois installé ? | Vue principale avec les autres photos disponibles du même projet. Les trois exemples fictifs utilisent des photos du catalogue et sont signalés sous la carte. | Ouvrir la fiche du modèle dans la langue active. |
| Guides | Quel budget prévoir et quel espace mesurer ? | Chant et résine pour le budget. Chaises, pieds et passage pour les dimensions. | Ouvrir un guide ou consulter l’index. |

## Captures

| Langue | Pleine page | Hero | Parcours | Témoignages | Guides |
| --- | --- | --- | --- | --- | --- |
| FR · 1440 px | [Accueil](recette/accueil-optimisation/fr-1440.webp) | [Hero](recette/accueil-optimisation/fr-1440-hero.webp) | [Parcours](recette/accueil-optimisation/fr-1440-parcours.webp) | [Témoignages](recette/accueil-optimisation/fr-1440-temoignages.webp) | [Guides](recette/accueil-optimisation/fr-1440-guides.webp) |
| FR · 390 px | [Accueil](recette/accueil-optimisation/fr-390.webp) | [Hero](recette/accueil-optimisation/fr-390-hero.webp) | [Parcours](recette/accueil-optimisation/fr-390-parcours.webp) | [Témoignages](recette/accueil-optimisation/fr-390-temoignages.webp) | [Guides](recette/accueil-optimisation/fr-390-guides.webp) |
| EN · 1440 px | [Accueil](recette/accueil-optimisation/en-1440.webp) | [Hero](recette/accueil-optimisation/en-1440-hero.webp) | [Parcours](recette/accueil-optimisation/en-1440-parcours.webp) | [Témoignages](recette/accueil-optimisation/en-1440-temoignages.webp) | [Guides](recette/accueil-optimisation/en-1440-guides.webp) |
| EN · 390 px | [Accueil](recette/accueil-optimisation/en-390.webp) | [Hero](recette/accueil-optimisation/en-390-hero.webp) | [Parcours](recette/accueil-optimisation/en-390-parcours.webp) | [Témoignages](recette/accueil-optimisation/en-390-temoignages.webp) | [Guides](recette/accueil-optimisation/en-390-guides.webp) |
| AR · 1440 px | [Accueil](recette/accueil-optimisation/ar-1440.webp) | [Hero](recette/accueil-optimisation/ar-1440-hero.webp) | [Parcours](recette/accueil-optimisation/ar-1440-parcours.webp) | [Témoignages](recette/accueil-optimisation/ar-1440-temoignages.webp) | [Guides](recette/accueil-optimisation/ar-1440-guides.webp) |
| AR · 390 px | [Accueil](recette/accueil-optimisation/ar-390.webp) | [Hero arabe](recette/accueil-optimisation/ar-390-hero.webp) | [Parcours](recette/accueil-optimisation/ar-390-parcours.webp) | [Témoignage à trois photos](recette/accueil-optimisation/ar-390-temoignages.webp) | [Guides](recette/accueil-optimisation/ar-390-guides.webp) |

## Recette

- Dans le HTML initial de chaque langue, un seul H1, présence des liens vers les deux collections, les modèles, les guides et la livraison, description et Open Graph localisés, canonique et trois hreflang réciproques. Les destinations contrôlées répondent en 200. Le sitemap contient les trois accueils et le serveur de revue renvoie `noindex, nofollow`.
- Au clavier, Entrée et les flèches sélectionnent les photos ou le témoignage selon le contrôle qui a le focus. Les flèches suivent le sens de lecture, le compteur garde sa place et la première photo revient à la sélection au changement de témoignage. Le catalogue de démo fournit trois vues pour Rive transparente et une seule pour chacun des deux autres projets.
- Guides vérifiés à 1440 et 390 px dans les trois langues. Les titres et les actions sont alignés par rangée sur desktop, les cartes se développent avec le texte et le lien d’index précède les images sur mobile. Les actions du hero conservent leur géométrie au survol.
- À 1024 px, les deux actions sont empilées. Rapport minimal calculé entre le texte du lien secondaire et les pixels les plus clairs sous le libellé, de 9,28:1 en FR et EN à 10,12:1 en AR.
- Avec `SITE_LIVE=true` sur un serveur local distinct, les accueils FR, EN et AR répondent en 200 et omettent la section de témoignages en l’absence de publication. L’index des réalisations et la variante portrait de la photo d’aperçu répondent en 404.
- `npm run typecheck` et le build optimisé de l’aperçu passent. `npm test` donne 3 tests sur 4. L’assertion de reprise de messagerie attendait `envoyee` et a reçu `attente` après le redémarrage de Mailpit.

## Performance mobile FR

Protocole de l’[audit SEO](AUDIT-SEO-POST-UI.md). Chrome 158, viewport 390 × 844, DPR 2, CPU ralenti ×4, latence 80 ms, débit descendant 1,6 Mbit/s et montant 750 kbit/s. Un passage de préchauffage, puis trois contextes neufs à cache navigateur désactivé. Relevé sur le build optimisé.

| Version | Élément retenu par Chrome | Essais LCP | Médiane | Transfert médian | CLS médian |
| --- | --- | --- | --- | --- | --- |
| Accueil de référence | Photo Rive transparente, 750 px | 1 780 / 1 680 / 1 640 ms | 1,68 s | 628 Kio | 0,00034 |
| Premier hero plein cadre | Photo Rive transparente, 828 px | 4 032 / 3 920 / 4 004 ms | 4,00 s | 956 Kio | 0,03944 |
| Aperçu livré | H1 du hero | 1 032 / 1 492 / 1 480 ms | **1,48 s** | 815 Kio | 0,03947 |

La médiane de page baisse de 0,20 s par rapport à l’audit, avec un élément LCP différent. La photo prioritaire est chargée dans les trois essais finaux. Le cadrage AVIF de 640 px transfère 34 484 octets et termine entre 1,11 et 1,16 s après le début de la navigation. Ce temps mesure la fin du transfert de l’image. Le transfert total augmente de 187 Kio et le CLS passe de 0,00034 à 0,03947. [Résultats Chrome](recette/accueil-optimisation/lcp-mobile.json)
