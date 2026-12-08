# Guides et Atelier — rédaction et composition

3 décembre 2026. Source intégrable : `lib/editorial-pages-copy.ts`. Travail local sur la version actuelle ; ces textes ne constituent pas une validation de publication par Mohamed.

## Inventaire des guides publiés

L’inventaire de `lib/guides.ts`, des routes localisées et des composants existants comporte quatre fiches. Le sujet « Commander une table au Maroc depuis l’étranger » est explicitement affecté à la page Livraison dans Contenus V3 ; ce n’est pas un cinquième guide publié.

| Identifiant | Décision du lecteur | Composition convenue avec le designer | Suite utile |
|---|---|---|---|
| budget | Comparer deux dessins sans confondre finition, dimensions et livraison | Introduction courte, grand comparatif de deux photos, facteurs du devis, estimation et prix confirmé | Fiches préconfigurées au même format, puis collection repas |
| guide | Déterminer un format utilisable par ses convives dans sa pièce | Photo de contexte, mesures, essai au sol, hauteur et chaises, liste des données à garder | Retour au modèle avec choix conservés, ou collection repas |
| coffeeGuide | Choisir une table accessible depuis son canapé sans gêner le passage | Photo de contexte, mesures autour du canapé, gabarit au sol, essai de hauteur, liste pratique | Retour au modèle, ou collection des tables basses |
| material | Choisir le dessin du plateau et comprendre ce qui varie d’une pièce à l’autre | Détail du noyer, deux photos comparées, singularité des plateaux, choix dans la pièce | Fiche du modèle et guide budget |

Chaque guide comprend un H1, une description de métadonnées, une introduction, des explications finales FR/EN/AR et une conclusion avec intérêt et action explicites. Les légendes apportent une information de lecture de la photo ; elles n’inventent ni dimensions photographiées communes ni surcoût de la résine.

## Atelier

Composition décidée avec le designer : fabrication à Marrakech et photo de l’atelier ; interlocuteurs et préparation à distance ; noyer et détail réel de Rive transparente ; choix du format, plateau et piètement ; vue entière d’une table fabriquée ; étapes de commande ; livraison ; invitation à présenter un projet.

Le texte distingue les faits disponibles : Mohamed et Mehdi suivent les demandes ; Mehdi Elmoudden est le vendeur exerçant sous Benzart Decor. Aucune identité d’un artisan photographié, biographie, ancienneté, certification ou technique non documentée n’est inventée. La table finie est présentée comme un modèle du catalogue, sans récit de livraison client. À la demande du designer, les paragraphes sur la matière et le plateau fini décrivent les photos Rive transparente retenues, et non la résine turquoise d’une autre photo.

## Faits et sources

| Fait | Statut | Source et date | Formulation retenue |
|---|---|---|---|
| Fabrication Marrakech et choix dimensions/finition | Documenté, repris dans la homepage validée | PRD 25/11/2026 ; Contenus V3 26/11/2026 ; `component-review-copy.json` actuel | Fabriquée dans notre atelier à Marrakech ; choix précisés avec le visiteur |
| Estimation en MAD hors livraison, si disponible | Instruction utilisateur/projet actuelle | AGENTS.md ; homepage validée ; Contenus V3 | Aucun prix numérique ajouté dans les guides |
| Devis PDF confirme prix, finition et livraison | Documenté | Contenus V3 et AGENTS.md | Différence claire entre estimation et prix confirmé |
| Devis accepté et acompte reçu avant fabrication | Instruction utilisateur/projet actuelle | AGENTS.md ; homepage validée | Fabrication après acceptation et réception de l’acompte |
| Acompte 50 %, solde 50 % avant livraison ; nouvelles hebdomadaires | Documenté | Contenus FR, sections commande/fabrication ; `Editorial.tsx` et traductions existantes | Conservé sur Atelier comme information pratique existante |
| Délai Maroc habituel 4 à 5 semaines depuis acompte, livraison comprise | Documenté | Homepage validée ; Contenus V3 ; AGENTS.md | Présenté comme habituel, jamais comme garantie |
| International : coût et délai au devis | Documenté | Homepage validée ; Contenus V3 | Destination demandée dès le premier échange |
| Visites de l’atelier sur rendez-vous | Documenté | PRD ; Contenus V3 | Aucune ouverture libre ou horaire inventé |
| Mohamed/Mehdi suivent les demandes ; Mehdi vendeur | Documenté | PRD ; Contenus FR, suivi des demandes et identité | Rôles limités aux informations disponibles |
| Capacité exacte d’un format et dimensions ergonomiques universelles | Non validé | Contenus V3 demande une configuration réellement mesurée | Aucun chiffre de capacité par longueur ni norme d’espacement inventé ; méthode d’essai avec les vraies chaises |

## Langues et voix

Français au vouvoiement ; anglais direct et sobre ; arabe standard moderne, adapté au contexte marocain, sans Darija. Les faits et étapes sont identiques dans les trois langues. Les noms commerciaux sont conservés en FR/EN ; AR emploie les descriptions compréhensibles des modèles. Les composants affichent les noms issus du catalogue lorsqu’un lien renvoie au modèle. Le rendu doit utiliser RTL et isoler tout nom latin ou chaîne numérique venant des données.

Les invitations de collection reprennent la question concrète : convives, chaises et recul pour le repas ; longueur, hauteur et circulation pour la table basse. Le lien doit employer le composant secondaire exact de la homepage.

## Vérifications rédactionnelles

- Lecture des quatre guides, de la page Atelier et des deux invitations dans chaque langue ; absence de prix de démonstration et de promesses de capacité.
- Contrôle par script TypeScript : quatre guides par langue ; parité des identifiants et de l’ordre des sections ; champs titre, métadonnées, introduction et CTA présents ; aucune chaîne TODO/TBD/Lorem ni prix démo ; zéro diagnostic de syntaxe à la transpilation.
- Vérification des correspondances texte/photos avec le designer avant intégration.
- Les mesures fournies sont une méthode d’essai dans la pièce, pas des recommandations normatives non sourcées.
- External similarity scan: not run. Contenu rédigé à partir des sources internes ; aucune recherche concurrentielle ni copie externe.
- Les captures, métadonnées rendues, liens et parcours de retour sont vérifiés par l’intégration et la recette du parent ; aucune vérification navigateur revendiquée par la rédaction.

État : contenu final prêt pour la revue éditoriale et visuelle locale. Aucun fait essentiel bloquant omis ; les données d’estimation et les photos publiées restent sous le contrôle du catalogue.
