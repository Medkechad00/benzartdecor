# Benzart Decor · Audit SEO après intégration de l’accueil

## Révision et environnements

- Branche locale `ui/optimisation`. Code audité `ee50e4883b8eddf43fa367ab1d485d32d6b9ca94`. Point de départ `1550ebe`. Prototype approuvé archivé sur `archive/wireframes-approuves` au commit `59d5590`.
- Revue sur `http://127.0.0.1:3000`, avec un build optimisé et Supabase local. Cette configuration affiche le catalogue et les témoignages de démonstration.
- Production simulée dans un worktree local, avec `SITE_LIVE=true`, Chrome et Supabase local. Les requêtes passent par `127.0.0.1:3105`. Le domaine canonique configuré est `https://benzartdecor.com`. Un modèle et un témoignage de recette isolés ont servi aux contrôles de publication, puis ont été retirés. Aucun déploiement.

## Accueil intégré

Les neuf sections ont été comparées en français, anglais et arabe à **390 × 844** et **1440 × 900**. Les photos et les polices avaient fini de charger. À 390 px, le hero français place le plateau dans une image de 350 × 292 px qui commence à 320 px, avant les deux actions. En arabe, elle commence à 299 px. À 1440 px, le cadre de 738 × 659 px conserve le contour du plateau. La page réelle omet la barre de revue de la maquette. La navigation reprend le menu de l’application.

Chrome a effectivement rendu **Champagne & Limousines Bold** pour le H1 latin et **Segoe UI** pour le corps latin. En arabe, le H1 et le corps utilisent **IBM Plex Sans Arabic**. Les trois graisses arabes sont fournies en WOFF2 avec leur licence. Le titre français de l’Atelier conserve les deux lignes « Dans notre atelier à » et « Marrakech. », le filet bronze et le texte approuvé. Les titres de section sont surlignés par ligne en RTL également. Les actions principales et secondaires conservent leur géométrie en survol, activation et focus. Le focus clavier a été contrôlé sur la navigation et le hero.

| Accueil intégré | Mobile · 390 px | Desktop · 1440 px |
| --- | --- | --- |
| Français | [Capture pleine page](recette/accueil-integre/accueil-fr-390.webp) | [Capture pleine page](recette/accueil-integre/accueil-fr-1440.webp) |
| العربية | [Capture pleine page](recette/accueil-integre/accueil-ar-390.webp) | [Capture pleine page](recette/accueil-integre/accueil-ar-1440.webp) |

Les entrées de wireframes et leurs ressources ont été retirées de l’arborescence active et des routes publiques. Le serveur de revue et l’application ont tous deux renvoyé 404 pour `/design/wireframes/index.html`. `/wireframes/` renvoie également 404. Le prototype reste récupérable dans Git. Le dossier source a été déplacé dans un répertoire local ignoré après refus automatique de la suppression récursive.

## Couverture du crawl

Le crawl part des trois accueils et suit les liens du HTML initial, sans exécuter JavaScript. Il croise les résultats avec `lib/languages.ts`, les routes dynamiques de modèles et de réalisations et le sitemap. Il suit aussi les cibles du sélecteur de langue, vérifie les ancres et classe à part les URL avec paramètres.

| Configuration | Sitemap FR / EN / AR | Découvertes par liens FR / EN / AR |
| --- | --- | --- |
| Revue avant correction | 21 / 21 / 21 | 21 / 21 / 21 |
| Revue après correction | 14 / 14 / 14 | 21 / 21 / 21 |
| Production simulée sans publications de recette | 14 / 14 / 14 | 14 / 14 / 14 |
| Production simulée avec un modèle et un témoignage publiés de recette | 17 / 17 / 17 | 17 / 17 / 17 |

Les 14 routes par langue sont l’accueil, deux collections, le projet sur mesure, l’atelier, la livraison, l’index des guides, quatre articles, le contact et les deux pages légales. Les sept fiches supplémentaires par langue en revue restent consultables via le catalogue local. En production simulée, la publication ajoute une fiche, l’index des réalisations et le détail du témoignage dans chaque langue. Le crawl de revue et celui de production avec contenus de recette ont trouvé zéro URL orpheline, zéro lien HTML interne cassé et zéro doublon exact de title ou de meta description sur les URL canoniques.

