# Benzart Decor — Accueil FR / EN / العربية et navigation multilingue

À placer dans `docs/`. La première partie est le prompt de réalisation pour Codex. La seconde contient les textes à intégrer dans l’ordre des sections.

## 1. Prompt pour Codex

Implémente la nouvelle page d’accueil de Benzart Decor et étends le français, l’anglais et l’arabe à l’ensemble du site public. Livre une révision locale complète sur une branche dédiée.

Pars de l’état actuel du dépôt en conservant les modifications déjà validées. Le commit `1c98037` est un repère historique. Lis `AGENTS.md`, les documents SEO et contenus V3, puis inspecte les routes, composants, données du dashboard, traductions et tests existants. Les décisions de ce brief remplacent la limitation précédente à un parcours pilote AR/EN. Le catalogue, les modèles, les estimations et les formulaires doivent rester reliés aux données réelles du projet.

### A. Accueil et direction visuelle

Implémente les neuf sections dans l’ordre du contenu fourni ci-dessous. Utilise les photos réelles de Benzart. Sur mobile, montre la table dès le premier écran. Donne aux collections deux vues en situation et aux modèles sélectionnés des détails qui permettent de les distinguer. Sur desktop, évite de répéter la même grille dans deux sections consécutives.

Conserve la direction approuvée de « Dans notre atelier à Marrakech » et ses textes français exacts. Si la référence visuelle de Mohamed est disponible dans le projet, suis-la pour le cadrage, la mosaïque, la typographie et le filet bronze. Réserve le jaune aux actions qui méritent l’attention. Vérifie la lisibilité des paragraphes et des boutons à taille réelle. Pour l’arabe, utilise une police avec des glyphes arabes lisibles et une hauteur de ligne adaptée.

### B. Langues et navigation

Place le sélecteur Français / English / العربية dans la navbar desktop et rends-le directement accessible dans l’en-tête mobile. Affiche la langue courante, indique l’option active et rends le menu utilisable au clavier et au toucher. Utilise les noms des langues, sans drapeaux.

L’URL détermine la langue affichée. Garde les routes françaises actuelles à la racine et les préfixes `/en/` et `/ar/`. Réutilise les routes déjà présentes, notamment `/livraison/`, `/en/delivery/` et `/ar/tawsil/`. Localise les segments éditoriaux. Un nom commercial de modèle comme `bords-naturels` peut rester identique. Relie les trois versions par un identifiant stable de page, de modèle, de guide ou de réalisation. Évite les remplacements de mots dans une URL et les détections fondées sur le seul slug.

En changeant de langue, conserve la page équivalente, le modèle, la configuration compatible (dimensions, diamètre, duo), les filtres utiles et le contexte de retour depuis un guide. Recalcule l’affichage de l’estimation selon les règles existantes. Un changement de langue ne doit ni envoyer le formulaire ni créer une deuxième demande. Garde les données personnelles et les photos privées hors des URL. Le rechargement, le bouton Retour et l’ouverture directe d’une URL doivent fonctionner. Un choix explicite de langue prime sur la préférence du navigateur.

### C. Couverture de tout le site public

Inventorie toutes les routes réelles avant de commencer. Couvre accueil, collections, fiches publiées, projet sur mesure, atelier, matières, livraison, index des guides, articles, réalisations, contact, pages légales, confidentialité, 404 et confirmations. Traduis également les menus, footer, liens, boutons, accordéons, libellés des dimensions, filtres, messages d’erreur, textes alternatifs, titres SEO et descriptions. Parcours la soumission du devis dans la langue choisie. Si un e-mail ou un PDF destiné au client est généré par le parcours, transmets la langue de la demande à son gabarit. Les notifications internes et le dashboard peuvent garder leur langue actuelle.

FR : `lang="fr"`. EN : `lang="en"`. AR : `lang="ar"` et `dir="rtl"`. Vérifie les composants directionnels, les menus, les galeries et les formulaires en arabe. Les adresses e-mail, numéros de téléphone, codes de référence et valeurs de dimensions doivent rester lisibles. Conserve les montants en MAD dans les trois langues.

Pour les contenus dynamiques, réutilise la structure multilingue existante ou étends-la au minimum nécessaire. Les photos, identifiants, dimensions, prix et règles de disponibilité sont communs au modèle. Les titres éditoriaux, descriptions et légendes sont traduisibles. Les deux administrateurs doivent pouvoir ajouter un modèle depuis le dashboard et gérer ses traductions sans modifier le code. Préserve les données existantes. Si une traduction manque, indique-le dans le dashboard. N’annonce une URL de traduction comme disponible que lorsqu’elle mène à une vraie page dans cette langue. Aucun renvoi silencieux vers l’accueil.

### D. Règles commerciales et éditoriales

