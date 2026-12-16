# Benzart Decor · Refonte du Bureau de l’atelier

## Mission

Implémenter une refonte complète du dashboard privé et de la connexion dans `Benzart-Decor-Dossier`. Utiliser `$ultimate-ui-ux-designer` et lire ce brief. Rester en local pour la revue. Livrer une interface réellement connectée aux parcours existants et des preuves visuelles desktop et mobile. Développer sur une branche de travail dédiée issue de la version locale validée, en préservant les modifications en cours.

## Direction visuelle

Le Bureau de l’atelier doit ressembler à un outil de travail Benzart. Reprendre le logo, les polices locales approuvées, les tokens jaune, noir et blanc déjà en place et IBM Plex Sans Arabic lorsqu’un éditeur affiche du texte arabe. Garder des contrastes lisibles, notamment du texte noir sur les actions jaunes. Composer avec du blanc cassé, des surfaces claires, des bordures fines et des titres noirs. Réserver le jaune à l’action principale et à la sélection. Utiliser une grille asymétrique et des espacements réguliers. Pas de gradient décoratif, de glassmorphism, de métriques inventées ni de bloc de bienvenue vide.

Des références fournies, reprendre la hiérarchie entre le panneau principal et les panneaux utiles, le rythme entre zones denses et zones ouvertes, et la navigation latérale dont l’état actif est immédiatement identifiable. La référence recrutement a été fournie deux fois. Les couleurs, polices, graphiques financiers, anneaux de score et compositions exactes des références restent hors du design.

## Composition desktop

- Rail de navigation de 224 à 248 px, visible en desktop, avec logo, icônes, libellés et indication active accessible. Réutiliser les routes existantes. Mettre « Voir le site » et « Déconnexion » dans la zone utilitaire. Sur tablette, réduire le rail ou passer à une navigation compacte selon la largeur réellement disponible.
- En-tête compact par page. Un seul H1 visible, une action principale si elle existe, des breadcrumbs surtout dans les écrans de détail et d’édition. Éviter un deuxième bandeau répétant le titre.
- Accueil sur une grille 12 colonnes. Le panneau « Demandes à traiter » occupe environ 8 colonnes avec référence, statut, date et action. Le panneau « Sur l’établi » occupe les 4 colonnes restantes avec les deux modèles existants, leurs miniatures si disponibles et l’action « Créer un modèle ». Placer les nouvelles demandes en premier. Préserver le parcours de suivi des devis en cours. Si les données retournées sont limitées, présenter la sélection sans l’afficher comme un total.
- Réutiliser un petit système commun pour les listes, champs, boutons, statuts, alertes et espaces vides. Prévoir les états chargement, vide, erreur, succès et enregistrement en cours là où ils existent. Le statut se lit en toutes lettres. Une photo du catalogue suffit à ancrer visuellement le Bureau dans l’atelier lorsqu’une pièce possède déjà un visuel.

## Tous les écrans à couvrir

| Écran | Composition et tâche |
| --- | --- |
| Bureau | Prioriser les demandes, reprendre un modèle, entrer dans les autres modules |
| Demandes | Liste lisible et filtres existants. En détail, grouper coordonnées, configuration, suivi et actions. Mettre l’action métier active au premier plan. |
| Devis | Séparer les champs éditables du récapitulatif des montants. Garder la reprise de brouillon, l’historique, la finalisation et l’impression. Isoler les styles écran des styles d’impression A4. |
| Catalogue | Montrer photo, statut et lien d’édition. Garder les réglages d’ordre, les aperçus, les variantes, les prix et le parcours brouillon/publier. |
| Guides | Montrer états de traduction et accès à chaque langue. Structurer l’éditeur en sections. Garder les aperçus et la publication séparée FR/EN/AR. |
| Témoignages | Montrer la pièce, l’avis et son état. Garder les contrôles de publication et le flux média. |
| Réglages | Regrouper FAQ et conditions de commande avec les autres réglages existants. Montrer où enregistrer et ce qui a été sauvegardé. |
| Connexion et activation | Fournir un écran cohérent pour connexion, TOTP et activation si cette route partage le parcours. Garder chaque étape, les erreurs et les méthodes de récupération déjà disponibles. |