## Anomalies et second contrôle

| Priorité | Anomalie et exemple | Correction et second contrôle |
| --- | --- | --- |
| Haute | Les 21 fiches démo figuraient dans le sitemap de revue, dont `/tables-basses/ronde-fumee/` et ses équivalents. | Le sitemap applique le filtre de publication public. Il exclut les fiches seedées et les modèles à tarif démo. Les liens de revue continuent de les ouvrir. En production simulée, les sept fiches et leurs estimations sont refusées. |
| Moyenne | Le title de `/tables-a-manger/ronde-en-noyer/` répétait « en noyer ». Les métadonnées de `/en/guides/` et `/ar/adilla/` reprenaient le seul guide des chaises. | Le title généré reprend la catégorie et le nom du modèle. Les deux index annoncent le choix des dimensions et du budget. Titres et descriptions contrôlés dans le HTML rendu. |
| Moyenne | Les fiches EN/AR et les collections basses n’utilisaient pas toutes le même fil d’Ariane. Les cartes basses EN/AR n’avaient pas d’en-tête de liste. | Le fil d’Ariane partagé marque la page courante et inverse le chevron en RTL. Les collections basses utilisent les cartes, le titre de liste et le décompte traduits. |
| Moyenne | Un témoignage sans traduction pouvait transmettre sa citation française à la meta description arabe et déclarer celle-ci comme une traduction. | La description est locale et le hreflang des témoignages est réciproque entre langues dont le texte existe. Les autres pages gardent l’accès à la citation dans sa langue d’origine et une référence canonique à elles-mêmes. Contrôlé avec un témoignage FR traduit en EN et une page AR qui présente l’original. |
| Faible | Le détail d’une réalisation passait du H1 de page au H3 du modèle. | Le détail rend le nom du modèle en H2. Sur l’accueil, le H3 reste sous le H2 de la section. |
| Faible | Certaines 404 dynamiques, dont `/ar/safha-ghayr-mawjuda/`, renvoient la coque d’erreur Next.js dans le HTML initial. | Le statut est bien 404 avec meta `noindex`. Chrome rend le message localisé après chargement de JavaScript. À revoir avec le gabarit 404 pendant la passe des pages intérieures. |

### Signaux techniques et contenu

- Les URL sans slash de fin des collections et des accueils EN/AR font un seul saut permanent 308. Les chemins canoniques sont servis en 200. Les six liens de comparaison paramétrés en revue reprennent la canonique de la fiche sans paramètres. Les URL de variantes et de confirmation personnelle sont absentes du sitemap. Le formulaire confirme la demande sur place et la référence reste liée à la session.
- La revue renvoie `Disallow: /`, une meta `noindex, nofollow` et un en-tête identique sur les pages publiques. En production simulée, la règle s’applique aux chemins `/dashboard/` et `/api/` dans robots.txt. Les pages commerciales acceptent l’indexation, sans `X-Robots-Tag` bloquant. Le dashboard visiteur redirige vers la connexion, elle-même en `noindex, nofollow`.
- Les canoniques et le hreflang ont été contrôlés sur les URL du sitemap. Un modèle sans traduction arabe complète a donné **404**, sans alternative AR ni entrée de sitemap AR. Une fois complété, sa fiche est revenue en **200** avec des alternatives réciproques. Le brouillon de réalisation et sa photo sont restés inaccessibles jusqu’à publication. Le lien de la réalisation publiée ouvre le bon modèle dans chaque langue.
- Aucun script JSON-LD n’a été trouvé sur les URL explorées. La fourchette personnalisable, en MAD hors livraison, demeure un contenu de fiche. Aucun prix estimatif n’est déclaré comme offre ferme, et aucun avis ou score fictif n’est balisé. Les libellés « Témoignages de démonstration » et les textes fictifs sont absents du HTML, du flux RSC et des scripts publics de production simulée.
- Les URL canoniques contrôlées ont un H1, une description et un contenu principal dans le HTML initial. La langue de document et le sens de lecture correspondent au parcours. Les noms de modèles conservent leur graphie latine en arabe. Les photos informatives ont un alt et les miniatures décoratives un alt vide. La collection permet de comparer les modèles avant de consulter l’estimation sur leur fiche. Les guides de dimensions décrivent l’espace à mesurer et les guides de matière et de budget comparent les plateaux. La livraison renvoie vers les collections et le projet sur mesure. Aucun ajout de lien de rattrapage pour page orpheline n’a été nécessaire.
- À relire lors de la passe intérieure. Les guides de dimensions EN/AR sont plus courts que leurs équivalents FR. Harmoniser les exemples d’encombrement et les liens illustrés implique une validation atelier. Les titres de livraison EN/AR sont formulés comme une question. Le titre SEO peut expliciter la livraison au Maroc et à l’international en gardant le H1 approuvé. Les cas clients ont besoin de photos, mesures et récits autorisés pour développer leurs pages.