La homepage et les collections guident vers les modèles. Le prix estimatif apparaît après ouverture de la fiche, pour les dimensions choisies, en MAD hors livraison, avant la demande. Le devis PDF confirme les conditions. Le premier formulaire reste sans ville ni pays obligatoires.

Au Maroc, le délai habituel de 4 à 5 semaines court de la réception de l’acompte à la livraison. Le montage par notre équipe est disponible à Marrakech. Pour une livraison internationale, coût et délai dépendent de la destination et sont précisés au devis. Une personne vivant à l’étranger peut aussi faire livrer sa table à une adresse au Maroc.

Utilise uniquement des photos autorisées et des contenus publiés. Pour « Chez nos clients », affiche le projet documenté même en l’absence de témoignage. Affiche un avis authentique seul si son lien avec une réalisation n’est pas établi. Si aucun des deux n’est disponible, masque toute la section, y compris son espacement. Ne crée ni avis, ni note, ni ville de livraison, ni garantie, ni certification. Les données de démonstration restent réservées à la revue locale.

### E. SEO, recette et livraison

Pour chaque traduction publiée : canonique propre, alternates hreflang réciproques et liens internes dans la langue active. Le sitemap doit contenir les URL publiques réellement publiées. Préserve la désindexation de l’environnement de revue.

Teste au minimum :

1. Depuis une fiche FR, saisir une dimension personnalisée, passer en AR puis EN, ouvrir le guide, revenir et vérifier modèle, dimensions, monnaie et estimation.
2. Depuis un article et une page de livraison, changer de langue et vérifier l’équivalence de la page, son URL, son H1, son menu et son footer.
3. Soumettre une demande dans chacune des trois langues. Vérifier la confirmation et l’unicité de la demande dans le dashboard.
4. Ajouter ou modifier un modèle via le dashboard. Vérifier les traductions, les liens entre versions et le comportement d’une traduction manquante.
5. Vérifier mobile et desktop, clavier, RTL, liens des neuf sections, absence de débordement, de liens cassés et de textes français résiduels en EN/AR hors noms propres.

Exécute le build et les tests pertinents. Livre le commit, le tableau des routes FR/EN/AR réellement implémentées, les résultats de recette, les captures pleine page dans les trois langues à 390 et 1440 px, et une courte liste des contenus qui demandent encore une validation humaine. Implémente et teste en local. La mise en production fera l’objet d’une décision séparée.

## 2. Contenu de la homepage en trois langues

### ① Hero

| Élément | Français | English | العربية |
|---|---|---|---|
| Surtitre | Atelier de Marrakech | Marrakech workshop | ورشتنا في مراكش |
| H1 | Tables en noyer massif sur mesure | Solid walnut tables, made to measure | طاولات من خشب الجوز الصلب حسب الطلب |
| Texte | Choisissez un plateau aux bords naturels ou une composition en noyer et résine. Nous fabriquons votre table à Marrakech, aux dimensions de votre pièce. | Choose a natural-edge top or a combination of walnut and resin. We make your table in Marrakech to fit your space. | اختر سطحاً بحواف الخشب الطبيعية أو تصميماً يجمع بين الجوز والراتنج. نصنع طاولتك في مراكش بالمقاسات التي تناسب مساحتك. |
| CTA principal | Voir les tables à manger | Explore dining tables | اكتشف طاولات الطعام |
| Lien secondaire | Voir les tables basses | Explore coffee tables | اكتشف طاولات القهوة |

### ② Collections

| Élément | Français | English | العربية |
|---|---|---|---|
| Titre | Pour la salle à manger ou le salon | For the dining room or the living room | لغرفة الطعام أو الصالون |
| Collection 1 | **Tables à manger** · Comparez les formes de plateau et trouvez la place qui convient à vos chaises. | **Dining tables** · Explore tabletop shapes and find the right fit for your chairs. | **طاولات الطعام** · قارن بين أشكال الأسطح واختر ما يناسب كراسيك ومساحة غرفة الطعام. |
| Collection 2 | **Tables basses** · Une pièce ronde devant le canapé ou deux tables que vous déplacez au gré du salon. | **Coffee tables** · Choose a round piece for the sofa or a pair you can move around the room. | **طاولات القهوة** · اختر طاولة مستديرة أمام الأريكة أو طاولتين يمكنك تغيير مكانهما حسب ترتيب الصالون. |

*Intégration : chaque nom de collection est un lien. Montrer la table à manger avec les chaises, et la table basse à côté du canapé pour donner l’échelle.*

### ③ Modèles sélectionnés

