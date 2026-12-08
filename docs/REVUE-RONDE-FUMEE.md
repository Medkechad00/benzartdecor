# Ronde fumée · Recette locale du 7 décembre 2026

Le modèle commercial `4bd7b8f1-7839-430d-ac75-ace4b66e8ab7` a été validé en brouillon, version 2. Les textes, le nom de la finition et l’alternative de l’image sont disponibles en français, anglais et arabe. Le noyer est documenté dans le catalogue et le dossier éditorial. La seule photo attribuée au modèle dans ces sources sert de couverture. Elle montre le plateau rond et les pieds noirs en métal devant le canapé. [Aperçu privé](http://127.0.0.1:3000/dashboard/catalogue/4bd7b8f1-7839-430d-ac75-ace4b66e8ab7/apercu/) · [Source éditoriale](../Benzart-03-Contenus-V3.md#fiches-modèles) · [Catalogue local](../supabase/demo/catalogue.mjs)

| Cas à 390 px | Estimation observée |
| --- | --- |
| Diamètre 70 cm, hauteur 47 cm, livraison au Maroc | Prix de départ de 7 000 MAD, livraison au Maroc comprise. L’atelier confirme le prix final selon la destination. |
| Diamètre 71,3 cm, hauteur 47 cm, livraison au Maroc | Sur devis, avec la cote exacte. |
| Diamètre 70 cm, hauteur 48,1 cm, livraison au Maroc | Sur devis, avec la cote exacte. |
| Diamètre 70 cm, hauteur 47 cm, livraison hors Maroc | Sur devis. La fiche demande le pays et la ville de livraison. |

Chaque cas et le retour au prix de départ ont été vérifiés en FR, EN et AR. L’arabe s’affiche en RTL. Le piètement en métal et la résine fumée sont affichés comme caractéristiques fixes. [Capture du prix de départ](recette/ronde-fumee/ronde-fumee-prix-de-depart.png) · [Capture sur devis](recette/ronde-fumee/ronde-fumee-sur-devis.png)

Quatre demandes fictives ont suivi le parcours depuis une fiche de recette temporaire. La fiche, le texte WhatsApp, le dossier atelier et l’aperçu imprimable du devis reprennent les libellés de diamètre et de hauteur, les mesures choisies et la destination. La demande en anglais, envoyée avec un numéro fictif étranger pour une livraison au Maroc, a enregistré 7 000 MAD dans le champ du prix de départ. Les trois demandes sur devis ont enregistré un prix vide. Les deux champs du montant convenu sont vides à l’ouverture du devis dans les quatre cas. Le lien WhatsApp a été lu sans envoi et la fiche de recette avec ses demandes a été supprimée.

`node .local/recette-ronde-fumee/validation.mjs` a contrôlé le parcours à 390 px. Le build optimisé, `npm run typecheck` et les quatre tests de `npm test` ont réussi. En FR et AR, Tab mène du diamètre à la hauteur puis au pays de livraison, et les flèches actualisent le tarif. Dans les trois langues, la recette a confirmé la redirection anonyme de l’aperçu vers la connexion, le 404 du slug de brouillon et son absence des collections et du sitemap. Sur Rive transparente, les trois cotes restent disponibles, le changement de largeur ou le choix du bois donne « Sur devis » et le retour à la configuration métal de référence rétablit le prix de départ de 17 000 MAD.

## Publication locale

La démonstration `bd000000-0000-4000-8000-000000000001` occupait le slug commercial. Elle a été retirée puis conservée sous `ronde-fumee-demonstration`. Les deux adresses ont été réattribuées dans une transaction locale avec archivage des révisions. Le verrou des slugs est actif. L’action habituelle du catalogue a publié la fiche commerciale en version 4, avec la configuration, les traductions et la photo du brouillon validé. [Français](http://127.0.0.1:3000/tables-basses/ronde-fumee/) · [English](http://127.0.0.1:3000/en/coffee-tables/ronde-fumee/) · [العربية](http://127.0.0.1:3000/ar/tawilat-qahwa/ronde-fumee/) · [Édition](http://127.0.0.1:3000/dashboard/catalogue/4bd7b8f1-7839-430d-ac75-ace4b66e8ab7/)

Dans une session anonyme, chaque collection a ouvert la fiche commerciale depuis sa carte. Les photos de la carte et de la fiche ont chargé. Les six changements de langue ont conservé le modèle, et chaque page a servi sa canonical et les trois alternatives réciproques. Le sitemap contient une entrée par langue. Les anciens slugs de brouillon et de démonstration sont absents du sitemap et répondent 404 dans les trois langues. Les fiches locales portent `noindex, nofollow` dans le HTML et dans l’en-tête HTTP. Le fichier `robots.txt` interdit l’exploration.

Les deux demandes ont été envoyées depuis la fiche publiée, dans Chrome à 390 × 844 px. Les deux dossiers ont enregistré un diamètre de 70 cm et une hauteur de 47 cm.

| Ville dans la demande | Destination enregistrée | Estimation du dossier atelier |
| --- | --- | --- |
| Marrakech, Maroc | Maroc | À partir de 7 000 MAD, livraison au Maroc comprise |
| Paris, France | Hors Maroc | Sur devis, montant vide |

Les scripts locaux `node .local/publication-ronde/publier.mjs` et `node .local/publication-ronde/recette.mjs` ont abouti. Seules les deux demandes fictives de ce passage ont été supprimées.
