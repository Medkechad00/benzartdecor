# Benzart Atelier — release et recette du 19 décembre 2026

## Baseline vérifiée avant modification

- Checkout : `C:/Users/Mohamed/Desktop/Benzart-Decor-Dossier`, branche `codex/atelier-admin-release`.
- Backend : `a1722fcd9271466fc6852720fbadefca7ead9568` ; implémentation `a3220d12181e1cfc7816531cee7f8845c7c17687`.
- Refonte approuvée : `eb5293e5ef0fb5c8ce076030b77c27f3e8166b56`, comprenant `fe0a651` et la correction responsive `94f58be`. Descend directement du backend ; intégration par fast-forward, aucun conflit.
- Worktree Claude source : `.claude/worktrees/beautiful-bassi-828471`, branche `claude/project-thread-3xvana`, fichiers suivis propres. Les autres worktrees et fichiers non suivis initiaux sont conservés.
- `npm run build` réussi ; build natif servi sur `http://127.0.0.1:3120/dashboard/`. Lecture réelle Supabase locale, HTTP 200, titre Bureau, aucune erreur JavaScript. Police de baseline : `AtelierArabic, system-ui, -apple-system, Segoe UI, sans-serif`.
- Captures avant changements : `.local/atelier-release/baseline/bureau-1440.png` et `connexion-1440.png`, inspectées. Composition conservée pour la suite.

## Cibles constatées

- Vercel : projet `benzartdecor`, `prj_KF0breOHEJsxqLAeC9i5D0MCgr6C`, équipe `team_NIHfp8BqJOIVS1oSRfsAGv97`.
- Release initiale : `dpl_GmbCof7KN4S1XqxKjY1aEfkwPYGt`, commit `89a6836320797aa51b55ab7fc561b6e8de215d43` ; domaines `benzartdecor.com` et `www.benzartdecor.com`.
- Supabase actuellement utilisé en production : `payfkahfedzyojexgbck` (nom historique `benzart-preprod`). Les variables Preview héritent aussi de cette cible : une surcharge isolée est indispensable avant le déploiement de recette.
- Projet de recette existant distinct : `umnzfuvpyabrudypknxb` (nom historique `benzart-cloudflare-recette`). Aucune réinitialisation de ses données n’est autorisée par cette release.
- Le responsable de gestion d’équipe et le compte de vérification production sont ceux désignés explicitement par Mohamed dans cette conversation. Leur UUID doit être résolu et vérifié côté Auth ; aucun e-mail personnel ou secret n’est figé dans une migration.

## État du 19 décembre 2026

**Production promue à 21:24 UTC ; recette d’e-mails et connexion MFA réelle du responsable encore à terminer.** Le code publié et les migrations sont vérifiés ; la réception du reset et de l’invitation n’est pas encore déclarée validée en production.

- Révision applicative et SQL de recette : `a264a3be34758cba00d0f9915be15f76d4feb56a`, branche distante `codex/atelier-admin-release`.
- Preview protégé stable : https://benzartdecor-atelier-preview.vercel.app/dashboard/.
- Déploiement exact : `dpl_A3HyZMBADMKXiVmCVC3dvxeVkf4t`, https://benzartdecor-hicujw8zq-medelkechchad-gmailcoms-projects.vercel.app ; état Vercel `READY`, SHA vérifié.
- Aperçu local : http://127.0.0.1:3000/dashboard/, Supabase local sur `55421` ; boîte de test Mailpit sur `55424`.
- Production : https://benzartdecor.com, `dpl_2T1oMMXEQrd3iDTywLnv6PhAVGkW`, SHA `a264a3be34758cba00d0f9915be15f76d4feb56a`. URL propre protégée : https://benzartdecor-7kbqfjo3q-medelkechchad-gmailcoms-projects.vercel.app. L’ancien déploiement est conservé comme référence de rollback.
- Les liens temporaires de protection Vercel, cookies, accès de recette, sauvegardes et secrets restent dans `.local/` ignoré. Aucun secret n’est requis dans la conversation. L’alias de Preview conserve la protection Vercel ; aucune règle de confiance OIDC n’a été élargie.

