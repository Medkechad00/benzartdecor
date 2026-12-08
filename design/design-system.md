# Système réutilisé · Guides et Atelier

Tokens existants : encre #20211d, texte secondaire #51534c, papier #fff, wash #f5f5f0, séparateurs #deded7, jaune #f5d340, focus #745900. Pas de nouveau système de couleur. Titres sur jaune via `sectionHighlight`, fond inline cloné à chaque ligne. Texte jamais sur photo dans ces pages.

Familles conservées : Champagne & Limousines/BenzartWeb en FR/EN, IBM Plex Sans Arabic en AR, fallbacks existants. Corps revue 18px latin et 16px arabe, interligne 1.6/1.7. H1 fluides 40–72px selon composition, H2 29–44px, H3 22–28px ; métriques arabes plus ouvertes. Mesure de lecture 62ch maximum.

Gouttières et conteneur existants : 20px minimum, jusqu’à 72px ; conteneur 1440px maximum. Sections espacées 52–96px. Grilles 5/7 pour ouverture, 6/6 comparaison, 4/8 chapitres ; une colonne sous 760px. Cadres carrés comparatifs, carré Atelier desktop et portrait 4/5 mobile, pas de hauteur fixe pour texte.

Interactions : `EditorialLink` exact de l’accueil (soulignement, icône logique, hover couleur), `SplitAction` sans déplacement au survol, focus existant 3px. Images éditoriales non interactives sauf lien explicite séparé. Aucun mouvement ajouté. Les dimensions sélectionnées et le retour modèle restent sous la responsabilité de ReturnGuide.
## Extensions de la dernière passe publique

Atelier, révision du 4 décembre : ouverture 2fr/1fr alignée en haut, gouttière 24–56px ; H1 sur toute la grille. Photo carrée avec point focal 50 % / 40 % au desktop, 4/5 au mobile. Étude : deux vues 1,6fr/1fr, même ligne de base, gouttière 16–32px ; vue entière 4/3 et détail recadré ×1,7 à 50 % / 62 %. À 760px et moins, vues empilées séparées de 12px, détail 16/9. Rangée éditoriale sous les images, corps existant, modèle à 24px et action EditorialLink. Les sections ajoutées ont des marges de 48–72px, aucune hauteur minimale. Styles isolés dans `components/WorkshopPage.module.css`.

Les pages de service utilisent le même conteneur et les mêmes variables. Elles passent d'une ouverture à deux colonnes à une colonne à 760 px. Les séparateurs distinguent les options comparables et le fond wash isole un récapitulatif. Les ancres gardent un dégagement au-dessus des sections. Titres avec SectionTitle et sectionHighlight, CTA principal avec SplitAction, CTA secondaires avec EditorialLink. Les canaux, champs et liens gardent des noms explicites, un focus visible et un parcours RTL naturel.