Le checkout examiné contient les layouts sous `app/dashboard/`, notamment `app/dashboard/(prive)/layout.tsx`, `app/dashboard/(prive)/page.tsx`, le CSS `app/dashboard/workshop.css`, le form de connexion dans `components/AdminActions.tsx` et les composants de navigation et d’accueil sous `components/dashboard/`. Commencer par vérifier ces fichiers et l’inventaire complet dans le checkout actuel. Étendre le système visuel à tous les écrans privés découverts et à leurs détails.

## Mobile · une interface d’app web

À partir de 320 px, remplir le viewport. En haut, un header court avec titre lisible et retour sur les pages imbriquées. En bas, une barre de navigation avec **Bureau · Demandes · Catalogue · Plus**, icône et libellé sur chaque entrée. « Plus » regroupe Guides, Témoignages, Réglages, Voir le site et Déconnexion. Utiliser `aria-current` pour la destination active. Prendre en compte `env(safe-area-inset-bottom)` et réserver la place de la barre dans le contenu.

Faire passer les tableaux utiles sur des lignes empilées avec référence, statut, date et action visibles, ou sur un défilement local explicitement signalé pour les données qui nécessitent une vraie grille. Mettre les filtres dans un panneau accessible lorsque le nombre le justifie. Champs en colonne, actions à portée du pouce, cibles tactiles autour de 44 px, vérification du clavier virtuel et absence de débordement à 320 px. Les actions d’édition ne doivent pas être masquées par la barre du bas. Aucun cadre décoratif en forme de téléphone.

## Connexion · entrée sobre et identifiable

Sur desktop, composition environ 5/7. Un panneau d’identité noir avec logo et une seule photo réelle de l’atelier disponible dans le projet si elle soutient la composition. À droite, formulaire clair et centré autour de 420 px, avec une action primaire jaune. Sur mobile, réduire l’identité à un bandeau sobre et montrer le formulaire avant le visuel. Garder le lien « Revenir au site » discret.

Préserver l’autofill e-mail et mot de passe, la saisie et le collage du code TOTP et le focus au passage d’une étape à l’autre. Garder la validation serveur, les messages accessibles et les attributs existants utiles. Vérifier mot de passe, code, rechargement de session et déconnexion sur un compte local de recette. Préserver les contrôles de rôle, RLS, rate limiting et la gestion des cookies. Les pages privées et leurs aperçus gardent leurs protections.

## Icônes et animation

Réutiliser `lucide-react` présent dans le checkout examiné. Importer les icônes utilisées par nom, garder une taille et un trait cohérents, et donner un nom accessible aux boutons à icône seule. Les icônes accompagnant un libellé sont décoratives. Ajouter `motion` si absent et compatible avec le checkout. Limiter les composants clients Motion au menu « Plus », aux panneaux de filtres et à une transition légère entre les étapes de connexion. Environ 160–220 ms, petite translation ou fondu, avec `prefers-reduced-motion`. Garder les interactions simples en CSS et les données côté serveur. La fermeture d’un panneau doit rendre le focus au déclencheur.

## Recette et livraison

1. Capturer l’existant en local. Mettre au point la navigation, le Bureau et le login, puis décliner le système sur le reste du dashboard.
2. Maintenir les règles métier, les routes et le rendu du site public. Vérifier le scope CSS et contrôler la navigation par clavier, le focus, les libellés, les états d’erreur et le contraste.
3. Vérifier dans Chrome à 1440, 768, 390 et 320 px, avec des libellés longs et le mode de mouvement réduit. Tester navigation mobile, login/TOTP/logout, demandes, devis/print, édition catalogue et aperçus, publication de guide, témoignage et réglages. Utiliser les données locales de recette et les scénarios existants. Préserver le layout produit et guide dans leurs aperçus.
4. Exécuter le build local, le typecheck, `npm test` et les Playwright ciblés présents dans le dépôt. Distinguer les contrôles exécutés des contrôles bloqués.
5. Montrer au minimum Bureau et connexion en desktop et mobile, plus une capture mobile d’une demande ou d’un devis. Donner le lien local, les fichiers principaux touchés, l’état des tests et les différences restantes. Garder les captures de recette locales. Ne pas déployer avant validation visuelle.