Les commits d’implémentation sont `a72d90d` (authentification, équipe, polices et contrats), `f4f3c07` (masquage des captures TOTP), `21cf355` (Node 26 et dates Casablanca) et `a264a3b` (plans RLS et restauration des droits). Les commits documentaires suivants ne changent pas le code déployé.

Le candidat de production a été construit séparément avec les variables de production et `--skip-domain`, puis contrôlé avant promotion. Le Preview isolé n’a pas été promu. Inspection des sources envoyées : 354 fichiers réguliers, aucun `.local`, secret d’environnement ou changement non commité inclus ; les deux documents modifiés étaient exclus de l’upload. La branche de livraison reste `codex/atelier-admin-release`, sans déplacement de `main` ; un prochain déploiement doit reprendre cette révision jusqu’à son intégration dans la branche de production.

## Comportement livré

Le formulaire « Mot de passe oublié » donne la même réponse pour les adresses actives, inconnues et les échecs fournisseur. Quotas réseau et adresse, callback unique autorisé, échange Supabase à usage unique, cookie HttpOnly signé de dix minutes, nettoyage immédiat du fragment, conservation du TOTP et révocation des sessions sont testés. Le retour se fait à la connexion, avec nouveau mot de passe puis MFA.

Réglages → Équipe exige une capacité explicite `can_manage_staff`, une adhésion active et AAL2. L’action et les RPC contrôlent ces droits ; les RLS protègent les lectures. Une invitation crée une adhésion inactive, sans capacité de gestion. Le destinataire choisit son mot de passe puis s’enrôle en TOTP avant activation. Réservation SQL, bail, conflit de clé, renouvellement, doublon et échec d’envoi ont des états distincts. L’audit ne contient aucun jeton. Aucune invitation réelle n’a été envoyée.

Le compte de production désigné a été résolu dans Auth : adhésion active et facteur TOTP vérifié. Le script ciblé `.local/atelier-release/enable-manager.sql` a été exécuté après les migrations, avec vérifications UUID/e-mail/adhésion/TOTP. Il initialise son nouveau nom d’affichage à Mohamed et lui accorde la seule capacité de gestion, avec deux événements d’audit opérateur. Aucun autre compte n’a reçu cette capacité. La comparaison avant/après conserve l’adhésion active et son facteur ; aucune modification du mot de passe du responsable n’a été effectuée.

La composition Claude est conservée. Le dashboard et les pages d’auth utilisent les vrais fichiers Champagne & Limousines et le fallback IBM Plex Sans Arabic déjà enregistré. Les styles publics et d’impression restent dans leur périmètre. Les contrôles 320/390 px couvrent les noms arabes, montants MAD, petits libellés et débordements.

Node 26 est maintenant imposé localement et dans `engines`. Les anciennes données de fuseau de Node 24 affichaient encore UTC+1 en décembre 2026, contrairement au fuseau courant et à PostgreSQL ; cela proposait une date de reçu future après 23 h UTC. Le contrôle de runtime et les tests couvrent l’ancien décalage, Ramadan et décembre 2026. Les validations SQL de date n’ont pas été assouplies.

La migration `202612190002` évite le recalcul par ligne de `is_admin()` dans six anciennes politiques de lecture, en conservant exactement les critères d’accès. Avec 195 modèles et plus de 1 000 sessions synthétiques, la lecture mesurée passe de 4 090 ms à 221 ms. Le catalogue a été rejoué deux fois avec le service worker actif : deux réussites.

## Données et migrations

| Cible | État observé |
| --- | --- |
| Supabase local | 32 migrations appliquées, dernière `202612190002` ; types régénérés, aucune différence structurelle supplémentaire pour la migration de politiques. |
| Recette `umnzfuvpyabrudypknxb` | 9 migrations appliquées sans reset : `202612180001` à `202612180007`, `202612190001`, `202612190002` ; 32 au total. Catalogue, comptes et dossiers antérieurs conservés. |
| Production `payfkahfedzyojexgbck` | **13 migrations appliquées avec succès**, de `202612120001` à `202612190002` ; 32 au total. Comparaison avant/après : 1 dossier, 17 modèles, archives et membre existants inchangés ; mêmes empreintes des données antérieures. Aucune acceptation, commande, confirmation ou paiement inféré : les quatre tables sont vides après migration. |

