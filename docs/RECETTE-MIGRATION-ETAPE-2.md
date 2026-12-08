# Recette commerciale · étape 2

## Modèle proposé

**Rive transparente**, table à manger rectangulaire en noyer et résine transparente. C’est le dossier qui réunit trois vues cohérentes de la même pièce, un texte de référence et une étude déjà intégrée à l’Atelier.

| Fait utilisé | Source |
| --- | --- |
| Nom, catégorie, noyer et rive en résine transparente | [Contenus V3, fiches modèles](../Benzart-03-Contenus-V3.md) et étude de la table dans [la revue Atelier](REVUE-ATELIER-FINALISATION.md) |
| Vue de trois quarts, détail de la rive et vue dans l’axe | `supabase/demo/photos/rive-transparente.webp`, `rive-detail.webp`, `rive-face.webp`. Les trois images ont été examinées. Leur usage public reste à confirmer. |
| Cotes et prix associés au modèle seedé | [Contenus V3, exemples de démonstration](../Benzart-03-Contenus-V3.md). Ces valeurs restent hors du brouillon commercial. |

Le [brouillon Supabase](http://127.0.0.1:3000/dashboard/catalogue/e6a09852-d95d-48ee-a55a-43bb0d6051d9/) contient le nom, la matière, le titre, la description et trois textes alternatifs en FR/EN/AR. Les dimensions et les prix sont vides. Le choix « Résine transparente » identifie la finition photographiée et reste à confirmer comme offre commerciale. Le slug provisoire `rive-transparente-brouillon` évite d’écraser la fiche seedée. La cible éditoriale reste `/tables-a-manger/rive-transparente/` et ses équivalents EN/AR. L’API a refusé la publication sans dimensions de référence et l’URL provisoire renvoie 404 côté public.

## Preuves du parcours commercial local

Build optimisé, Chrome mobile à 390 × 844, base Supabase locale. Les montants suivants appartiennent uniquement à la recette.

| Cas | Résultat |
| --- | --- |
| Règle de tarif et limite | Pour la même finition, la règle sur plage s’applique à 239,9 cm. À 240 cm, le tarif exact configuré prend la priorité. À 240,1 cm, la sélection passe sur devis. Le moteur actuel accepte une règle de plage par finition et des tarifs exacts prioritaires. |
| Demande tarifée EN, `BD-BBF8AF438D174A` | La fiche, le texte prérempli WhatsApp, la ligne Supabase, le détail dashboard et l’estimation reprise au PDF concordent. Table de recette locale, résine transparente, 240 × 100 × 75 cm, 12 500–14 500 MAD hors livraison. Le snapshot indique `language=en` sur la demande, `currency=MAD` et `deliveryIncluded=false`. |
| PDF imprimable | La sortie EN porte la mention de démonstration. L’estimation enregistrée est séparée des montants convenus saisis pour le test. 13 500 MAD pour la table et 500 MAD de livraison donnent 14 000 MAD. Le PDF tient sur une page A4 contrôlée visuellement. |
| Demande sur devis FR, `BD-C400210AD88C4C` | Aucun montant dans l’estimation de la fiche, le texte WhatsApp ou le PDF vierge. Prix enregistré à `null`, devise MAD et livraison exclue. Le dashboard affiche « Prix sur devis · hors livraison ». |

Les deux références identifient des demandes de test utilisées comme preuves pendant l’essai. Le test efface ensuite les demandes et le modèle isolé. Le texte WhatsApp a été lu dans le lien, sans ouvrir la conversation. Aucune transmission de devis à un client.

**Corrections**. WhatsApp reprend l’estimation courante lorsqu’elle est prête, avec la mention hors livraison et le marquage de démonstration applicable. Le dashboard affiche la devise MAD. Le PDF présente l’estimation enregistrée à part et garde les montants définitifs à saisir. Le brouillon accepte une référence vide avec publication bloquée tant que les dimensions requises manquent.

## Vérifications et lancement

- `npm run build` et `npm run typecheck` réussis.
- `node scripts/prepare-rive-transparente-draft.mjs` a enregistré le brouillon et vérifié le refus de publication.
- `npx --no-install playwright test parcours-commercial-migration.spec.mjs` réussi deux fois. Impression PDF depuis Chrome, puis contrôle visuel après rendu Poppler.
- Les six pages juridiques et les trois formulaires Projet sur mesure répondent 200. La notice précise le numéro WhatsApp obligatoire et renvoie vers la confidentialité dans la langue active. La page identifie Supabase et Mailpit pour l’aperçu, seuls services de données et de messagerie confirmés ici. L’identité de l’exploitant et les coordonnées déjà documentées sont reprises. [Guide officiel CNDP](https://www.cndp.ma/conformite-des-sites-web/) · [Loi marocaine 31-08](https://adala.justice.gov.ma/api/uploads/2024/03/01/protection%20de%20consommateur-1709283839988.pdf).
- La [recette du hero sur le déploiement cible](../Benzart-06-Trafic-et-exploitation.md#recette-du-hero-mobile-sur-le-déploiement-cible) prévoit au moins trois essais à froid et trois à chaud, avec confirmation du cache de l’image. Aucun projet cible lié ni URL de déploiement n’est disponible dans le projet local, donc la mesure sur la cible reste à exécuter.

## Décisions à confirmer par Mohamed

1. **Fiche Rive transparente**. Les décisions sur les photos, les dimensions, le piètement, la finition et le prix de départ figurent dans la validation commerciale ci-dessous. La fiche reste en brouillon pour la validation finale de Mohamed.
2. **Conditions générales du devis**. Préciser la validité du devis, les garanties et les conditions de rétractation. Le délai habituel au Maroc et la base de calcul de l’acompte sont confirmés dans la [documentation métier](../Benzart-01-PRD.md#conditions-de-commande-confirmées-par-mohamed). Les frais, modalités et échéances propres au projet sont précisés au devis.
3. **Exploitation et confidentialité**. Confirmer l’adresse et les identifiants professionnels, le contact de suivi et de réclamation, l’hébergeur et les prestataires actifs avec leurs régions, les outils d’audience, la conservation et les références CNDP ou de transfert applicables. Les informations de production attendues sont regroupées ici.

## Préparation locale du 7 décembre 2026

Le brouillon `e6a09852-d95d-48ee-a55a-43bb0d6051d9` conserve son identifiant, ses réglages et son état. La vue de trois quarts ouvre la galerie, suivie de la vue plongeante puis du détail de la rive. Les trois descriptions et les textes alternatifs s’appuient sur les photographies existantes et la [fiche éditoriale](../Benzart-03-Contenus-V3.md#fiches-modèles). La résine transparente désigne la finition de l’exemplaire photographié. Les cotes de référence et la grille tarifaire restent vides.

La fiche de démonstration `bd000000-0000-4000-8000-000000000004` occupe encore le slug `rive-transparente`. La contrainte d’unicité porte sur la catégorie et le slug, quel que soit le statut. Au lancement, retirer la démonstration et lui donner un slug distinct, puis attribuer `rive-transparente` au brouillon commercial par son identifiant actuel. Vérifier ensuite les liens de collection, les trois URLs et le sitemap après publication. Le slug de brouillon n’a jamais servi de destination publique et répond 404 en local.

## Validation commerciale du brouillon Rive transparente

Mohamed autorise les trois photos. La galerie commence par la vue de trois quarts, puis la vue plongeante, puis le détail de la jonction noyer et résine. La pièce photographiée mesure 220 × 85 × 75 cm, porte des pieds en métal et présente une finition en résine transparente. Le client choisit le métal ou le bois, puis convient de la forme des pieds avec l’atelier.

À ces seules dimensions, avec le métal et la finition photographiée, le prix de départ public confirmé est de 17 000 MAD, livraison comprise. L’atelier confirme le montant final selon la destination. Toute modification des cotes ou le choix du bois passe sur devis. Le tarif de départ est stocké dans la configuration du modèle et l’estimation enregistrée distingue ce tarif d’une fourchette. Le devis reprend le prix de départ à titre d’estimation et laisse les montants convenus à saisir. Aucune ventilation de la vente passée n’a été enregistrée. Les règles de calcul des autres modèles et les versions de devis déjà finalisées conservent leurs données.

`node scripts/prepare-rive-transparente-draft.mjs` applique les données au brouillon local existant. Le statut, l’identifiant et le slug du brouillon restent en place. Les données supplémentaires utilisent les champs JSON existants de Supabase.

Le typecheck et le build ont réussi. Deux scénarios Playwright ont vérifié l’aperçu et le parcours à 390 px en FR, EN et AR. Les neuf demandes fictives ont été contrôlées dans le dashboard avec les dimensions, le matériau du piètement et le bon état tarifaire. Les liens WhatsApp ont été lus sans envoi. La finalisation d’un devis de recette avec un total convenu de 17 000 MAD donne un acompte et un solde de 8 500 MAD chacun. Trois scénarios de régression ont couvert les tarifs existants, les frais de livraison à déterminer ou à zéro et la réimpression d’une version archivée. La fiche publique de recette et ses demandes ont été effacées après le test.

La relecture du configurateur limite le texte sur le choix des pieds aux modèles qui proposent ce choix et ajoute le conseil d’indiquer sa ville dans l’état « Sur devis ». Le test ciblé `npx --no-install playwright test rive-transparente-offer.spec.mjs --grep 'aperçu privé'` a validé les deux textes à 390 px en FR, EN et AR. « Aller au contenu » s’affiche avec Tab, mène au contenu avec Entrée et reste masqué après un appui tactile. Les deux captures mobiles ont été actualisées.

## Publication locale de Rive transparente

Le catalogue a retiré la démonstration `bd000000-0000-4000-8000-000000000004`, conservée sous le slug `rive-transparente-demonstration`. La réattribution locale des deux slugs a archivé les révisions précédentes dans une transaction. Le verrou des URLs a été réactivé avant la fin de la transaction. L’action habituelle du catalogue a ensuite publié la fiche `e6a09852-d95d-48ee-a55a-43bb0d6051d9` en version 5. Sa configuration, ses trois photos et ses traductions sont identiques à celles du brouillon validé.

Les trois routes locales `/tables-a-manger/rive-transparente/`, `/en/dining-tables/rive-transparente/` et `/ar/tawilat-taam/rive-transparente/` s’ouvrent depuis leurs collections. Les canoniques propres à chaque langue, les hreflang réciproques, le sélecteur et le sitemap ont été vérifiés. Les anciens slugs locaux de démonstration et de brouillon répondent 404. L’environnement local sert `X-Robots-Tag: noindex, nofollow` et bloque l’exploration dans `robots.txt`.

À 390 px, les demandes envoyées depuis la fiche commerciale ont repris la ville du message dans le dossier atelier. Marrakech, 220 × 85 × 75 cm et pieds en métal ont conservé le prix de départ de 17 000 MAD livraison comprise, à confirmer. Casablanca, 220 × 86 × 75 cm et pieds en bois ont conservé l’état « Sur devis » avec un montant vide. Le texte des deux liens WhatsApp a été vérifié sans envoi. Seules les deux demandes fictives créées pour cette recette ont été supprimées.
