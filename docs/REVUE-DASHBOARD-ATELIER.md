# Bureau de l’atelier Benzart

## Comparatif

Les captures utilisent la base de recette locale et une demande fictive. Les liens ouvrent les captures à leur taille originale.

| Écran | Avant · 1440 px | Après · 1440 px | Avant · 390 px | Après · 390 px |
| --- | --- | --- | --- | --- |
| Accueil | [Desktop](recette/dashboard-atelier/avant-accueil-1440.png) | [Desktop](recette/dashboard-atelier/apres-accueil-1440.png) | [Mobile](recette/dashboard-atelier/avant-accueil-390.png) | [Mobile](recette/dashboard-atelier/apres-accueil-390.png) |
| Dossier de demande | [Desktop](recette/dashboard-atelier/avant-dossier-1440.png) | [Desktop](recette/dashboard-atelier/apres-dossier-1440.png) | [Mobile](recette/dashboard-atelier/avant-dossier-390.png) | [Mobile](recette/dashboard-atelier/apres-dossier-390.png) |
| Catalogue | [Desktop](recette/dashboard-atelier/avant-catalogue-1440.png) | [Desktop](recette/dashboard-atelier/apres-catalogue-1440.png) | [Mobile](recette/dashboard-atelier/avant-catalogue-390.png) | [Mobile](recette/dashboard-atelier/apres-catalogue-390.png) |

## Parcours

- L’accueil met les nouvelles demandes avant les devis envoyés. Les lignes affichent la pièce, les cotes disponibles, le statut et la date. Les photos de couverture du catalogue ouvrent les fiches à modifier.
- La fiche garde la liste à gauche sur desktop. Sur mobile, le lien de retour conserve les filtres et ramène à la demande. Les cotes sont accompagnées de leurs libellés pour les lecteurs d’écran. Les photos de catalogue passent par le point d’accès privé existant.
- L’estimation reste celle enregistrée lors de l’envoi de la demande. Le prix convenu et les frais de livraison sont saisis dans la préparation du PDF. La fiche de demande n’enregistre pas ces montants. La destination et le délai sont convenus dans le devis ou précisés dans le message du client.
- L’éditeur affiche la galerie avant l’identité du modèle. « Mettre en couverture » déplace la photo au premier rang. « Monter » permet d’ajuster l’ordre. La liste des champs à compléter renvoie à la section concernée et la saisie arabe conserve son sens RTL.
- Les témoignages distinguent l’accord client et l’état de publication. Les écrans d’accès conservent l’activation puis le TOTP.

## Recette

- Vérification navigateur à 390, 768 et 1440 px sur l’accueil, le dossier et le catalogue. Contrôles du focus, du retour vers la ligne avec ses filtres, d’une liste vide, de l’erreur de formulaire et de la saisie RTL. Aucun débordement horizontal relevé sur ces trois écrans. La connexion TOTP et l’affichage d’un titre long ont aussi été contrôlés à 390 px.
- Sur mobile, un dossier en anglais conserve les cotes 240 × 100 × 75 cm et une estimation fictive de 12 500 à 14 500 MAD hors livraison. La préparation du PDF distingue le prix convenu de 13 500 MAD et les frais de 500 MAD. Le second dossier, en français, conserve l’état « Sur devis » jusqu’à la page du devis. Les textes WhatsApp ont été contrôlés dans les liens.
- Sur le catalogue, trois photos chargées restent dans l’ordre choisi après rechargement. Le test couvre le clic « Mettre en couverture », le réordonnancement au clavier, le brouillon privé, la publication et le retrait. La recette témoignages vérifie aussi le consentement, les accès aux originaux, la galerie, le brouillon et les modifications concurrentes.
- Les quatre tests de `npm test` passent. Ils couvrent notamment les droits d’accès, l’écriture atomique, la révocation et le retrait des secrets du build navigateur.
- Les parcours Playwright ciblés passent. La recette complète couvre aussi la connexion avec TOTP, le passage de la fiche au guide, la demande, la photo privée et la confirmation de l’acompte. Le contrôle complémentaire de navigation publique à six largeurs a atteint sa limite de temps lors du premier passage.