Les identités techniques `benzart_intake` et `benzart_worker` de recette ont été retrouvées dans l’ancienne configuration Cloudflare privée ignorée. Présence, rôle et acceptation par `umnzfuvpyabrudypknxb` vérifiés ; lecture des dossiers privés refusée. Expiration constatée : `2027-01-13T00:06:40Z`. Elles ne viennent ni du bootstrap local ni de la production. La fermeture de la création publique ne supprime pas les besoins de quotas de l’intake ni les tâches internes du worker.

Les variables Vercel du Preview sont surchargées pour cette branche : Supabase isolé, clés propres à la recette, redirections exactes, analytics désactivées, fixtures permises uniquement en environnement de recette désindexé, fournisseur d’alertes vide. L’auto-déploiement Git de cette branche est désactivé dans `vercel.json` ; les déploiements manuels utilisent le SHA explicite.

## Vérifications et preuves

Les logs et captures se trouvent dans `.local/atelier-release/`, les captures métier dans `.local/atelier-v1/`.

| Contrôle | Résultat observé |
| --- | --- |
| Build final `a264a3b` | Réussi, 58 pages générées ; compilation et vérification TypeScript réussies. Des pages statiques ont nécessité les reprises automatiques après 60 s sur la machine locale ; build Vercel également `READY`. |
| Typecheck autonome | Réussi. |
| Suite Node complète | **55 tests : 54 réussis, 0 échec, 1 skip**, 179,275 s. Un essai précédent a donné 53 réussites, 1 fermeture de socket HTTP locale, 1 skip ; la matrice concernée a passé ses 2 tests ciblés, puis toute la suite a été rejouée avec succès. Le skip est le scénario historique opt-in d’estimation partagée. |
| Suite Chromium complète | **91 tests : 83 réussis, 0 échec, 8 skips**, 14,4 min. Les skips sont les scénarios GA4/Vercel désactivés dans le build de recette. L’essai antérieur donnait 82 réussites, 1 timeout SQL catalogue, 8 skips ; correction RLS, 2 rejeux catalogue réussis, puis suite complète verte. Log `browser-chromium-final.log`. |
| WebKit ciblé | **6 réussis, 0 échec, 0 skip**, 53 s : invitation/récupération, polices 320/390 px, PWA, WhatsApp FR/EN/AR. La suite WebKit complète n’a pas été validée. Un probe exploratoire d’accueil avait échoué sur le focus du lien d’évitement après Tab (1 échec, 1 non exécuté) ; le probe courant commence sur un `SUMMARY`. Cette différence de navigation clavier reste documentée, sans changement du site public. |
| Capacité | **7 profils courts réussis**, 349 requêtes mesurées, 28 dossiers pour 28 clés et 7 réessais ; zéro doublon, 429 ou 5xx. p95 : premier HTML 1 643 ms, HTML chaud 24–28 ms à 5/20/50 req/s, estimation 54 ms, créations 181/392 ms. Le profil `--complet` n’a pas été exécuté. |
| Restauration isolée | Réussie en 69,503 s, 33 tables, 87 objets et empreintes vérifiés ; 5 tables financières et 3 tables d’équipe comparées. Aucune session ancienne restaurée ; AAL1 refusé, reconnexion TOTP et capacité restaurées. |
| Preview final : Samira | Réussi sur `a264a3b`, lectures et écritures réelles sur la recette isolée. |
| Preview final : PWA et auth | 2 tests réussis au rejeu. L’essai initial avait deux délais de connexion Vercel (TCP et accès au Preview protégé), conservés dans `preview-browser-final.log` ; réussites dans `preview-browser-recheck.log`. |
| Domaine de production | Alias vérifié vers le bon déploiement ; accueils et fiche de référence FR/EN/AR en 200, 6 recalculs réels en 200, WhatsApp intercepté, aucun appel de création et aucune réponse publique en échec. Routes privées en 307 vers connexion avec `no-store`. Ancien endpoint public en **410**. |
| SQL production | 32 migrations ; date Casablanca vérifiée ; RLS des 7 tables métier/équipe contrôlées ; aucune écriture directe authenticated, aucune auto-attribution de capacité, fonctions sensibles refusées aux rôles publics. Seul le responsable désigné peut gérer l’équipe. |
| Appareils physiques | Installation, relance et comportement PWA sur iPhone et Android **non testés**. WebKit/viewport mobile ne les remplacent pas. |

