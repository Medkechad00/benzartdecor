# Benzart Decor · Revue des composants publics

Branche `ui/optimisation`. Textes délégués à `website-content-specialist` et direction visuelle à `ui-ux-design-specialist`. L’aperçu utilise les pages Next existantes et le catalogue local. Il exige une activation explicite et des URL de site et de base locales.

| Langue | Accueil | Tables à manger |
| --- | --- | --- |
| FR | [Accueil](http://127.0.0.1:3010/) | [Collection](http://127.0.0.1:3010/tables-a-manger/) |
| EN | [Home](http://127.0.0.1:3010/en/) | [Dining tables](http://127.0.0.1:3010/en/dining-tables/) |
| AR | [الرئيسية](http://127.0.0.1:3010/ar/) | [طاولات الطعام](http://127.0.0.1:3010/ar/tawilat-taam/) |

## Guides et collections · 3 décembre 2026

- Les quatre articles de l’index utilisent la carte de l’accueil validé. La carte budget a été comparée sur l’accueil et l’index à 1 440 et 390 px en FR, EN et AR. Le ratio, le cadrage, les textes, les espacements, le lien, le survol et le focus correspondent.
- Les collections reprennent le composant de la sélection d’accueil. Comparaison à largeur égale pour Rive transparente et Cadre géométrique dans les trois langues. Les cadrages et la position du texte correspondent, et le flou de 7 px reste appliqué derrière le texte sur la photo claire et la photo sombre.
- Les douze fiches guide ont une photo Benzart et un texte alternatif localisé. L’article s’ouvre sur le titre et son introduction, puis sur la photo en mobile. La colonne la plus large accueille la photo en desktop. Le corps de lecture sous l’ouverture est limité à 68 ch. L’ouverture reprend le premier paragraphe du guide de dimensions FR et des guides de matière. Les autres guides gardent leurs paragraphes sous l’intertitre correspondant et ouvrent avec un résumé.
- Vérification de 24 URL par rapport au relevé initial. Les H1, les métadonnées, les URL et les liens internes existants ont été conservés. Les paragraphes et intertitres des guides sont toujours présents. Les douze fiches figurent dans le sitemap. Le titre long du guide budget FR et le RTL ont été vérifiés à 1 440 et 390 px. Le build optimisé et `npm run typecheck` passent. [Résultats de recette](recette/guides-collections/verifications.json)

[Liste des guides](recette/guides-collections/liste-guides.webp) · [Collection Tables à manger](recette/guides-collections/collection-tables.webp) · [Fiche complète du guide budget](recette/guides-collections/fiche-guide.webp)

## Retouche · diagonale RTL et bouton secondaire

| Vue | Captures |
| --- | --- |
| Bandeau arabe | [390 px](recette/composants-publics-cta/bandeau-ar-390.webp) · [1440 px](recette/composants-publics-cta/bandeau-ar-1440.webp) · [320 px](recette/composants-publics-cta/bandeau-ar-320.webp) |
| Diagonale française | [1440 px](recette/composants-publics-cta/bandeau-fr-1440.webp) |
| Boutons côte à côte | [Fond clair](recette/composants-publics-cta/boutons-fond-clair.webp) · [Sur photo](recette/composants-publics-cta/boutons-sur-photo.webp) |

La grille suit le sens de lecture. En AR, le texte est en haut à droite et le groupe d’actions en bas à gauche. L’action principale se lit à droite de la secondaire à 390 px et sur desktop. À 320 px, les boutons passent sur deux lignes avec l’action principale en premier. La photo conserve son orientation et le dégradé suit la position du texte.

Chrome a vérifié les libellés, les destinations, la découpe et l’absence de débordement en FR, EN et AR à 320, 390, 768, 1024 et 1440 px. Le bandeau touche le footer à 0 px dans les quinze configurations. Le survol du secondaire remplit uniquement le pavé flèche. Le focus, le survol et l’activation préservent la hauteur et la position. La variante est utilisée sur le second bouton du hero, le retour vers les tables du bandeau et l’accès aux tables basses en fin de page Livraison. Le build et TypeScript passent.

## Retouche précédente · sélecteur, mouvement, FAQ et bandeau

| Vue | Desktop · 1440 px | Mobile · 390 px |
| --- | --- | --- |
| Sélecteur ouvert et focus clavier | [FR](recette/composants-publics-motion/selecteur-desktop-fr.webp) | [AR](recette/composants-publics-motion/selecteur-mobile-ar.webp) |
| FAQ | [FR](recette/composants-publics-motion/faq-desktop-fr.webp) | [AR](recette/composants-publics-motion/faq-mobile-ar.webp) |
| Jonction du bandeau et du footer | [FR](recette/composants-publics-motion/cta-footer-desktop-fr.webp) | [AR](recette/composants-publics-motion/cta-footer-mobile-ar.webp) |

[Vidéo du menu et du passage d’une réponse à l’autre dans la FAQ](recette/composants-publics-motion/menu-et-faq.mp4) · 6,56 s.

- Navbar et sélecteur. Le filet de section actif est conservé. La règle globale `details[open] summary::after` générant « − » est neutralisée dans le sélecteur et la FAQ. Un seul chevron est rendu dans chaque état. Focus visible et changement vers la page équivalente vérifiés en FR, EN et AR.
- Menu. La skill `animate` guide la transition CSS du panneau sur `transform`, 260 ms à l’entrée et 200 ms à la sortie. Chrome a vérifié la reprise depuis la position courante sur ouverture–fermeture–ouverture, les directions opposées en RTL, la cible de 44 × 44 px, le focus, Échap, le défilement bloqué puis restauré et le mouvement réduit. Le dernier lien reste accessible en paysage.
- FAQ. La composition reprend `faq-layout.mp4` et la photo de Bords naturels. Les réponses sont dans le HTML initial. L’accordéon natif s’ouvre au toucher, par Entrée ou Espace. Chrome expose l’état ouvert ou fermé et la photo garde la même géométrie quand une autre réponse s’ouvre.
- Bandeau. La jonction mesure 0 px d’écart à 390 et 1440 px. Contrôle des accueils, collections, livraisons, guides de dimensions et Atelier FR dans les langues où ils possédaient déjà un bouton final. Les destinations, dont le retour du guide vers le modèle configuré, sont conservées.

Le build et TypeScript passent. La recette tourne sur le port 3010. La référence `design/references/navbar-selector.webp` est absente des fichiers locaux consultés. Le sélecteur a été corrigé selon le brief et contrôlé dans Chrome.

## Retouche précédente · typographie, menu et footer

- [Footer complet à 390 px](recette/composants-publics-retouche/footer-390.webp) et [à 1440 px](recette/composants-publics-retouche/footer-1440.webp).
- Menus à 390 × 844 px [en français](recette/composants-publics-retouche/menu-fr-390.webp) et [en arabe](recette/composants-publics-retouche/menu-ar-390.webp).
- [Vidéo d’ouverture et de fermeture](recette/composants-publics-retouche/menu-ouverture-fermeture.mp4) · 3 s.

Chrome DevTools a confirmé les glyphes de Champagne & Limousines Regular et Bold en FR et EN et d’IBM Plex Sans Arabic Regular, SemiBold et Bold en AR. Le contrôle a porté sur les titres, CTA, liens de navigation, sélecteurs de langue, libellés de formulaire, accordéons, fils d’Ariane, cartes et crédits du footer.

Le menu a été vérifié à 390 × 844, 844 × 390 en paysage et 768 × 1024 en tablette. La navigation reste horizontale à 1440 px. Le panneau retient le focus sur Tab et Maj+Tab, bloque le défilement de l’arrière-plan et rend le focus au déclencheur après Échap. Depuis le sélecteur du menu, le passage FR → AR sur Ronde fumée conserve le diamètre de 85 cm.

Le menu et le footer lisent le même numéro configuré. Les destinations vérifiées sont `tel:+212660203060`, `https://wa.me/212660203060` et `mailto:contact@benzartdecor.com`. Le numéro et l’e-mail sont isolés en LTR. Les champs Instagram et Pinterest sont vides dans la base de revue. Les deux liens ont été vérifiés avec des valeurs temporaires via l’API administrateur, puis les réglages ont été restaurés. Renseigner les profils officiels dans Dashboard → Réglages pour les afficher. La migration a été appliquée à Supabase local.

## Revoir l’aperçu

Depuis PowerShell, avec Supabase local démarré et `.env.local` préparé selon le README.

```powershell
npx.cmd supabase migration up --local
$env:BENZART_COMPONENT_REVIEW='true'
$env:SITE_URL='http://127.0.0.1:3010'
npm.cmd run build
npm.cmd run start -- --port 3010
```

La recette visuelle active Champagne & Limousines avec les fichiers locaux autorisés et `NEXT_PUBLIC_LICENSED_FONTS=true`. L’aperçu se construit dans `.local/next-component-review` et reste désindexé. L’activation est refusée en mode live, sur Vercel et lorsque le site ou Supabase n’est pas local.

## Textes proposés

Les [textes de revue FR, EN et AR](../lib/component-review-copy.json) couvrent les deux collections et les sept modèles du catalogue local. Les noms commerciaux sont lus dans le catalogue. Les deux actions de conversation ouvrent la page Contact dans la langue active. La dernière section de l’accueil garde son lien vers le formulaire de projet sur mesure.

| Action | FR | EN | AR |
| --- | --- | --- | --- |
| Navbar | Parler de mon projet | Discuss my project | لنتحدث عن مشروعك |
| Footer | Demander conseil | Ask for advice | اطلب نصيحتنا |
| Carte collection | Explorer la collection | Explore the collection | تصفّح المجموعة |
| Carte modèle | Voir le modèle | View table | شاهد الطاولة |

### Textes du footer

| Élément | FR | EN | AR |
| --- | --- | --- | --- |
| Question | Vous hésitez entre deux dimensions ? | Unsure what size to choose? | ما المقاس المناسب لطاولتك؟ |
| Réponse | Envoyez-nous les mesures de votre pièce. Nous vous aidons à choisir la taille de votre table. | Send us your room measurements and we’ll help you find a table size that fits. | أرسل لنا مقاسات الغرفة، وسنساعدك على اختيار مقاس الطاولة المناسب للمساحة. |
| Premier groupe | Choisir une table | Choose a table | اختر طاولتك |
| Deuxième groupe | Préparer sa commande | Plan your order | حضّر طلبك |
| Copyright | © {year} Benzart Decor. Tous droits réservés. | © {year} Benzart Decor. All rights reserved. | © {year} Benzart Decor. جميع الحقوق محفوظة. |

### Sous-titres des cartes

| Carte | FR | EN | AR |
| --- | --- | --- | --- |
| Tables à manger | Tables à manger · Choisissez une forme qui convient à vos chaises et au nombre de convives. | Dining tables · Choose a shape that suits your chairs and the number of people you seat. | طاولات الطعام · اختر شكل الطاولة بما يناسب عدد الجالسين وعرض الكراسي. |
| Tables basses | Tables basses · Choisissez la forme qui laisse assez de passage devant le canapé. | Coffee tables · Find a shape that leaves room to walk past your sofa. | طاولات القهوة · اختر شكلاً يترك مساحة كافية للمرور أمام الأريكة. |
| Ronde fumée | Une bande de résine fumée traverse le plateau rond. | A band of smoked resin crosses the round top. | يمتد شريط من الراتنج الدخاني عبر السطح الدائري. |
| Cadre géométrique | Un motif de noyer en escalier encadre la résine verte. | A stepped walnut border frames the green resin. | يحيط بالراتنج الأخضر إطار متدرّج من خشب الجوز. |
| Rivière fumée | Une bande de résine fumée sépare deux longues rives de noyer. | A strip of smoked resin runs between two long walnut edges. | يمتد شريط من الراتنج الدخاني بين حافتين طويلتين من خشب الجوز. |
| Rive transparente | La résine transparente laisse voir la courbe naturelle du noyer. | Clear resin reveals the natural curve of the walnut. | يُظهر الراتنج الشفاف الانحناء الطبيعي لحافة خشب الجوز. |
| Rivière verte | Un ruban de résine verte suit le bord de deux pièces de noyer. | A ribbon of green resin follows the edges of two walnut slabs. | يتبع شريط الراتنج الأخضر حوافّ لوحين من خشب الجوز. |
| Bords naturels | Le veinage du noyer se prolonge jusqu’aux bords naturels du plateau. | The walnut grain runs right to the natural edges of the top. | تمتد عروق خشب الجوز حتى الحوافّ الطبيعية للسطح. |
| Ronde en noyer | Sur le plateau rond, la résine foncée souligne les veines du noyer. | Dark resin brings out the walnut grain in this round top. | يُبرز الراتنج الداكن عروق خشب الجوز في السطح الدائري. |

## Première revue · cartes et CTA

Les deux références utilisées sont `design/references/buttons-split.jpg` et `design/references/cards-bottom-blur.jpg`. Le fichier du bouton est présent en JPEG dans le dépôt local.

- [Navbar desktop et menu mobile ouvert](recette/composants-publics/navbar.webp)
- [Footer complet](recette/composants-publics/footer.webp)
- [Carte collection et carte modèle côte à côte](recette/composants-publics/cartes-desktop.webp)
- [Les deux cartes en arabe à 390 px](recette/composants-publics/cartes-ar-390.webp)

Le build optimisé et TypeScript passent. Le menu a été testé au clavier dans les trois langues, avec focus sur la première collection à l’ouverture et retour au bouton sur Échap. La revue couvre notamment 390, 768, 1024 et 1440 px et le seuil entre 940 et 941 px en arabe. Les états survol, focus et activation gardent la même géométrie sur les CTA et la carte testée. Le lien « Built in the Bidaya » pointe vers `https://bidayalab.com/` et conserve son sens de lecture latin.

Les sept modèles s’ouvrent dans chacune des trois langues avec la photo de couverture correspondante. Les cartes sont des liens uniques et le dégradé reste présent lorsque le flou est désactivé. Sur Ronde fumée, le changement du français vers l’arabe a gardé le diamètre de 85 cm et l’estimation de 2 900 à 3 500 MAD hors livraison. Le serveur de revue renvoie `noindex` et l’ancienne URL du prototype renvoie 404.

## Performance sur Tables à manger

Comparatif reproduit avec Chrome 158, 390 × 844 à DPR 2, CPU ralenti ×4, latence de 80 ms, débit descendant de 1,6 Mbit/s et montant de 750 kbit/s. Un passage de préchauffage serveur par série, puis trois contextes navigateur neufs avec cache désactivé. Les deux mesures de l’aperçu utilisent le même build. Pour le contrôle sans flou, seul le filtre d’arrière-plan est désactivé.

| Variante | LCP des trois essais | Médiane | Transfert médian | CLS médian |
| --- | --- | --- | --- | --- |
| Référence de l’audit précédent | 4 536 / 4 520 / 4 532 ms | 4,53 s | 1 040 Kio | 0,0473 |
| Version actuelle, remesurée sur 3000 | 4 568 / 4 544 / 4 604 ms | 4,57 s | 1 040 Kio | 0,0473 |
| Aperçu final avec flou | 4 564 / 4 552 / 4 548 ms | **4,55 s** | 1 046 Kio | 0,0458 |
| Aperçu final sans flou | 4 464 / 4 676 / 4 564 ms | 4,56 s | 1 046 Kio | 0,0458 |

La photo de couverture de Rive transparente reste l’élément LCP. La demande d’image passe de 828 px et qualité 85 à 750 px et qualité 75 dans l’aperçu. Le navigateur reçoit 179 908 octets pour cette image dans les deux cas. Les 12 ms d’écart entre les deux variantes de l’aperçu restent dans la dispersion des mesures. Le coût de rendu du flou reste indéterminé sur appareil physique.

Les quatre composants attendent l’accord de Mohamed avant généralisation.
