# Candidat éditorial · préparation de la preview Netlify

Point de départ : [audit local](AUDIT-EDITORIAL-SECURITE-SEO-QA.md), branche `codex/guides-articles-lot-1`, base `6307c2faf81bf0d70f8a9ca08c68f81929a5f6d1`. Cette préparation ne déclenche aucun push, déploiement, transfert de données ou publication distante.

## Sélection du commit

Inclure les contenus FR/EN/AR, le rendu des quatre contenus, l'éditeur de liens des guides, les corrections de session/quotas/SEO/PDF, la migration SQL, les outils de recette génériques et les tests pertinents. Les fixtures **source** des tests sont du code ; leurs données et fichiers générés restent privés et ignorés. Le test éditorial résout le guide en base et ne dépend plus d'un manifeste privé généré.

Exclure `supabase/config.toml` modifié pour les ports/projet du poste ; conserver cette adaptation non indexée dans le worktree pour faire tourner la pile isolée. Ne pas inclure `.env.local`, `.local/`, `test-results/`, les captures, les dumps/sauvegardes, les accès de test, les polices licenciées ni `node_modules`. Le garde de cache optionnel de `next.config.ts` est un outil générique, désactivé par défaut et limité aux URL locales, sans port ni identifiant de pile codé en dur.

Le commit ne constitue aucun export de base : il ne crée pas à lui seul le nouveau guide hébergé. `scripts/import-quote-guide-local.mjs` reste strictement local et ne doit jamais être adapté ni exécuté contre une URL Supabase hébergée.

## Migration `202612120001_active_admin_session`

### Référence et copie isolée

Le schéma de `payfkahfedzyojexgbck` a été lu avec `supabase db query --remote=payfkahfedzyojexgbck --read-only`, sans écriture distante. Il comporte 19 migrations, jusqu'à `202612080002`. La nouvelle migration est donc la vingtième. La définition, le propriétaire, les droits de `is_admin`, les fonctions `auth.uid`/`auth.jwt`, les colonnes, contraintes et politiques dépendantes ont été enregistrés dans une preuve locale privée.

La copie de compatibilité est **ciblée sur les dépendances de la fonction**, pas un clone intégral du service Auth hébergé : `auth.sessions.id/user_id` sont UUID, `not_after` est timestamptz nullable ; `admin_members.user_id` est UUID et `active` booléen. Les trois fonctions proviennent du relevé cible ; `is_admin` appartient à `postgres` et reste `SECURITY DEFINER`, avec `search_path` vide. Les autres colonnes Auth et les sessions réelles ne sont pas importées. La copie utilise une base distincte dans le conteneur PostgreSQL de recette et uniquement des identités fictives.

Le contrôle vérifie AAL2 actif, refus AAL1, mauvaise session, membre révoqué, échéance `not_after`, session supprimée, droits SQL, application relançable, annulation transactionnelle et restauration de la définition antérieure puis réapplication. Le test Node de révocation complète ce contrôle par une **vraie connexion Auth/TOTP et une vraie déconnexion** sur la pile Supabase isolée : replay du JWT non expiré refusé par API, RPC, RLS et Storage ; refresh refusé.

Preuves hors commit : `.local/preview-candidate/target-schema.private.json`, `migration-copy-result.json`, `migration-copy-run-2.log` et `is_admin-before.private.sql`. Le résultat contient l'empreinte du relevé utilisé. Cette compatibilité doit être revérifiée si le schéma cible change avant application.

### Ordre d'application, après autorisation seulement

1. Identifier un **projet Supabase de preview distinct**, relever son project ref et vérifier qu'il diffère de `payfkahfedzyojexgbck`. Ne pas réutiliser le projet appelé `benzart-preprod`, qui sert le Live.
2. Sauvegarder les schémas, la définition et les ACL de `public.is_admin()` sur cette base de preview ; contrôler les cinq colonnes et les migrations déjà appliquées. Appliquer les 19 migrations historiques dans l'ordre si la base est neuve.
3. Appliquer `202612120001_active_admin_session.sql` par le mécanisme de migration Supabase, transactionnellement, avant de donner accès au dashboard de preview. La migration ne modifie ni table métier, ni guide, ni offre, ni fichier Storage.
4. Vérifier la définition effective, le propriétaire, le `search_path`, les grants `anon`/`authenticated` et l'absence de lecture directe de `auth.sessions` pour ces rôles. Ne pas exposer le schéma Auth via la Data API.
5. Ouvrir une session atelier normale avec TOTP. Vérifier les accès avant/après TOTP, puis se déconnecter. Rejouer le JWT encore non expiré dans un outil privé : `is_admin=false`, aucune ligne privée, Storage interdit, API atelier 401 et refresh rejeté. Les jetons ne figurent ni dans les captures ni dans les journaux livrés.

