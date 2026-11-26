# Benzart Decor · Sécurité et données clients
Spécification V1 pour revue · Les contrôles et la recette s’appliquent en préproduction avant ouverture publique.

## Matrice d’accès

| Acteur | Catalogue et réglages | Demandes et photos | Administration |
|---|---|---|---|
| Visiteur | Lire la projection publiée | Soumettre via une route serveur validée. Recevoir sa confirmation et sa référence. Aucun accès à la liste ni aux objets privés. | Aucun |
| Compte connecté sans rôle actif | Mêmes droits que le visiteur | Mêmes droits que le visiteur | Aucun |
| Mohamed ou Mehdi, membre actif | Gérer catalogue, photos et coordonnées | Consulter, créer une demande manuelle, suivre les statuts, ouvrir une photo privée | Même rôle pour les deux. Pas de gestion des secrets ni d’auto-attribution de rôle depuis le dashboard. |
| Service de réception | Lire la sélection validée | Créer par une opération transactionnelle étroite | Aucun accès interactif |
| Worker d’alerte et de nettoyage | Aucun besoin de lire le catalogue | Réclamer les tâches dues, envoyer une référence avec lien privé, nettoyer les objets temporaires expirés | Identité serveur dédiée |

## Contrôles à construire

- **Identité.** Deux invitations nominatives et MFA pour les deux administrateurs. Vérifier la session, le niveau MFA et l’appartenance active sur chaque accès administratif, y compris les mutations et les téléchargements. Tester la révocation d’un compte avec une session encore ouverte. Prévoir récupération de compte et contacts de secours.
- **PostgreSQL.** Restreindre les privilèges SQL et activer RLS sur les tables exposées. Les tables de demandes, clés de soumission, membres et alertes restent privées. Les lectures publiques exposent uniquement les modèles publiés, leurs finitions et les images rattachées. Protéger également vues et fonctions. Toute fonction privilégiée a des droits d’exécution restreints, un chemin de recherche maîtrisé et des paramètres validés.
- **Application.** Vérifier autorisation et entrées côté serveur. Requêtes paramétrées, texte libre affiché avec échappement, types et tailles bornés. Contrôle d’origine et protection CSRF pour les écritures par session cookie. Cookies de session sécurisés selon le mécanisme Auth retenu. HTTPS, protection d’intégration en iframe et politique de contenu compatible avec les outils réellement activés.
- **Images.** Séparer médias publiés, médias de brouillon et inspirations privées. Un upload d’inspiration utilise une destination aléatoire attribuée par le serveur, une autorisation courte et un seul rattachement. Proposition initiale : JPEG/PNG/WebP, 8 Mio et 25 mégapixels maximum. Vérifier le contenu par décodage, réencoder, retirer les métadonnées et limiter les traitements simultanés. Afficher une consigne de conversion pour les formats non pris en charge. Si la validation échoue, supprimer le temporaire et proposer un nouvel envoi. L’administrateur obtient une URL signée courte après contrôle des droits ; exclure cette URL des e-mails, analytics et journaux.
- **Abus.** Limiter côté serveur les soumissions, demandes de liens d’upload et volumes admis. Compteurs partagés entre instances, expiration courte, réponse 429 avec délai de reprise. Tenir compte des connexions mobiles partagées. Ajuster les seuils sur les mesures de préproduction. Idempotence indépendante des limitations.
- **Secrets et environnements.** Projets Supabase distincts pour test et production, secrets distincts chez Vercel. Clés privilégiées, jetons de messagerie et secrets de signature exclusivement côté serveur. Tester que le bundle public ne les contient pas. En préproduction utiliser données fictives, boîte de test et accès restreint ; noindex complète la protection.
- **Données personnelles.** Limiter la collecte au besoin métier, réserver téléphone, notes et images aux gestionnaires. Ne transmettre aux outils de mesure ni téléphone, ni URL privée, ni photo, ni texte libre. Journaliser identifiant technique, résultat et durée. Définir avec les responsables la conservation distincte des prospects, commandes, photos, logs et sauvegardes. Prévoir purge des objets et lignes liés, et traitement des demandes à contact@benzartdecor.com. Documenter destinataires, régions et formalités CNDP selon la configuration finale. Décision de conservation et démarche CNDP encore ouvertes.
- **Incident.** Désactiver l’accès concerné, révoquer sessions ou secrets exposés, conserver des traces minimales, déterminer données et personnes concernées, appliquer la procédure de notification appropriée, vérifier la correction avant réouverture.

## Recette d’acceptation

Avec données fictives, tester visiteur, compte ordinaire, deux admins et admin révoqué. Vérifier les refus directement sur les API et le stockage, indépendamment des boutons visibles. Vérifier qu’une référence connue ne donne pas accès à une demande, qu’un objet temporaire ne peut pas être rattaché à une autre session et qu’un lien signé expire. Tester fichier invalide, dépassement de taille, double soumission, modification concurrente et panne d’e-mail. Contrôler le contenu réel d’un événement GA4 et d’un log de production simulé. Conserver les résultats avec la version testée.

## Références de mise en œuvre

[Supabase — RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Supabase — stockage public et privé](https://supabase.com/docs/guides/storage/buckets/fundamentals) · [OWASP — validation des fichiers envoyés](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)


## Conservation proposée à Mohamed et Mehdi

Proposition métier à valider avant intégration et à reprendre dans l’information client. Pour un prospect sans commande, supprimer numéro, échanges de suivi, notes et images 90 jours après le dernier échange effectif avec le client (date de soumission si aucun échange). Une consultation interne ou un rappel automatique ne remet pas le compteur à zéro. Pour un upload temporaire jamais rattaché, purger sous 24 heures. Pour une commande avec acompte, désactiver la purge prospect, garder les éléments utiles à la fabrication, livraison et au SAV puis supprimer les données devenues inutiles. Identifier séparément les documents commerciaux à archiver et leur durée applicable avec le comptable.

Contrôler quotidiennement les échéances. Inclure base, objets privés et copies opérationnelles dans la messagerie ou WhatsApp sous le contrôle de Benzart. Lors d’une restauration, réappliquer les suppressions avant réouverture. Voir annexe 06 pour la rotation des sauvegardes. Ces durées de travail résultent du besoin commercial ; la CNDP demande une conservation limitée à la finalité. [CNDP — Conservation](https://www.cndp.ma/conditions/)
