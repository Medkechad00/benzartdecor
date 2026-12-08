# Audit SEO de pré-migration — Benzart Decor

## Décisions à prendre avant le full-stack

1. **Reprendre l’accueil validé comme accueil de production.** Le rendu actuel dépend de `BENZART_COMPONENT_REVIEW`, réservé à localhost. La migration doit rendre cet accueil public tout en conservant des règles distinctes pour l’affichage des produits et avis de démonstration.
2. **Arrêter la liste des pièces publiables et leurs équivalents FR, EN et AR.** Les sept modèles du jeu local sont utiles à la recette, mais aucun ne renseigne à lui seul le catalogue commercial à importer. Pour chaque pièce retenue, confirmer le slug, la traduction, les photos, la configuration de référence et l’existence d’un prix commercial.
3. **Figer les URL et les règles d’indexation.** Choisir l’origine HTTPS publique, conserver les URL et redirections ci-dessous, puis établir le même inventaire pour les liens, le sitemap et le sélecteur de langue. Faire du crawl de préproduction une recette bloquante avant ouverture.
4. **Fixer les données visibles qui pourront être balisées.** Privilégier les caractéristiques vérifiées et le fil d’Ariane. Un devis, une fourchette de démonstration ou un témoignage fictif ne fournit pas les données d’une offre ou d’un avis à baliser.

## Version, inventaire et couverture

Audit du 4 décembre 2026 sur `ui/optimisation`, HEAD `e37318a2bcbc9a62f52dce41757127e0c7d44daf`, avec les modifications locales déjà présentes. Next.js 16.4.6, Node 24.18.0, Supabase local. `npm run build` a réussi avec le profil standard et le profil de revue. Le build standard a été servi par `next start` sur `127.0.0.1:3002`, avec `SITE_LIVE=false` et l’origine déclarée `127.0.0.1:3000`. Le rendu validé a été contrôlé sur le serveur de revue existant à `127.0.0.1:3010`. Le build du profil de revue a compilé, mais son démarrage en mode optimisé avec les variables de revue a été bloqué par l’environnement d’exécution. Les mesures de laboratoire portent donc sur le build standard.