| Élément | Français | English | العربية |
|---|---|---|---|
| Titre | Trois façons de travailler le noyer | Three ways we shape walnut | ثلاثة تصاميم بخشب الجوز |
| Bords naturels | Le bord du plateau suit la courbe du bois. Le veinage reste visible jusqu’à la rive. | The edge follows the natural curve of the timber, with the grain visible right to the edge. | تتبع حافة الطاولة انحناءة الخشب الطبيعية، وتظلّ عروق الجوز ظاهرة حتى أطراف السطح. |
| Rive transparente | La résine transparente laisse apparaître le contour du noyer à travers le plateau. | Clear resin reveals the outline of the walnut through the tabletop. | يُظهر الراتنج الشفاف حدود خشب الجوز داخل سطح الطاولة. |
| Ronde fumée | Une bande de résine fumée traverse le noyer sur ce plateau rond, pensé pour le salon. | A band of smoky resin runs through this round walnut coffee table. | يمتد شريط من الراتنج الدخاني وسط سطح مستدير من خشب الجوز، صُمّم للصالون. |
| Lien par modèle | Voir le modèle | View table | عرض الطاولة |

*Intégration : conserver les noms commerciaux dans toutes les langues. Quand le nombre de modèles sélectionnés change, utiliser « Une sélection de l’atelier » / “From our workshop” / « من تصاميم ورشتنا ».*

### ④ Atelier

*Conserver le texte français validé à l’identique.*

| Élément | Français | English | العربية |
|---|---|---|---|
| Surtitre | L’ATELIER | THE WORKSHOP | الورشة |
| Titre | Dans notre atelier à Marrakech. | Inside our Marrakech workshop. | من داخل ورشتنا في مراكش |
| Texte | Nous convenons avec vous de la forme, des dimensions et de la finition avant la fabrication. Vous recevez des nouvelles de votre table chaque semaine. | Before we start making your table, we agree on its shape, dimensions and finish with you. We send you an update on its progress each week. | قبل أن نبدأ التصنيع، نتفق معك على شكل طاولتك ومقاساتها وتشطيبها. ونطلعك كل أسبوع على تقدّم العمل فيها. |
| Lien | Les étapes de commande ↗ | How to order ↗ | مراحل الطلب ↖ |

### ⑤ Étapes de commande

| Élément | Français | English | العربية |
|---|---|---|---|
| Titre | Du premier choix à la livraison | From choosing your table to delivery | من اختيار الطاولة إلى استلامها |
| 1 | **Choisissez votre modèle.** Ouvrez sa fiche, indiquez vos dimensions et consultez l’estimation en MAD, hors livraison. | **Choose your table.** Open the model page, enter your dimensions and see the estimate in MAD, excluding delivery. | **اختر طاولتك.** افتح صفحة الموديل وأدخل المقاسات للاطلاع على السعر التقديري بالدرهم المغربي دون مصاريف التوصيل. |
| 2 | **Recevez votre devis.** Nous précisons ensemble le plateau, la finition et la destination. Vous recevez le détail dans un devis PDF. | **Receive your quote.** We discuss the top, finish and delivery destination with you, then send an itemised PDF quote. | **توصّل بعرض السعر.** نتفق معك على تفاصيل السطح والتشطيب ووجهة التوصيل، ثم نرسل إليك عرضاً مفصلاً بصيغة PDF. |
| 3 | **Suivez la fabrication.** Dès réception de l’acompte, l’atelier commence votre table. | **Follow the making.** Work on your table begins once we receive your deposit. | **تابع التصنيع.** نبدأ صنع طاولتك في الورشة فور استلام العربون. |
| 4 | **Organisez la réception.** Au Maroc, comptez habituellement 4 à 5 semaines entre l’acompte et la livraison. À l’international, le délai et le transport sont précisés au devis. | **Arrange delivery.** In Morocco, delivery usually takes 4–5 weeks from receipt of your deposit. For international orders, your quote sets out shipping costs and timing. | **رتّب الاستلام.** داخل المغرب، يستغرق التسليم عادةً من 4 إلى 5 أسابيع بعد استلام العربون. وللشحن الدولي، نحدّد التكلفة والمدة في عرض السعر. |

### ⑥ Réalisations et témoignages

| Élément | Français | English | العربية |
|---|---|---|---|
| Titre | Chez nos clients | In our clients’ homes | طاولاتنا في بيوت أصحابها |
| Légende dynamique | **{modèle}** · {dimensions} · Livrée à {ville} | **{model}** · {dimensions} · Delivered to {city} | **{الموديل}** · {المقاسات} · تمّ التسليم في {المدينة} |
| Lien projet | Découvrir cette réalisation | Explore this project | اكتشف تفاصيل المشروع |
| Lien avis Google | Lire l’avis sur Google | Read the review on Google | اقرأ التقييم على Google |