Selon [Supabase](https://supabase.com/docs/guides/auth/sessions), `session_id` identifie la ligne Auth et une déconnexion retire la session correspondante. La vérification locale ne remplace pas le contrôle du comportement Auth réellement provisionné pour la preview.

### Retour arrière

- Si l'application SQL échoue avant validation de la transaction : annuler la transaction, conserver la définition antérieure et ne pas ouvrir la preview. Ne pas valider une migration partielle.
- Si une régression apparaît après application : privilégier une correction en avant. Une simple remise en ligne de l'ancien build ne nécessite pas de retirer cette fonction, dont la signature reste inchangée.
- Si une restauration SQL devient indispensable : fermer l'accès atelier de preview, désactiver ses membres, conserver le relevé et restaurer **la définition et les ACL sauvegardées** dans une transaction contrôlée. Créer une migration compensatoire ; ne pas effacer l'historique des migrations.
- La définition antérieure réintroduit S01 : un JWT non expiré pourrait conserver ses droits après déconnexion. Garder les membres désactivés jusqu'à la correction, ou jusqu'à l'invalidation/expiration de tous les anciens jetons selon un plan validé. Ne pas traiter le retour arrière comme un retour à un état sûr équivalent.
- Aucun rollback ni changement de membre n'est exécuté sur l'hébergement pendant cette préparation. La répétition locale laisse la copie dans l'état **corrigé**.

## Configuration de la future preview

Utiliser un site Netlify de recette séparé ou un contexte de branche strictement isolé, sans promotion automatique vers le Live. Le futur push devra lui-même attendre la validation. L'adaptateur [OpenNext de Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/) sera relevé dans le journal du futur build ; sa génération de Functions/CDN ne peut pas être validée par `next start` local.

| Paramètre | Valeur ou règle de preview |
| --- | --- |
| `SITE_URL` | Origine HTTPS exacte et stable de la preview, identique au site visité ; ne pas utiliser l'origine Live |
| `SITE_LIVE` | `false` au build **et** dans les Functions |
| `SUPABASE_URL` | HTTPS du projet de preview distinct, contrôlé avant tout accès |
| Clés Supabase, `INTAKE_JWT`, `WORKER_JWT` | Uniquement celles du projet de preview ; scopes minimaux ; secrets côté serveur |
| `SELECTION_SECRET`, `CRON_SECRET` | Nouveaux secrets dédiés, jamais ceux du Live |
| `PURGE_PROSPECTS` | `false` ; aucun worker/cron de purge activé |
| E-mail | Aucun destinataire réel ni clé Resend Live ; pas de tâche de notification planifiée. Une boîte contrôlée exige une configuration séparée |
| `BENZART_COMPONENT_REVIEW`, `BENZART_AUDIT_NO_CACHE` | Désactivés/absents en hébergement |
| `BENZART_PREPROD_FIXTURES` | `false` ; utiliser des données de recette explicites et non les seeds réservés à la démonstration |
| Analytics | Désactivées pour la recette |
| Auth | URL de site et redirections limitées à la preview ; comptes fictifs ou atelier autorisés avec TOTP ; aucune copie des sessions/facteurs Auth du Live |

Les variables nécessaires doivent exister dans les scopes **Builds et Functions**, avec des valeurs cohérentes. Les variables déclarées uniquement dans `netlify.toml` ne suffisent pas aux Functions selon la [documentation Netlify](https://docs.netlify.com/build/functions/environment-variables/). Ne pas définir artificiellement `VERCEL_ENV=preview` sur Netlify pour contourner les gardes de fixtures.

### Polices : prérequis explicite

Le script actuel `scripts/prepare-netlify-fonts.mjs` autorise le téléchargement des polices licenciées uniquement pour le contexte Production et le projet Live. **Ne pas contourner ce garde en faisant pointer la preview vers le Live ou en simulant le contexte Production.** Les fichiers licenciés restent hors Git.

Pour une preview fidèle, prévoir après validation une fourniture privée des deux fichiers approuvés dans l'environnement de build isolé, avec vérification de leurs empreintes, puis une commande de build de preview `npm run build` sur ces fichiers déjà provisionnés. Ce réglage et ce provisionnement ne sont pas effectués ici. Sans eux, `NEXT_PUBLIC_LICENSED_FONTS=false` permet le build avec les polices de repli, mais la typographie et la mise en page doivent alors être signalées comme provisoires et ne peuvent pas valider la fidélité visuelle.

## Données et absence de publication

La future base de preview pourra recevoir, après autorisation, les schémas et les modèles commerciaux nécessaires avec leurs UUID et médias, sans demandes, devis, coordonnées ou données Auth réelles. Les quatorze brouillons et la préparation Rive transparente doivent rester privés ; les deux offres validées restent inchangées. Les buckets restent privés et l'accès aux images publiées passe par les proxies existants.

Le nouveau guide doit être créé/réutilisé **en brouillon** dans cette base isolée ; aucune publication du guide n'est autorisée par ce plan. Utiliser les aperçus atelier `/dashboard/guides/<id>/apercu/fr/`, `/en/`, `/ar/` après TOTP. Le guide doit rester 404 en anonyme, absent de l'index/sitemap et des CTA conditionnels. Ses canoniques/hreflang publics ont été vérifiés par publication **locale de recette** ; une nouvelle publication hébergée, même dans la preview, attend une autorisation explicite.

Les trois sections de pages sont visibles sur la preview du code uniquement. Le domaine Live, ses contenus et son indexation restent inchangés.

## Recette à effectuer sur le vrai runtime Netlify

| Contrôle | Attendu et preuve à conserver |
| --- | --- |
| Isolement | Project ref de preview dans la CSP/configuration active, différent du Live ; aucune clé Live dans le build ; requêtes serveur et Storage dirigées vers la même base isolée |
| Désindexation | `X-Robots-Tag: noindex, nofollow`, meta robots, `robots.txt` interdisant l'exploration ; aucune fuite du dashboard/brouillon dans le sitemap |
| Runtime des quotas | Confirmer la présence des variables runtime `SITE_ID`, `SITE_NAME`, `URL` et l'adresse fournie par la plateforme ; ne journaliser aucune IP brute ni secret |
| Identité et anti-usurpation | Même connexion réseau avec cookies différents : quota commun. Deux réseaux réellement distincts : quotas distincts. Un en-tête client inventé ne doit pas changer l'identité garantie par Netlify. Deux contextes navigateur seuls ne simulent pas deux IP |
| Quotas bornés | Prépositionner uniquement les compteurs de recette dans la base isolée, puis faire quelques requêtes : 200 avant la limite, 429 ensuite, `Retry-After` cohérent, `Cache-Control: private, no-store`. Tester également l'adresse absente/invalide par le mécanisme de recette approprié ; ne pas lancer de charge sur le Live |
| TOTP et révocation | Matrice anonyme/sans rôle/AAL1/AAL2, membre révoqué, déconnexion et replay direct RPC/RLS/Storage ; cookies Secure en HTTPS, logout et refresh refusé |
| Guide et langues | Trois éditeurs/aperçus privés FR/EN/AR, liens Livraison et Projet dans la même langue, cinq guides historiques préservés ; nouveau guide toujours privé |
| Pages et responsive | Livraison `#access`, Rive `#plateau-en-photos`, Ronde `#devant-le-canape` à 390/768/1440 ; images, RTL, clavier, navbar et cibles d'ancre visibles |
| Estimations et PDF | 17 000 MAD Rive ; 7 000 MAD Ronde au Maroc ; hors Maroc sur devis ; livraison 0 distincte de vide ; acompte 50 % ; vrai PDF arabe fictif imprimé et réimpression identique d'une version finalisée |
| Cache et médias | Retrait d'une fixture de recette : média privé refusé immédiatement et HTML/sitemap convergents ; vérifier spécifiquement le CDN Netlify, qui n'est pas présent dans les tests locaux |
| Retour arrière | Déploiement précédent de preview disponible, sauvegarde SQL ciblée conservée hors Git, accès atelier fermé si le mécanisme de session doit être restauré |

Ces contrôles hébergés restent **à exécuter après validation**, pas des succès déduits de la simulation locale. Aucun endpoint de diagnostic exposant les secrets ou les adresses n'est ajouté au produit.

## Exécutions du candidat

Les résultats de chaque exécution complète, la liste exacte des fichiers sélectionnés et les empreintes des journaux sont consignés dans [le relevé du candidat](VALIDATION-CANDIDAT-PREVIEW.md). Les journaux bruts, captures, sauvegardes et données générées restent sous `.local/preview-candidate/` ou dans les répertoires de recette ignorés.