## Mesures mobiles

Chrome 158 en mode mobile, viewport de 390 × 844 à DPR 2. Débit descendant de 1,6 Mbit/s, montant de 750 kbit/s, latence de 80 ms et processeur ralenti ×4. Mesures sur le build optimisé de `237da32` avec les données de démonstration, avant l’ajustement du titre de la page réalisation. Un passage de préchauffage serveur par route, puis trois essais avec un contexte Chrome neuf et le cache navigateur désactivé. Le transfert cumule la navigation et les ressources chargées jusqu’à une seconde après l’état réseau inactif.

| Page | Image LCP | Essais LCP (ms) | Médiane LCP | Transfert médian | CLS médian |
| --- | --- | --- | --- | --- | --- |
| `/` | Rive transparente, image du hero · 750 px | 1780 / 1680 / 1640 | 1,68 s | 628 Kio | 0,00034 |
| `/tables-a-manger/` | Rive transparente, première carte · 828 px | 4536 / 4520 / 4532 | 4,53 s | 1 040 Kio | 0,0473 |
| `/tables-basses/ronde-fumee/` | Ronde fumée, image principale · AVIF 720 px | 1588 / 1268 / 1316 | 1,32 s | 346 Kio | 0,00034 |

La collection est la priorité de performance de la prochaine passe. Son LCP dépasse 4 s dans ces conditions. Revoir les tailles de ressources et le chargement des cartes avec les photos définitives. Les mesures de laboratoire ne remplacent pas les données réelles sur le domaine.

## Recette et vérifications sur le domaine réel

- `npm.cmd run build` et `npm.cmd run typecheck` réussis sur la révision auditée. Le build a aussi réussi avec les paramètres de production dans le worktree isolé. `npm.cmd test` a passé ses 4 contrôles sur `237da32`.
- `npm.cmd run test:e2e` a passé ses **24 scénarios** sur `ee50e48`. Cela couvre la publication, la demande, l’acompte, les accès aux photos privées, la disponibilité des traductions et les galeries. Sur les trois accueils, la recette distingue les appuis tactiles natifs sur les boutons et le balayage injecté via Chrome DevTools Protocol. Un contrôle sur téléphone physique reste à faire.
- À 390 px, **Ronde fumée Ø 85 cm** affiche **2 900 à 3 500 MAD hors livraison**. La mesure et la fourchette sont conservées après les passages FR → AR → EN, l’ouverture du guide des tables basses et le retour par sa version arabe. La demande fictive a été confirmée en anglais et retrouvée dans le dashboard avec la même configuration et la même estimation.
- Revue locale disponible sur [l’accueil FR](http://127.0.0.1:3000/), [l’accueil EN](http://127.0.0.1:3000/en/) et [l’accueil AR](http://127.0.0.1:3000/ar/).

Après publication, contrôler depuis le domaine réel la redirection de `www` vers l’hôte canonique, robots.txt, les en-têtes CDN et SSR, la protection de l’aperçu Vercel et l’inspection d’URL dans Search Console. Soumettre le sitemap une fois les modèles publiés. Vérifier le rafraîchissement du sitemap et des pages après publication, retrait et redémarrage. Mesurer le LCP, le CLS et le poids avec les vraies ressources CDN et les modèles définitifs. Confirmer les droits d’intégration web de Champagne & Limousines avant d’activer les fichiers de police sur l’hébergement. Réserver le catalogue et les photos de recette à la base de test.

**Verdict · prêt pour la revue page par page.**