*Intégration : reproduire le témoignage authentique dans sa langue d’origine. Identifier la traduction et donner accès à l’original. Afficher la ville uniquement lorsqu’elle est confirmée et autorisée. Pour un avis indépendant, utiliser « Avis de nos clients » / “Client reviews” / « آراء زبنائنا ».*

### ⑦ Blog et guides

| Élément | Français | English | العربية |
|---|---|---|---|
| Titre | Les guides de l’atelier | Guides from the workshop | أدلّة من ورشتنا |
| Guide budget | **Quel budget prévoir pour une table en noyer sur mesure ?** Comprenez comment les dimensions, le dessin du plateau et la résine entrent dans votre devis. | **How much should you budget for a custom walnut table?** See how size, tabletop design and resin affect your quote. | **كم تكلّف طاولة من خشب الجوز حسب الطلب؟** تعرّف على أثر المقاسات وتصميم السطح والراتنج في عرض السعر. |
| Guide dimensions | **Quelle longueur de table pour 6 à 8 personnes ?** Mesurez vos chaises et vérifiez l’espace entre les pieds avant de choisir votre plateau. | **How long should a table for 6 to 8 people be?** Measure your chairs and check the space between the table legs before choosing a top. | **ما طول الطاولة المناسب لستة إلى ثمانية أشخاص؟** قِس عرض الكراسي وتحقّق من المسافة بين أرجل الطاولة قبل اختيار أبعاد السطح. |
| Lien index | Tous les guides | All guides | جميع الأدلّة |

*Intégration : si le guide des dimensions existe sous un autre titre, actualiser l’article existant dans chaque langue. Afficher un comparatif chiffré lorsque l’atelier a validé deux tarifs pour les mêmes dimensions.*

### ⑧ FAQ

| Élément | Français | English | العربية |
|---|---|---|---|
| Titre | Avant de commander | Before you order | قبل تقديم طلبك |
| Q1 | **Ma table aura-t-elle le même veinage que sur la photo ?** Vous choisissez le modèle, les dimensions et la finition. Chaque plateau de noyer a son propre veinage et ses contours naturels. | **Will my table have the same grain as the one in the photo?** You choose the design, dimensions and finish. Each walnut top has its own grain pattern and natural contours. | **هل ستكون عروق الخشب مطابقة للصورة؟** تختار التصميم والمقاسات والتشطيب. ولكل قطعة جوز عروقها وانحناءاتها الطبيعية التي تميّزها. |
| Q2 | **Puis-je commander depuis l’étranger ?** Oui. Nous pouvons livrer à un proche au Maroc ou expédier votre table dans votre pays. Pour une livraison internationale, nous confirmons le coût et le délai selon la destination. | **Can I order from abroad?** Yes. We can deliver to someone in Morocco or ship the table to your country. For international delivery, we confirm the cost and timing for your destination. | **هل يمكنني الطلب من خارج المغرب؟** نعم. يمكننا توصيل الطاولة إلى أحد أقاربك داخل المغرب أو شحنها إلى بلدك. ونؤكد تكلفة الشحن الدولي ومدته حسب الوجهة. |
| Q3 | **Comment se passe le montage ?** À Marrakech, notre équipe peut assurer le montage. Ailleurs au Maroc, nous pouvons vous guider à distance ou vous pouvez faire appel à un artisan de votre choix. | **How does assembly work?** In Marrakech, our team can assemble your table. Elsewhere in Morocco, we can guide you remotely, or you can use a local professional of your choice. | **كيف يتم تركيب الطاولة؟** في مراكش، يمكن لفريقنا تركيبها. وفي باقي مدن المغرب، يمكننا إرشادك عن بُعد أو يمكنك الاستعانة بحرفي تختاره. |

### ⑨ Dernier appel à l’action

| Élément | Français | English | العربية |
|---|---|---|---|
| Titre | Vous avez déjà une idée de table ? | Have a table in mind? | هل لديك تصميم معيّن في بالك؟ |
| Texte | Envoyez-nous une photo, un croquis ou les dimensions que vous avez en tête. Nous étudierons votre projet avec vous. | Send us a photo, a sketch or the dimensions you have in mind. We’ll work through the details with you. | أرسل إلينا صورة أو رسماً أولياً أو المقاسات التي تفكّر فيها، وسندرس معك تفاصيل طاولتك. |
| CTA principal | Présenter mon projet | Tell us about your project | أرسل فكرة مشروعك |
| Lien secondaire | Revoir les modèles | Browse the tables | تصفّح الطاولات |

## Test de réception prioritaire

Ouvrir *Ronde fumée* en français, choisir un diamètre de **85 cm**, puis passer en arabe et en anglais depuis la navbar. Vérifier à chaque étape l’URL localisée, le modèle, les 85 cm et la même estimation en MAD. Terminer la demande de devis en anglais et vérifier la langue de la confirmation.