Le crawl local commence aux trois accueils, extrait les liens du HTML reçu sans exécuter ses scripts, puis ajoute les URL du sitemap et du manifeste de pré-rendu. Les types de pages ont été recoupés avec `app/`, la table `lib/languages.ts` et les routes dynamiques du catalogue et des réalisations. Chrome a ensuite servi à vérifier les interactions réelles. La [documentation d’OpenSEO](https://www.openseo.so/docs/site-audits) confirme que son crawler respecte les exclusions de robots.txt. Aucun service OpenSEO n’a reçu une URL de l’aperçu et aucun crédit n’a été utilisé. Le crawl direct depuis la machine permettait d’inspecter le HTML tout en gardant les protections locales actives.

| Périmètre | Découvert | Vérifié | Résultat |
| --- | ---: | ---: | --- |
| URL publiques sans paramètres, 22 FR + 22 EN + 22 AR | 66 | 66 par profil | 66 HTTP 200, toutes atteignables depuis l’accueil |
| Liens de comparaison avec paramètres, deux par langue | 6 | 6 par profil | 200, canonical vers la fiche sans paramètres |
| Sitemap | 45 | 45 par profil | 45 URL uniques, déjà incluses dans les 66, sans modèle de démonstration |
| Manifeste de pré-rendu, hors robots, sitemap et entrées techniques | 67 | 67 par profil | Les 66 pages et `/realisations/`, dont le 404 est attendu sans projet publié |
| Autres contrôles HTTP, hors robots.txt et sitemap.xml | 29 | 29 par profil | 13 réponses 308, 9 réponses 404 attendues, 5 réponses 307 vers la connexion et 2 écrans d’accès en 200 |

Il y a **72 URL distinctes découvertes par les liens et 72 vérifiées**, dont 66 pages canoniques. Avec les contrôles supplémentaires, 101 URL distinctes ont reçu une réponse HTTP dans chaque profil, plus les deux fichiers robots et sitemap. Les routes d’accès contrôlées sont `/dashboard/`, `connexion/`, `activation/`, `catalogue/`, `demandes/`, `reglages/` et `temoignages/` sous ce préfixe. Les détails privés à identifiant variable, les API et les fichiers médias ne constituent pas des pages d’entrée SEO. Les médias principaux sont échantillonnés dans la section performance.

### HTTP, HTML initial et indexation

- Les 66 pages canoniques ont chacune un H1, un title, une description et une canonical. Aucune absence, balise multiple ou duplication exacte des titres et descriptions dans ce corpus. Les six variantes de comparaison reprennent volontairement les métadonnées de la fiche canonique.
- Les 66 canonicals reprennent le chemin exact de la page. Les 198 liens hreflang sont réciproques sur des destinations 200 de la langue annoncée. FR et EN sont en LTR, AR en RTL. Les H1 et les liens de navigation sont présents dans la réponse HTML de chaque page et de chaque langue.
- Aucun lien interne de page cassé dans le crawl, aucune des 141 cibles d’ancre distinctes relevées en revue ne manque sur une destination 200. Aucune page publique active orpheline. Les trois index Réalisations et les trois URL de détail fictives testées donnent bien 404. Trois chemins de guide inexistants, un par langue, donnent également 404.
- Les 66 pages portent `noindex, nofollow` dans le HTML et dans `X-Robots-Tag`. `robots.txt` répond 200 et interdit `/`. Le sitemap local répond 200 et inventorie les 45 URL éditoriales. En mode public, `lib/db.ts`, `components/Document.tsx`, `app/robots.ts` et `next.config.ts` prévoient l’ouverture des pages publiques avec `SITE_LIVE=true` hors preview Vercel, et des exclusions pour `/dashboard/` et `/api/`. Ce comportement futur a été lu dans le code. L’origine canonique du build standard reste le port 3000 même interrogé sur 3002, conformément à sa configuration de test. [Canoniques Google](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

## Parcours collections et guides

Les six CTA ont été cliqués dans Chrome sur les deux profils. Ils mènent directement aux guides de dimensions dans la langue active. Le HTML initial de chaque collection contient des liens `<a href>` vers toutes ses fiches, quatre pour les tables à manger et trois pour les tables basses. Les 21 fiches localisées répondent 200 dans les deux profils. Ces liens sont exploitables sans JavaScript, sous réserve de l’autorisation de crawl au lancement.

`/en/coffee-table-dimensions/` renvoie **308** vers `/en/guides/coffee-table-dimensions/`, puis **200**. Le paramètre `?source=audit` est conservé par la redirection. La destination déclare sa propre canonical sans paramètres et figure dans le sitemap. L’ancienne URL en est absente. Après entrée par l’ancienne URL, les boutons FR et AR du sélecteur ont effectivement ouvert `/guides/dimensions-table-basse/` et `/ar/adilla/maqasat-tawilat-qahwa/`. Les alternatives HTML renvoient chacune vers le guide anglais canonique. Sans slash final, l’ancienne URL passe d’abord par sa forme avec slash, ce qui crée deux sauts 308.

## Problèmes et tests d’acceptation

P0 bloque l’ouverture du site. P1 est à traiter dans la migration. P2 peut être planifié après la base technique.

| Priorité et gabarit | URL ou fichier | Preuve observée | Correction recommandée | Test d’acceptation |
| --- | --- | --- | --- | --- |
| **P0 · Accueil validé dépendant du mode local** | `components/HomePage.tsx`, `lib/publication.ts` | La revue rend `homePhotoHero`, `homeCollectionIndex` et `homeSelectionGrid`. Le build standard sert la branche historique, avec le bloc « Trois façons de travailler le noyer ». Le drapeau de revue exige une base et une origine locales ainsi que `SITE_LIVE` désactivé. | Adopter la branche validée comme accueil public. Réserver les exemples au mode de revue. Prévoir des textes et listes qui reflètent les modèles vraiment publiés. | Build candidat avec jeu de données publiable. Le HTML FR/EN/AR rend le hero validé, l’index de collections et la sélection réelle. Aucun avis fictif ni URL de modèle masqué dans ce HTML. |
| **P0 · Publication et indexabilité du catalogue** | `lib/publication.ts`, `app/sitemap.ts`, `app/robots.ts`, `lib/db.ts` | La revue rend 21 fiches de démonstration que le sitemap exclut. Le sitemap a donc 45 pages éditoriales et zéro fiche. Le filtre public écarte les identifiants seedés et les modèles avec tarif de démonstration. Les signaux locaux d’exclusion fonctionnent sur les deux profils. | Importer un catalogue validé et configurer l’origine HTTPS par environnement. Établir la liste des URL publiables depuis la même source de vérité pour tous les points d’entrée. | En candidat de production, les collections exposent les pièces validées et leurs URL rejoignent le sitemap. Les fiches fictives sont exclues, les pages publiques sont en 200 et sans `noindex`, les aperçus restent désindexés et le dashboard privé. Aucun hôte local dans les signaux du candidat. |
| **P0 · Textes juridiques liés à l’aperçu** | `/confidentialite/`, `/mentions-legales/` et équivalents, `lib/legal-copy.ts` | Le HTML indique « Les services techniques de cet aperçu » et « L’hébergement de cet aperçu ». Les URL de ces pages figurent dans le sitemap. | Après confirmation des faits d’exploitation et des formalités, remplacer les passages de revue par des informations vérifiées dans les trois langues. | Les six pages restent en 200 depuis les footers. Les passages sur les services, le contact et l’hébergement correspondent au site déployé et à la notice du formulaire. |
| **P1 · Aide au choix dans les collections** | `/tables-a-manger/`, `/tables-basses/`, `/en/coffee-tables/`, `/ar/tawilat-qahwa/`, `components/CollectionPage.tsx` | Les collections ouvrent sur un texte de catégorie, des cartes avec nom et CTA, puis un bon accès au guide. L’intro basses EN/AR cite les formes rondes et rectangulaires, alors que Cadre géométrique est carrée et que l’intro FR met aussi le duo en avant. Les noms seuls aident peu à distinguer les formes avant d’ouvrir une fiche. | Conserver les cartes validées. Ajouter une aide courte au niveau de la collection pour relier les choix de formes et de finitions aux modèles effectivement présents, en distinguant les critères repas et salon. | Dans les six réponses HTML, les formes citées correspondent aux fiches disponibles. Un lecteur peut repérer un modèle adapté à au moins deux besoins concrets sans devoir ouvrir toutes les fiches. |
| **P1 · Mieux distinguer le contenu des fiches** | `/tables-basses/cadre-geometrique/`, `/tables-basses/riviere-fumee/`, `components/ProductPage.tsx` | Les deux descriptions identifient la forme et le matériau, mais la partie propre au modèle est courte par rapport au configurateur, à la livraison et aux FAQ partagées. Sur Bords naturels, le paragraphe sur la variation du bois et la FAQ sur le veinage répondent deux fois à la même question. | Réunir l’information sur le veinage à un endroit. Enrichir les fiches prioritaires avec les critères vérifiés qui changent le choix, comme la silhouette, le plateau photographié, les finitions disponibles et les éléments à régler pour la pièce. | Les différences entre deux modèles voisins et la portée de l’estimation sont lisibles dans le HTML initial. Les références de photos et de finitions concordent avec les données publiées. |
| **P1 · Variabilité du chargement des grandes photos** | `/`, `/tables-basses/`, `app/media/[path]/route.ts`, `components/HomePage.tsx` | Accueil standard à 8,41 s de LCP sur un essai, avec la réponse de la photo à 8,16 s malgré 47 945 octets. Une image de collection atteint 113 322 octets. Le premier essai peut inclure une transformation serveur et la concurrence locale. La cause n’a pas été isolée. | Instrumenter le cache et la transformation des médias, puis mesurer sur le véritable accueil candidat. Dimensionner les variantes au rendu et préserver la priorité de l’image utile dans le premier écran. | Trois essais mobiles à cache navigateur froid, avec séries distinctes côté serveur chaud et froid. Viser un LCP médian de laboratoire au plus à 2,5 s sur les quatre gabarits, documenter les écarts et vérifier visuellement les photos. |
| **P2 · Distinguer les guides proches** | `/guides/prix-table-noyer/`, `/guides/noyer-naturel-ou-resine/`, `/guides/commander-depuis-etranger/`, `/livraison/` | Budget et matière s’appuient sur Bords naturels et Rive transparente. Livraison et commande à distance reprennent les deux destinations et les informations de devis. Les intentions sont déjà distinctes en H1 et dans les introductions. Le chevauchement concerne les passages, sans preuve de concurrence dans Google. | Garder la comparaison à dimensions égales dans Budget, la lecture des rives dans Matières, et la préparation du message et du destinataire dans Commande à distance. Relier les passages partagés à la page qui fait référence sur le sujet, notamment Livraison pour les accès et la manutention. | Chaque réponse principale se lit dans l’introduction du bon guide. Les liens entre les pages pointent vers les chapitres utiles dans la langue active, avec un CTA propre à l’étape. |
| **P2 · Chaîne sur une ancienne URL sans slash** | `/en/coffee-table-dimensions`, `next.config.ts` | 308 vers l’ancienne URL avec slash, suivie d’un 308 vers le guide actuel. La version historique avec slash ne fait qu’un saut. | Si le nouveau routeur le permet, répondre directement avec la bonne destination pour les deux formes historiques. | Les deux anciennes formes, avec ou sans paramètre, atteignent le 200 canonique en un seul saut. La valeur du paramètre est conservée et aucun lien interne ne transite par l’ancien chemin. |
| **P2 · Données structurées à décider** | Les 66 pages, `components/Site.tsx`, gabarit modèle | Aucun JSON-LD ou microdata `itemtype` détecté. Le fil d’Ariane est visible sur les pages internes. Ronde fumée affiche localement 2 600 à 3 200 MAD comme estimation hors livraison. Une fabrication sur commande ne prouve pas un stock disponible. L’accueil montre des avis marqués « Client fictif » en local. Aucun de ces éléments n’est actuellement transformé en balisage commercial. | Envisager `BreadcrumbList` à partir du fil visible. Décider des données `Product` à partir de modèles validés. N’ajouter une `Offer` ou un avis que si les données exigées sont établies, visibles et cohérentes avec la page. | Valider le balisage sur les pages candidates, comparer ses valeurs au rendu et vérifier qu’un montant fictif, une disponibilité supposée ou un avis de démonstration n’y apparaît jamais. [Documentation Google sur les extraits produit](https://developers.google.com/search/docs/appearance/structured-data/product-snippet). |
| **P2 · Politique SEO des réalisations à confirmer** | `lib/client-stories.ts`, `app/sitemap.ts`, `components/PublicLayout.tsx` | Le code compose le title à partir du modèle. Deux réalisations du même modèle pourraient partager ce title. Le sitemap et le sélecteur prévoient les trois routes, alors que le groupe hreflang d’un détail dépend des traductions de la citation. Ce risque vient du code et reste à vérifier avec des réalisations publiées. | Donner aux projets un élément distinctif vérifié et décider quelles pages sans citation traduite ont une valeur propre à indexer. Aligner le sitemap et les signaux multilingues sur cette décision. | Publier en recette deux réalisations autorisées du même modèle, dont une partiellement traduite. Vérifier l’unicité des titles, la réciprocité des alternates et la cohérence du sitemap avec les pages sélectionnées pour l’indexation. |

### Intentions déjà bien couvertes

Le guide repas répond à la question des huit places avec un essai à partir des chaises. Le guide salon part de l’assise, des passages et d’un tracé au sol. Ils complètent les collections sans reprendre leur rôle de sélection de modèles. Le guide budget explique la comparaison à dimensions égales et le passage de l’estimation au devis. Son absence de tarifs de démonstration est cohérente avec les données disponibles.

L’Atelier répond à l’intention locale avec un titre centré sur Marrakech, une scène réelle de bois brut, l’étude de Rive transparente et une visite sur rendez-vous. Le détail de la pièce et les étapes de commande mènent chacun à leur destination. Le lien modèle sert une intention plus précise que le guide Matières. Le maillage actuel permet de conserver ces trois pages distinctes.

## Performance mobile locale

Chrome 158.0.8127.37 et Playwright/CDP, build standard optimisé sur 3002, viewport 390 × 844, DPR 2, latence 80 ms, débit descendant 1,6 Mbit/s, montant 0,75 Mbit/s et CPU ralenti ×4. Trois passages par page avec contexte neuf et cache navigateur désactivé. Le cache serveur n’a pas été purgé ni isolé entre essais. La lecture se fait sans interaction, après le chargement et trois secondes d’observation supplémentaires. Les octets correspondent au corps compressé de la ressource. Ces mesures de **laboratoire local** ne constituent ni un score Lighthouse ni des Core Web Vitals terrain.

| Page | LCP des 3 essais | LCP médian | CLS max | Photo LCP et poids |
| --- | --- | ---: | ---: | --- |
| `/` | 8,408 / 1,920 / 1,296 s | 1,920 s | 0,00034 | Rive transparente, variante 750 px, 47 945 octets |
| `/tables-basses/` | 2,192 / 1,756 / 2,208 s | 2,192 s | 0,00035 | Ronde fumée, 750 px, 55 732 octets |
| `/tables-basses/ronde-fumee/` | 2,244 / 2,824 / 1,600 s | 2,244 s | 0,00034 | Ronde fumée, `?mobile=720`, 22 428 octets |
| `/guides/dimensions-table-basse/` | 2,088 / 2,076 / 2,104 s | 2,088 s | 0,03211 | Ronde fumée devant le canapé, 750 px, 66 804 octets |

Le TTFB du document varie de 82 à 196 ms sur ces essais. Les photos LCP de l’accueil et de la fiche mesurent 350 px de large à l’écran. Les fichiers de 720 ou 750 px sont cohérents avec un DPR 2. La fiche charge sa grande photo avec `loading=eager` et `fetchpriority=high`. Sur l’accueil, les requêtes de photos de collections se déclenchent pendant le chargement du premier écran et peuvent concurrencer le hero. Le poids seul n’explique pas le passage à 8,41 s. Il faut répéter la mesure sur l’accueil validé dans un build candidat, puis vérifier les résultats terrain après lancement.

## Contrat d’URL à préserver pendant la migration

Toutes les routes de ce tableau ont reçu un 200 dans les deux profils. Les 45 entrées éditoriales correspondent aux 15 lignes ci-dessous, à raison d’une URL par langue.

| Type | FR | EN | AR |
| --- | --- | --- | --- |
| Accueil | `/` | `/en/` | `/ar/` |
| Tables à manger | `/tables-a-manger/` | `/en/dining-tables/` | `/ar/tawilat-taam/` |
| Tables basses | `/tables-basses/` | `/en/coffee-tables/` | `/ar/tawilat-qahwa/` |
| Sur mesure | `/projet-sur-mesure/` | `/en/custom-project/` | `/ar/mashrou-khas/` |
| Atelier | `/atelier-et-commande/` | `/en/workshop-and-orders/` | `/ar/alwarsha-wattalab/` |
| Livraison | `/livraison/` | `/en/delivery/` | `/ar/tawsil/` |
| Index Guides | `/guides/` | `/en/guides/` | `/ar/adilla/` |
| Dimensions repas | `/guides/dimensions-table-a-manger/` | `/en/guides/dining-table-dimensions/` | `/ar/adilla/maqasat/` |
| Dimensions salon | `/guides/dimensions-table-basse/` | `/en/guides/coffee-table-dimensions/` | `/ar/adilla/maqasat-tawilat-qahwa/` |
| Budget | `/guides/prix-table-noyer/` | `/en/guides/walnut-table-budget/` | `/ar/adilla/taklifat-tawila/` |
| Matières | `/guides/noyer-naturel-ou-resine/` | `/en/guides/walnut-or-resin/` | `/ar/adilla/jawz-aw-ratinj/` |
| Commander depuis l’étranger | `/guides/commander-depuis-etranger/` | `/en/guides/order-from-abroad/` | `/ar/adilla/talab-min-alkharij/` |
| Contact | `/contact/` | `/en/contact/` | `/ar/tawasol/` |
| Confidentialité | `/confidentialite/` | `/en/privacy/` | `/ar/khousoussiya/` |
| Mentions légales | `/mentions-legales/` | `/en/legal-notice/` | `/ar/ishaar-qanouni/` |

**Fiches du jeu local.** Ajouter le slug et le slash final après le chemin de collection ci-dessus. Repas : `rive-transparente`, `riviere-verte`, `bords-naturels`, `ronde-en-noyer`. Salon : `ronde-fumee`, `cadre-geometrique`, `riviere-fumee`. Préserver ces chemins pour les pièces retenues au catalogue. Si une pièce est retirée, rediriger seulement vers un équivalent réel. Les six URL de comparaison ajoutent `?format=compare&hauteur=75&largeur=95&longueur=200` aux fiches de Bords naturels et Rive transparente. Garder la canonical sans paramètres, la lecture des valeurs et le retour depuis le guide vers la configuration commencée.

**Réalisations conditionnelles.** Préserver `/realisations/`, `/en/completed-projects/`, `/ar/injazat/` et leurs détails sous `{id}/`. L’index est actuellement hors sitemap et 404 faute de publication. Tester avec un dossier autorisé avant de l’ouvrir. Le code actuel limite le groupe hreflang des détails aux citations traduites et donne une canonical propre à une page qui affiche seulement l’original. Le sitemap et le sélecteur peuvent inclure les trois routes. Valider cette politique avec des dossiers partiellement traduits, notamment la répétition de titles du type « Chez nos clients · [modèle] » si plusieurs projets utilisent le même modèle.

| Ancienne URL, toutes observées en 308 | Destination canonique en 200 |
| --- | --- |
| `/dimensions-table-a-manger/` | `/guides/dimensions-table-a-manger/` |
| `/dimensions-table-basse/` | `/guides/dimensions-table-basse/` |
| `/en/dining-table-dimensions/` | `/en/guides/dining-table-dimensions/` |
| `/en/coffee-table-dimensions/` | `/en/guides/coffee-table-dimensions/` |
| `/ar/maqasat/` | `/ar/adilla/maqasat/` |
| `/ar/maqasat-tawilat-qahwa/` | `/ar/adilla/maqasat-tawilat-qahwa/` |

Produire des canoniques absolues HTTPS avec slash final. Chaque traduction garde sa propre canonical et déclare ses équivalents réciproques, y compris elle-même. Le sélecteur pointe vers une page équivalente et les liens internes vont directement aux cibles finales. Garder `lang=ar` et `dir=rtl` sur le document arabe. Publier au sitemap les seules URL canoniques accessibles et effectivement publiées. [Règles hreflang de Google](https://developers.google.com/search/docs/specialty/international/localized-versions).

## Contrôles à refaire au lancement et limites

1. Relancer le crawl sur le domaine HTTPS final et depuis les trois accueils. Comparer chaque URL au contrat de migration et vérifier les 200, 404, redirections, paramètres, canoniques et hreflang. Contrôler l’inventaire avec le catalogue de production, les vrais témoignages et les éventuelles traductions partielles.
2. Vérifier les headers et robots avec la configuration effectivement déployée. Ouvrir les pages publiques au crawl et vérifier que le sitemap pointe vers le domaine final. Confirmer les exclusions et l’authentification du dashboard. Inspecter les anciennes URL connues et les redirections du domaine dès que les sources historiques fiables seront disponibles.
3. Dans Search Console, vérifier la propriété, soumettre le sitemap et inspecter des URL FR/EN/AR de chaque type. Comparer la canonical déclarée à celle choisie par Google et suivre les erreurs de crawl et l’indexation. Les impressions, clics, requêtes et positions seront à relever après publication.
4. Refaire les mesures mobiles sur le déploiement avec son CDN et son vrai catalogue. Séparer les essais à froid et à chaud, puis suivre LCP, CLS et INP terrain lorsque le volume permet une lecture fiable. Vérifier les données structurées si elles ont été ajoutées.

**Non vérifié pendant cette passe** : indexation effective, trafic, classement, CrUX et INP terrain, historique des backlinks et des URL d’un éventuel site antérieur, DNS/HTTPS/CDN de production, configuration `SITE_LIVE=true` exécutée et données commerciales ou témoignages réels. Les liens externes et les routes privées à identifiants réels sont hors du crawl. Les affirmations sur le comportement public attendu proviennent du code, tandis que les statuts, métadonnées, parcours et mesures ci-dessus proviennent des réponses locales.
