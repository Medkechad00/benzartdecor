# V1 WhatsApp — préparation en recette

## Mode autonome (passe depuis 59ff8d6)

Sur la recette noindex, les fiches, le projet sur mesure et le contact ouvrent
WhatsApp sans appeler automatiquement l’estimation, créer une demande ou charger
le dashboard. Le configurateur conserve ses dimensions, finitions et règles de
validation. Ville/pays et texte du projet sont facultatifs, gardés en mémoire.
Les liens incluent la page localisée ; le clic n’est ni un envoi ni une réception.
L’atelier confirme le prix et la livraison. Aucun prix numérique de recette n’est
affiché dans ce mode : aucune approbation commerciale des données fictives ne peut
être déduite de leur publication. Les offres et règles de calcul sont conservées.

Le lien « Recette : tester le parcours complet » (`?parcours=complet`) réactive
explicitement l’estimation et le formulaire existants sur une fiche, ou le
formulaire inspiration sur le projet sur mesure. Ce paramètre est inopérant hors
recette noindex, ne change pas la canonique et n’accorde aucun droit atelier. Le
retour au mode autonome retire le paramètre. Le dashboard et ses contrôles ne
changent pas. Les protections des médias et la publication manuelle des snapshots
restent identiques. Le contenu ci-dessous décrit le pilote précédent et les
opérations atelier ; son estimation automatique concerne désormais le mode complet.

La réception réelle reste à tester par Mohamed et Mehdi, sans présumer d’un
résultat. Numéro officiel, catalogue/photos, éventuels prix de départ, livraison,
responsable et délai de traitement doivent être validés séparément. Le devis peut
être préparé dans un outil atelier approuvé par l’équipe ; le dashboard Workers
Free de recette reste un outil d’essai avec des pics CPU déjà documentés, pas un
prérequis technique de la préparation publique WhatsApp.

Périmètre : Worker de recette uniquement, Workers Free, Supabase de recette distinct. Le prototype de fiche active WhatsApp uniquement lorsque BENZART_DEPLOY_ENV=recette et SITE_LIVE=false. Il ne décide pas du lancement public. Aucun changement du calcul ou des API d’estimation/devis.

## Parcours proposé

Ouvrir une fiche, choisir les dimensions et la finition, relire l’estimation actuelle, renseigner éventuellement ville/pays, puis préparer le message WhatsApp. Les informations de destination restent en mémoire ; elles ne changent pas le pays de livraison sélectionné pour une offre. Le message reprend les choix actuels et ajoute les informations explicitement renseignées. Une estimation en cours ou indisponible n’empêche pas de préparer une demande avec des dimensions valides ; aucun ancien prix n’est réutilisé. Le message reste modifiable dans WhatsApp.

Le clic n’envoie rien et ne crée pas de dossier. Seule la confirmation d’envoi dans WhatsApp transmettrait le message au numéro destinataire. Les tests doivent intercepter les liens : aucun message réel ni appel à WhatsApp.

## Réception et traitement atelier

1. Le destinataire lit le message dans sa boîte WhatsApp habituelle ; aucun webhook ni enregistrement automatique n’est ajouté.
2. Il confirme le modèle, les mesures, la finition, la destination et les coordonnées. Le texte envoyé par le client est modifiable et ne vaut pas validation d’un prix.
3. Dans Demandes → Contact WhatsApp reçu, rechercher le numéro avant de créer un projet distinct. En recette, le formulaire permet aussi de choisir FR/AR/EN et de noter les dimensions ; les API acceptaient déjà ces champs. Aucun changement des droits ou RPC.
4. Copier le message dans le dossier. Un dossier manuel ne lie pas automatiquement le modèle ni son estimation signée : l’atelier vérifie le catalogue et renseigne la désignation complète, le prix convenu, la livraison et le délai dans le devis.
5. Enregistrer puis finaliser une version, relire le PDF et le transmettre manuellement après accord sur les informations. Marquer « devis envoyé » seulement après transmission effective. Confirmer un acompte seulement lorsqu’il est réellement reçu.

La recette sert aux essais fictifs. La capacité du Worker Free à faire fonctionner durablement l’atelier n’est pas déduite d’un succès HTTP 200 ; les pics CPU précédents restent pertinents. Aucun environnement commercial ne doit être déclaré validé sans vérification actuelle, comptes nominatifs/TOTP, données réelles approuvées et parcours devis/PDF fiable. Aucun test avec écriture sur le Live n’est autorisé ici.

## Changements publics à décider séparément

- Autoriser explicitement le mode WhatsApp hors recette, avec le numéro officiel confirmé. Retirer les mentions de démonstration uniquement du futur environnement commercial ; la recette reste identifiable et noindex.
- Décider du sort du formulaire classique, du projet sur mesure, des CTA accueil/menu/contact/guides et des textes de confirmation/FAQ. Le prototype ne généralise pas silencieusement ce remplacement.
- Vérifier les mentions de confidentialité pour les échanges WhatsApp et les données saisies manuellement dans Supabase, ainsi que les coordonnées réelles figurant sur le PDF. Ne pas promettre une réception, une référence ou une alerte automatique pour un simple clic.
- Garder l’estimation actuelle et la distinction prix table/livraison/offres selon la destination réellement choisie. Vérifier les prix approuvés sans supprimer les protections contre les tarifs fictifs.
- Valider l’atelier retenu et sa procédure de publication manuelle des snapshots. La bascule du domaine, les données Live, les comptes commerciaux et l’indexation restent des décisions distinctes.

## Validation de Mohamed et Mehdi avant GO

| Sujet | Validation concrète attendue |
|---|---|
| Catalogue réel | Liste exacte des modèles vendables, noms, formes, dimensions réalisables, finitions, disponibilités et statuts. Aucun modèle fictif publié pour le lancement ; préserver les brouillons commerciaux existants. |
| Photos | Bon modèle/bonne finition, qualité mobile, autorisation d’utilisation, droits, textes alternatifs et retrait effectif ; garder la préparation Rive et les offres validées dans leur statut autorisé. |
| Prix affichés | Prix et fourchettes MAD réels, dimensions couvertes, offres et exclusions, base de calcul, mention hors livraison ou inclusion précisément autorisée. |
| Livraison | Villes/pays servis, frais, montage et prestations incluses, modalités internationales, fabrication et délais confirmés à partir de l’acompte. |
| Numéro WhatsApp | Numéro complet, propriété, réception effective sur les appareils de l’équipe, accès des deux personnes, horaires et responsable. La présence d’un numéro dans Réglages ne prouve pas sa validation commerciale. |
| Traitement des demandes | Responsable et délai de réponse, recherche des doublons, saisie des langues/dimensions, qualification, montants convenus, finalisation et relecture PDF, transmission réelle, suivi/relances et confirmation réelle de l’acompte. |

Le verdict opérationnel et les preuves sur le SHA final sont conservés dans .local/cloudflare/whatsapp-v1/BILAN.md. Un GO commercial exige la validation conjointe des points ci-dessus ; aucune validation humaine n’est présumée.

Le mode de recette lit les bindings Cloudflare pendant les requêtes dynamiques et l’environnement du build pendant la génération statique. La recherche de numéro et la déconnexion restent désactivées avant hydratation pour éviter une soumission native ou un clic sans effet.
