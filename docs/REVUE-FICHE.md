# Revue locale de la fiche modèle

Base Git `d2b5c5c`. Catalogue fictif et photos de l’atelier, servis par Next.js en mode production avec Supabase local.

## Galerie et guides

« Ronde fumée » contient une seule entrée dans `models.config.images`, identique dans le jeu de démonstration et dans PostgreSQL. Son fichier `ronde-fumee.webp` correspond à la photo M0098 de Benzart Creative Studio. La fiche affiche cette image et réserve les vignettes aux modèles qui disposent de plusieurs vues.

« Rive transparente » contient trois prises de vue distinctes de la même table. Les fichiers `rive-transparente.webp`, `rive-detail.webp` et `rive-face.webp` correspondent respectivement aux originaux M0125, M0126 et M0128. La recette vérifie le chemin de l’image principale, son décodage, son texte alternatif, l’état de la vignette et trois empreintes de pixels différentes dans le navigateur. Elle parcourt les vues 1 → 2 → 3 → 1 au toucher à 390 px, puis à la souris et au clavier à 1440 px.

Chaque fiche ouvre le guide de sa catégorie. Pour une table basse, le guide fait essayer l’emprise du plateau, la hauteur d’assise et le passage autour du canapé. Pour une table à manger, il traite des convives et du recul des chaises. Le lien de retour restaure la sélection du modèle. Une visite directe du guide propose sa collection.

## Duos

L’ancien jeu de démonstration associait « Ronde fumée » à « Ronde en noyer ». Le dossier ne valide aucune paire nommée. Les sept modèles de démonstration démarrent donc sans duo. La migration 008 retire les anciennes associations héritées des deux identifiants connus et conserve les autres champs, les révisions et les demandes déjà mémorisées.

Pour valider un duo, un gestionnaire choisit chaque pièce comme « Pièce assortie pour le duo » dans la fiche de l’autre et publie les deux modèles. Les liens « À découvrir aussi » restent indépendants. La recette crée deux fiches fictives, vérifie la visibilité du choix sur chacune et compare l’instantané mémorisé à l’estimation. Elle retire une association, réessaie l’ancienne demande et contrôle également la vérification transactionnelle PostgreSQL. Les deux fiches d’essai sont retirées à la fin.

## Captures

Les captures montrent la même fiche à deux étapes du parcours. Elles incluent le configurateur et sont cadrées avant la section de livraison.

- [Mobile · vue 3/3](recette/fiche-mobile.webp)
- [Bureau · vue 2/3](recette/fiche-desktop.webp)

Le contrôle de mise en page de `design-taste-frontend` ne relève aucun écart à 390 × 844. À 1440 × 900, il signale huit écarts de bords ou d’occupation. Quatre concernent la colonne du configurateur, trois les colonnes du pied de page et un la largeur occupée par les visuels. L’inspection des captures confirme l’alignement du titre, des champs et de l’estimation dans la colonne de droite. Le contrôle de débordement horizontal passe aux deux largeurs. La typographie suit la configuration locale du commit de départ, avec Fahkwang comme police de repli et la licence web Champagne & Limousines à confirmer.

## LCP mobile de « Ronde fumée »

Le navigateur a désigné la photo principale dans les six essais, avec le texte alternatif « Ronde fumée en noyer, résine fumée ». L’image occupe 350 × 262,5 pixels CSS dans les deux versions. L’élément est `.productPhoto img` avant et `.productPhoto picture img` après.

| Série | Essai 1 | Essai 2 | Essai 3 | Médiane | Octets de l’image |
|---|---:|---:|---:|---:|---:|
| Base `d2b5c5c` | 1 876 ms | 1 876 ms | 1 960 ms | 1 876 ms | 64 861 |
| Fiche corrigée | 1 752 ms | 1 264 ms | 1 324 ms | 1 324 ms | 25 775 |

La médiane baisse de 552 ms (29,4 %) et le corps de la réponse image de 60,3 %. Avant, le navigateur recevait la version portrait de 828 px de large et n’en affichait que le centre. Après, il choisit une source AVIF de 720 × 540, cadrée à l’identique. La source mobile est découverte dans le HTML, et le code du formulaire de demande est chargé à son ouverture. Le transfert de la photo nécessite toujours l’accès public au média dans Supabase.

Les deux séries du 26 novembre 2026 utilisent la même machine, le build de production et la même URL locale. Chrome 158.0.8127.37 émule un écran tactile de 390 × 844 à DPR 2 et un processeur ralenti ×4. Le débit descendant est de 1,6 Mbit/s, le montant de 750 kbit/s et la latence de 80 ms. Un passage de préchauffage est exclu de chaque série. Chaque essai utilise un contexte neuf et un cache navigateur désactivé, sans interaction. La mesure est relevée après le retour au calme du réseau et une seconde de stabilisation. Le TTFB du document varie de 82 à 83 ms pendant ces six essais. Les données brutes incluent le CLS et les temps de transfert. [Mesures des six navigations](recette/fiche-lcp.json)

Un premier recadrage en WebP avait produit une médiane de 1 876 ms. Lors de l’essai avec l’optimiseur Next.js sur le recadrage, le serveur local a servi le fichier source de 685 732 octets. L’AVIF final est encodé directement par Sharp. Sur l’hébergement réel, mesurer aussi le premier encodage à froid, le taux de cache CDN et les temps sur téléphone physique.

## Rejouer en local

Le build de production et TypeScript passent. Les six scénarios Playwright et les quatre tests Node passent, y compris la publication, le devis, la confirmation unique d’acompte, les accès aux photos privées et la reprise après panne de Mailpit. La variante mobile d’une photo de brouillon répond 404 avant publication et 200 après publication. L’appel de maintenance sans jeton répond 403. Un passage local authentifié après la recette confirme une file sans alerte en retard. Le catalogue final contient sept modèles publiés, sans duo de démonstration.

Depuis la racine, avec la pile Supabase locale démarrée, exécuter `npm run local:setup` pour appliquer la migration, puis `npm run build` et `npm run start`. Dans un autre terminal, `npm run test:mobile` mesure « Ronde fumée ». `npm test` vérifie les accès et la messagerie. `npm run test:e2e` couvre la galerie, les devis, le dashboard et les vérifications de navigation. Les accès locaux au dashboard sont disponibles avec `npm run local:access`.

Le fonctionnement du worker et la recette à mener chez l’hébergeur figurent dans le [guide d’exploitation](EXPLOITATION.md#exécution-du-worker).
