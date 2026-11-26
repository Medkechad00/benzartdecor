# Benzart Decor · Base de données
Spécification V1 pour revue avant développement · À lire avec le PRD 01 et les annexes 05 et 06.

## Frontières du système

PostgreSQL conserve le catalogue, les réglages et les demandes. Supabase Auth identifie Mohamed et Mehdi. Storage conserve les octets des photos. La base conserve leurs chemins, propriétaires et métadonnées. Next.js valide les formulaires côté serveur. Une demande peut venir du catalogue, d’une inspiration ou d’une conversation WhatsApp déjà reçue. Un même téléphone peut correspondre à plusieurs projets.

## Schéma proposé

Sauf mention contraire, les identifiants sont des UUID et les dates des timestamptz en UTC. Pour les lignes modifiables, garder created_at, updated_at et une version entière pour détecter les modifications concurrentes. Argent en centimes de MAD entiers et dimensions en centimètres décimaux positifs. PK = clé primaire, FK = référence.

| Table | Champs principaux | Règle |
|---|---|---|
| admin_members | user_id PK/FK vers auth.users, active | Deux comptes nominatifs de même rôle. Attribution hors des routes clients. |
| models | id PK, category, slug, name, description_fr, shape, wood, status, reference_dimensions, reference_finish_id, version | Catégories basse/repas, statuts brouillon/publié/retiré. Unicité (category, slug). Hauteur et diamètre, côté, ou longueur/largeur selon la forme. Pour la forme libre, longueur/largeur hors tout. |
| finishes | id PK, label_fr, family | Référentiel de finitions, dont noyer seul. |
| model_finishes | model_id FK, finish_id FK | PK composée. La finition de référence du modèle doit appartenir à cet ensemble avant publication. |
| model_images | id PK, model_id FK, finish_id facultatif, object_path, alt_fr, position, width, height | Ordre stable par modèle. Une image liée à une finition doit correspondre à une finition disponible. Une image réelle de référence est requise pour publier. |
| model_links | model_id FK, related_id FK, kind, position | Pièce assortie ou modèle associé. Deux pièces du duo peuvent être demandées séparément. Empêcher les liens vers soi-même. |
| price_estimates | id PK, model_id, finish_id, dimensions_key, min_minor, max_minor, revision, validated_at, retired_at, is_demo | FK composée vers model_finishes. Une seule ligne active validée par combinaison et format normalisé ; 0 < min ≤ max. Archiver la révision précédente. |
| site_settings | id PK fixe, whatsapp_e164, contact_email, instagram_url | Ligne unique. Rendre publics uniquement les champs de contact publiés. |
| inquiries | id PK, reference unique, channel, status, phone_e164, note, model_id FK facultative, selection_snapshot JSONB, source, landing_path, created_by facultatif, deposit_received_at, version | Téléphone indexé et non unique. Source inconnue admise. Snapshot figé, même après retrait du modèle. Ville précisée ultérieurement sur WhatsApp. |
| inspiration_images | id PK, inquiry_id FK après rattachement, private_path unique, upload_session_id, expires_at, state | Photo privée. États temporaire, validée, rattachée. Nettoyage des objets abandonnés. |
| inquiry_events | id PK, inquiry_id FK, actor_id FK, previous_status, new_status, occurred_at | Historique des changements de statut. Aucun numéro, texte libre ou photo dans le journal technique. |
| submission_keys | key PK, payload_digest, inquiry_id FK, created_at | Clé opaque par soumission logique. Réponse identique en cas de nouvelle tentative identique. Refuser sa réutilisation avec un contenu différent. |
| notification_outbox | id PK, inquiry_id FK, type, state, attempts, next_attempt_at, lease_until, provider_id | Unicité (inquiry_id, type) pour l’alerte initiale. Index sur les notifications dues. |

## Contrat métier à implémenter

1. **Prix visible.** Générer côté serveur le couple estimation/révision affiché. Normaliser les mesures avant recherche. Pour une sélection inconnue, renvoyer « Prix sur devis » et le repère photographié avec ses propres dimensions et finition. La formule de l’atelier pourra remplacer la recherche par format lorsqu’elle sera validée. En production, publier uniquement des références validées, hors livraison.
2. **Intégrité du devis.** Le formulaire transmet un identifiant opaque ou un jeton signé de sélection. Le serveur vérifie modèle, finition, dimensions et révision. Si une sélection est devenue indisponible ou son prix a changé, afficher le nouveau récapitulatif et demander confirmation avant création. Figurer dans le snapshot : nom, matière, mesures, finition, prix affiché ou « sur devis », repère éventuel, devise et exclusion de la livraison. Une mise à jour ultérieure du catalogue ne modifie jamais ce snapshot.
3. **Écriture atomique.** Réserver la clé d’idempotence, créer la demande, rattacher la photo validée le cas échéant et inscrire l’alerte dans la même transaction. Le succès client signifie que la base a confirmé l’écriture. Une panne du mail laisse la demande visible aux deux gestionnaires. Un worker réclame les tâches avec un bail, réessaie avec délai croissant, signale les échecs prolongés et réutilise une clé d’idempotence fournisseur si disponible.
4. **Suivi manuel.** Nouvelle demande → Devis PDF envoyé → Acompte reçu. Sans suite est disponible pour une demande ouverte. La confirmation manuelle du virement fixe une seule fois deposit_received_at. Écrire le changement et son historique dans une transaction avec contrôle de version. Deux clics simultanés ne produisent qu’une commande. Compter les demandes distinctes confirmées. La fabrication et la livraison restent hors suivi du dashboard.
5. **Lecture et index.** Index partiel des modèles publiés par catégorie, index images (model_id, position), demandes (status, created_at, id) et (phone_e164, created_at). Pagination par curseur. Les photos ne transitent pas en binaire dans les requêtes SQL.
6. **Migrations.** Versionner migrations, contraintes, droits et politiques dans Git. Tester une reconstruction vide et une montée de version sur données fictives. Pour une modification incompatible, ajouter le nouveau champ, migrer les données, basculer les lectures puis retirer l’ancien champ après vérification. Isoler seeds de démonstration et données réelles.

## Recette

Créer un modèle avec trois photos et deux finitions ; publier puis retirer une finition. Tester format reconnu, format inconnu et prix modifié entre affichage et envoi. Vérifier la demande historique après édition du modèle. Envoyer deux requêtes identiques simultanément et couper l’e-mail. Attendre une demande, une tâche initiale et une référence. Soumettre deux projets différents avec le même numéro et vérifier leur conservation.
