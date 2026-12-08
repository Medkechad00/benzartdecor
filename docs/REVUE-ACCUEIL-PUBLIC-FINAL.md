# Accueil final en mode public simulé

Les trois accueils présentent Rive transparente et Ronde fumée dans l’ordre enregistré. Chaque carte contient la photo, le nom et le bouton localisé. La suppression du prix s’applique à la sélection de l’accueil. Les tarifs et mentions de livraison sont toujours présents dans le HTML compilé des fiches et des collections.

La base Supabase locale comptait zéro témoignage, donc zéro avis à la fois publié et autorisé. Les pages compilées ne contiennent ni le bloc « Nos tables, chez vous », ni son titre, ni carte, ni élément vide à son emplacement. Les guides suivent directement les étapes de commande dans le document, sans espace réservé. Le contrôle est passé en navigation anonyme en FR, EN et AR aux deux largeurs. Les captures précédentes provenaient de l’aperçu de revue locale sur le port 3010. Quand aucun avis autorisé n’existe, ce mode génère les exemples signalés comme fictifs.

| Contrôle à 390 et 1 440 px | Résultat |
| --- | --- |
| Cartes, titres et liens | Les deux cartes affichent leur photo et leur action. Les destinations correspondent à la langue active. Les titres et actions examinés restent dans la largeur du document. |
| Lecture et interactions | Aucune superposition gênante observée. Les contrôles principaux mesurés font au moins 44 px de haut. Le lien d’évitement, le focus des cartes et la FAQ fonctionnent. Le plein écran du menu s’ouvre et se ferme avec Échap, et le focus revient au bouton. |
| Arabe | Sens RTL, position des cartes et des flèches, scansion des titres et chargement d’IBM Plex Sans Arabic vérifiés. Champagne & Limousines se charge en français et en anglais. |
| Visuels des collections | L’image masquée par le survol ou le focus est désormais masquée aussi au lecteur d’écran. Une seule image est annoncée au repos et au focus, dans les trois langues. |
| Netteté | Le détail du hero choisit une variante de 640 px pour 486 px affichés sur ordinateur. La photo de fond de la bannière finale utilise une source locale de 720 px affichée sur 1 440 px. Elle reste légèrement douce sur ordinateur, avec les textes et actions lisibles. |
| Limites des écrans et composition | Le début du titre des collections apparaît au bas du premier écran mobile en français. Le titre est entier au défilement. La composition et les hauteurs validées sont conservées. |

Le build optimisé a compilé et le typecheck a réussi. La simulation a utilisé une configuration de prévisualisation locale désindexée, avec les exemples désactivés et Supabase sur `127.0.0.1`. Le contrôle automatique a rejeté le lancement du serveur Next lié à l’adresse locale avec le motif « blocked by policy ». Chrome a rendu le HTML, le CSS, les polices et les images du build sans serveur Next, avec le JavaScript désactivé pour ces captures. Le menu, le sélecteur et les appels d’estimation ont été vérifiés séparément sur le serveur de revue local. Les deux fiches, dans les trois langues, passent sur devis quand la cote de Rive transparente ou le pays de Ronde fumée change, puis réaffichent le prix validé au retour.

`node .local/accueil-final/recette.mjs --captures` a contrôlé le rendu compilé. `node .local/accueil-final/interactions.mjs` a contrôlé les interactions sur l’aperçu de revue. [Relevé des six vues](../.local/accueil-final/mesures.json)

[Capture mobile à 390 px](recette/accueil-public-final/accueil-fr-390.webp) · [Capture ordinateur à 1 440 px](recette/accueil-public-final/accueil-fr-1440.webp)