Matrice d’acceptation métier et sécurité :

| Parcours | Preuve observée |
| --- | --- |
| Samira, création → devis V1 → envoi → relance faite | UI réelle locale et Preview ; ouverture WhatsApp interceptée, sans écriture ; envoi déclaré séparément. |
| Accord V1 et deux confirmations concurrentes de 5 400 MAD sur 18 000 MAD | Une commande et un reçu ; résultat identique pour les confirmations équivalentes ; solde de 12 600 MAD conservé jusqu’à livraison. |
| V2 et règlement | V1 et accord de commande inchangés après V2 ; solde nul après reçu final de 12 600 MAD. |
| Versements partiels, doublons, contradictions et panne au milieu d’une écriture | Suite Node : pas de fabrication sur paiement partiel, rollback transactionnel complet, répétition équivalente stable, conflits et dépassements refusés. |
| Archives historiques | Ancien statut d’acompte conservé comme historique ; aucun accord, reçu ou ordre reconstruit. |
| Récupération et invitation locales | E-mails réellement capturés par Mailpit sur destinataires synthétiques ; expiration, réutilisation, panne SMTP, reprise, mot de passe précédent et sessions révoquées contrôlés. |
| Auth Preview | Connexion existante, choix du mot de passe, enrôlement TOTP et récupération réussis avec liens synthétiques générés côté Auth ; ancien mot de passe/session refusés et facteur conservé. **La livraison d’e-mail du fournisseur hébergé n’est pas validée.** |
| Droits et stockage | Visiteur, compte ordinaire, AAL1, invité en attente et compte révoqué refusés ; membre AAL2 sans capacité refusé pour l’équipe. Accès PDF privé et médiation Storage contrôlés ; secrets absents du bundle client. |
| PWA | Scope `/dashboard/`, aucune donnée persistée en CacheStorage/IndexedDB/localStorage ; hors ligne générique sans dossier ; déconnexion propagée et relance protégée. |

Les premiers essais du driver public de production ont attendu un CTA volontairement masqué pendant la saisie mobile, puis un libellé « MAD » alors que l’offre arabe utilise « درهم مغربي ». Le driver a été corrigé pour fermer la saisie et respecter le libellé localisé ; aucun changement applicatif n’a été nécessaire. Le dernier smoke trilingue est réussi (`production-public-browser.json`). `test:mobile`, mesure de performance de la fiche publique inchangée, n’a pas été relancé.

## Recette Auth de production restante

Le premier contrôle API Supabase en lecture seule constatait `auth.email.smtp.enabled=false` sur la production. Mohamed a ensuite configuré Resend dans le Dashboard et confirmé les réglages. La relecture API du 19 décembre à 21:05 UTC confirme maintenant `enabled=true`, `smtp.resend.com`, port `465`, expéditeur `noreply@benzartdecor.com`, nom Benzart Atelier. Preuve : `smtp-after-configuration.json`. L’écran SMTP n’a pas pu être lu par l’automatisation native ; les constats proviennent de comparaisons de configuration API. Aucun secret n’a été affiché. La clé Resend protégée dans Vercel n’a pas été extraite.

Mohamed a confirmé séparément un alias Gmail réel pour l’invitation de recette. Son absence dans Auth a été vérifiée avant migration : il est distinct du compte admin existant. L’accès du compte d’essai sera révoqué après invitation, activation TOTP et récupération, avec conservation de l’audit. La boîte Gmail connectée correspond au compte désigné ; la réception pourra être vérifiée sans afficher ni réutiliser un secret du compte admin existant. Aucun e-mail réel n’a encore été envoyé par ces tests à cette étape.

Le Preview Free avec fournisseur Auth par défaut refuse aussi la mise à jour des templates (`400 entitlement_required`) : Supabase exige un SMTP personnalisé ou une offre compatible. Les URL exactes du callback de recette sont configurées, mais **les templates hébergés avec fragment `token_hash` restent à appliquer** après provisionnement du fournisseur. Le parcours applicatif est vérifié par liens synthétiques ; cela ne remplace pas une livraison de mail. Les templates versionnés fonctionnent réellement dans Mailpit local.

