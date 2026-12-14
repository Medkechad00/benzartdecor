# Premier chargement mobile — recette

La cascade du SHA c198562 montre que le navigateur découvre les images lazy de l’accueil avant la fin du hero, même avec leur priorité basse. DeferredPublicImage conserve l’image principale en HTML et réserve les mêmes dimensions ; sur mobile, les images secondaires sont découvertes après décodage de cette image, ou dès que leur conteneur approche du viewport. Un fallback noscript conserve les images sans JavaScript. Le même mécanisme couvre les cartes suivantes d’une collection et les suggestions sous la fiche modèle. Sur desktop elles sont libérées dès l’hydratation.

Les collections AR n’utilisent que les graisses IBM 400/700 au premier écran. La déclaration 600 y est différée jusqu’au défilement, au clavier ou à l’approche d’un titre concerné. Sans JavaScript, sa feuille est chargée normalement. Les autres pages, notamment le configurateur où la graisse 600 est visible, gardent la déclaration complète dès le HTML. Aucun glyphe ni aucune graisse n’est supprimé des fichiers.

La photo de référence est une source WebP 960×1280 ; la taille CSS 372 px au DPR 2,625 demande 977 px. Le redimensionnement est déjà borné à la source. Son format, sa qualité et sa chaîne de visibilité/retrait ne changent pas. L’estimation, les devis et leurs handlers ne sont pas modifiés.

Mesures et preuves de la passe : .local/cloudflare/mobile-first/BILAN.md. Profil réellement utilisé : Pixel 7, 412×839 CSS, DPR 2,625, 200000 octets/s descendants, 80 ms de latence ajoutée, CPU ×4. Le libellé 393×851 du rapport précédent était incorrect ; les valeurs réelles sont maintenant enregistrées par visite.