Les variables Vercel de production et les templates Supabase ont été appliqués et relus avant promotion : origine canonique `https://benzartdecor.com`, callback unique `https://benzartdecor.com/dashboard/activation/`, aucune wildcard. Les modèles français sont appliqués avec succès sur le SMTP personnalisé ; inscription publique toujours désactivée, TOTP toujours activé. Preuve `production-auth-config-verification.json`.

La connexion interactive du responsable demande son mot de passe et son TOTP existants. Aucun de ces secrets n’est disponible pour l’automatisation. Cette connexion réelle reste nécessaire pour envoyer l’invitation par l’action protégée ; elle ne sera pas remplacée par une session AAL2 fabriquée ou une réinitialisation du facteur. Ensuite : vérifier réception du mail d’invitation, activation/mot de passe/TOTP du seul compte d’essai, refus de gestion d’équipe pour ce membre, récupération avec facteur conservé, refus de l’ancien mot de passe et des anciennes sessions, puis révocation de l’accès du compte d’essai et audit conservé. La recette de release demeure ouverte jusqu’à ces observations.

Le smoke de l’ancienne release avait constaté 400 sur une requête vide vers l’ancien récepteur et 404 sur Commandes/Équipe. **Après promotion**, ces routes privées redirigent vers la connexion, le récepteur retourne 410, et le navigateur vérifie les trois langues, l’estimation et les liens WhatsApp sans envoi externe. Aucun dossier de test financier n’a été créé en production.

## Sauvegarde, ordre de release et rollback

Sauvegardes préalables des deux projets : schéma et données `public`, `benzart`, `auth`, `storage`, conservés dans `.local/atelier-release/backup-<ref>-*.sql`. La sauvegarde Storage de production contient 5 buckets, 25 objets, 5 788 538 octets ; index SHA-256 `86024eed97af56842b5b11907dbace5b7a5d76773e5b988c32c6e259ffbb9de1`. Ces archives privées ne sont pas commitées. La restauration testée utilise seulement les données synthétiques locales dans une autre pile, ports `57421/57422`, jamais les données de production sur le poste.

Sauvegardes fraîches avant migration : `.local/atelier-release/production-backup-release-a264-verified/`, schéma 300 571 octets et données 162 873 octets, empreintes et marqueurs de fin contrôlés. Le dump de données inclut 54 tables, dont Auth users/identities/facteurs MFA, adhésions, dossiers, archives et Storage. Une seconde copie fraîche des 25 objets dans `storage-backup-payfkahfedzyojexgbck-release-a264/` retrouve la même empreinte d’index. Deux tentatives de wrapper ont été corrigées avant validation (commentaires de schéma retirés par défaut, puis options CLI `--keep-comments`/`--data-only` incompatibles) ; elles n’ont fait aucune écriture sur la base source. La pile de restauration synthétique a été arrêtée, volumes conservés ; Supabase source et l’aperçu local restent actifs.

Ordre exécuté : configuration SMTP relue et templates appliqués ; candidat construit avec les variables de production et `--skip-domain` ; sauvegardes fraîches ; 13 migrations ; comparaison des empreintes antérieures ; capacité ciblée et audit ; promotion explicite ; vérification de l’alias, du SQL, des gardes et du public trilingue. **Ne pas promouvoir directement le Preview isolé : ses variables pointent vers la recette.** Les prochaines vérifications de connexion/TOTP utilisent uniquement les comptes désignés.

Référence de retour applicatif : `dpl_GmbCof7KN4S1XqxKjY1aEfkwPYGt` / `89a6836320797aa51b55ab7fc561b6e8de215d43`. **Ce retour n’annule pas les migrations.** Les anciennes RPC de devis/statut sont volontairement fermées par V1 ; un retour à cet ancien code rétablit le public mais ne garantit pas les anciennes écritures admin après migration. Garder alors les écritures privées suspendues et corriger en avant ou préparer un fallback V1 compatible. Aucun down SQL ni restauration destructive sur la base active n’est prévu ; si une restauration devient nécessaire, restaurer l’archive dans un projet séparé, vérifier schéma/objets/droits, puis basculer explicitement. Ce point doit être revalidé avant une promotion effective.
