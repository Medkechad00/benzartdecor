# Benzart Atelier Admin V1 — contrat réel pour la refonte

Ce document décrit l’application Next.js connectée à Supabase local, sur `codex/atelier-admin-backend`, issue du checkpoint tranche 2 `adc3062`. Les prix et contacts de recette sont synthétiques. La refonte peut remplacer la présentation ; elle doit conserver les actions et les garanties ci-dessous. Les résultats de recette et limites matérielles sont consignés dans `REVUE-ATELIER-ADMIN-V1.md`.

La branche d’intégration `codex/atelier-admin-release` reprend la refonte approuvée `eb5293e` et ajoute les contrats d’authentification décrits ci-dessous. Voir `ATELIER-ADMIN-RELEASE.md` pour l’état réel du déploiement, distinct de la validation locale.

## Routes et navigation

| Route privée | Lecture et actions réelles |
| --- | --- |
| `/dashboard/` | Bureau : nouvelles demandes WhatsApp, relances ouvertes dues/en retard, livraisons planifiées jusqu’à J+7 inclus, soldes positifs, recherche et responsable. Les files sont bornées et indiquent les résultats supplémentaires. |
| `/dashboard/demandes/` | Recherche nom/téléphone/référence, filtres et pagination existants ; accès aux dossiers anciens et nouveaux. |
| `/dashboard/demandes/nouvelle/` | Recherche du téléphone normalisé, anciens projets, confirmation explicite d’un projet distinct, création staff. |
| `/dashboard/demandes/[reference]/` | Projet, édition, notes privées, responsable, devis et envois versionnés, relances, accord, paiements, lien commande, historique et origines. |
| `/dashboard/demandes/[reference]/devis/` | Brouillon avec révision, acompte fixe ou pourcentage, finalisation serveur. |
| `/dashboard/demandes/[reference]/devis/?version=N` | Archive immuable imprimable/PDF FR/EN/AR ; aucun envoi automatique. Il s’agit d’un snapshot réimprimable, pas d’un PDF stocké. |
| `/dashboard/commandes/` | Commandes réelles, filtre de production/responsable/recherche dossier, pagination de 50. |
| `/dashboard/commandes/[reference]/` | Accord figé, total, reçus, solde, production, dates et responsable indépendants, historique, paiement final. |
| `/dashboard/connexion/`, `/dashboard/activation/` | Connexion/TOTP/activation existants. |
| `/dashboard/catalogue/`, `/dashboard/guides/`, `/dashboard/temoignages/`, `/dashboard/reglages/` | Workflows existants conservés dans Plus. Conditions commerciales : `/dashboard/reglages/commande/`. |

Le public garde ses routes FR/EN/AR, estimateurs et liens WhatsApp. `POST /api/demande/` répond 410. Ouvrir WhatsApp ne crée aucun dossier, reçu, commande, envoi ou achèvement de relance.

## Types et lectures

Les types de base sont générés dans `lib/database.types.ts`. `lib/database.ts` précise les JSON historiques et les arguments SQL nullables. Ne pas remplacer ces contrats par des fixtures en production.

- `CaseDetails` et schéma `caseDetails` : `lib/atelier.ts`. Nom, titre, brief, dimensions explicites, finition, piètement, pays, ville, langue, notes internes et affectation.
- `AtelierActivity` : `lib/atelier-workflow.ts` (`atelierActivity`) : versions `{number, finalized_at, total, deposit}`, brouillon, déclarations d’envoi, relances, date Casablanca. Les montants d’anciennes archives peuvent être inconnus.
- `CaseFinance` : `lib/atelier-orders.ts` (`caseFinance`) : `acceptance | null`, `order | null`, `receipts[]`, `events[]`, `paid`, `balance | null`, `today`. Montants en centimes MAD entiers.
- `orderRows(client, filters)` : commandes avec accord, dossier et solde dérivé des reçus ; pagination et indicateur `more`.
- `bureauOrders(client, filters)` : deux résultats indépendants `{data,error}` pour livraisons et soldes. Utilise la vue `atelier_order_balances`, `security_invoker`, soumise aux RLS de toutes ses tables.
- `deskInquiries` et `dueFollowUps` : lectures privées existantes. Toutes passent par le client de la session staff, sans clé service côté UI.

Les dates métier sont des `YYYY-MM-DD` comparés en `Africa/Casablanca`. `created_at`/auteurs sont déterminés par le serveur. Une échéance de solde NULL est « À préciser », jamais « En retard ». Une livraison est planifiée explicitement ; aucune déduction depuis un texte libre de devis.

Les vues `atelier_order_balances` et `atelier_acceptance_balances` calculent les sommes dans PostgreSQL sans dépendre du plafond de 1 000 lignes de l’API. Les reçus sont paginés par 50 (`?paiements=N`), avec `receiptPage` et `receiptCount` dans `CaseFinance`. Le total payé et le solde portent toujours sur tous les reçus, y compris ceux des autres pages.

## Écritures HTTP

Toutes les actions ci-dessous utilisent `POST /api/admin/atelier/<action>/`, JSON, origine même site, cookie HttpOnly `bd-access`. Une réussite est `{result: ...}`. Conserver la même clé UUID après une interruption réseau, jusqu’à modification du contenu. Aucun succès optimiste sur une écriture financière.

| Action | Entrée | Résultat |
| --- | --- | --- |
| `dossier` | `key, inquiry, expected, details: CaseDetails` | `{revision}` |
| `envoi` | `key, inquiry, version, sentOn` | UUID de déclaration |
| `relance` | `key, inquiry, dueOn, assignedTo, note` | UUID de tâche |
| `relance/faite` | `id, expected` | nouvelle révision |
| `acceptation` | `key, inquiry, version, acceptedOn, expected, confirmed: true` | `{acceptanceId}` |
| `paiement` | `key, inquiry, receipt` | `{paymentId}` |
| `acompte` | `key, inquiry, expected, receipt: ReceiptInput \| null` | `{orderId, reference}` |
| `commande` | `key, order, expected, state, assigned: UUID \| null, dates` | `{revision}` |

`ReceiptInput = {amount: string, receivedOn: ISODate, method: 'virement'|'especes'|'autre', reference?: string}`. `amount` est un montant MAD décimal, deux décimales maximum, point ou virgule. `madInput` dans `lib/atelier-finance.ts` calcule les centimes avec des entiers. La RPC reçoit `{amountCents, receivedOn, method, reference}` ; elle valide elle-même les entiers et relit le total accepté. Le navigateur ne fournit ni total faisant foi, ni auteur.

`dates = {productionDueOn, deliveryOn, deliveredOn, balanceDueOn}` : dates ISO ou chaîne vide pour inconnue. `state` : `a_lancer → en_fabrication → prete → livraison_planifiee → livree`. Même état permis pour corriger dates/affectation, sans retour arrière ni saut. Livraison planifiée exige `deliveryOn`. Livrée exige `deliveredOn` passé/présent, après création de commande ; les dates de livraison d’une commande déjà livrée sont conservées. Aucun changement de production n’insère de paiement.

Création manuelle conservée : `POST /api/admin/dossier/` avec `{key, phone, details, distinctProject}` → `{reference}`. Recherche : `POST /api/admin/recherche/` avec `{phone, offset?}` → téléphone normalisé, contact, projets et `more`. Devis : Server Action existante dans `app/dashboard/(prive)/demandes/[reference]/devis/actions.ts`, autorisation serveur, `save_atelier_quote` avec contrôle de révision ; ne pas réintroduire l’ancienne RPC de devis fermée.

Les réglages globaux d’acompte servent à initialiser un nouveau devis. Un brouillon existant conserve son taux ou montant convenu après modification des réglages ; une nouvelle valeur exige une édition explicite par le staff avant finalisation.

Erreurs : 400 entrée/date/montant/transitions invalides ou acompte insuffisant ; 401 session absente/expirée ; 403 rôle/MFA refusé ; 404 dossier/accord/version absent ; 409 révision ou clé contradictoire, acceptation divergente, confirmation divergente ou paiement doublonné ; 503 incident serveur. Conserver les champs après échec, proposer rechargement en cas de conflit et reconnexion en cas de session perdue.

## Invariants transactionnels et stockage

- `quote_acceptances` : une par dossier, FK vers une version finalisée, date d’accord, total/acompte, copie complète de cette version et du projet à l’accord. Un accord est une déclaration staff, pas une signature électronique. Une répétition équivalente conserve l’accord ; une autre version ou date est refusée.
- Pour présenter la configuration commerciale acceptée, lire `frozen_quote.agreed_config`, `frozen_quote.detail` et `frozen_quote.schedule`. `project_snapshot` conserve le contact, la référence et le contexte interne du dossier lors de l’accord ; il ne remplace pas la configuration de la version acceptée, même si le dossier a été modifié entre finalisation et acceptation.
- `payments` : reçus confirmés immuables, positifs, date reçue, méthode, référence facultative, auteur figé. Rejet des dépassements, du doublon même montant/date/moyen/référence normalisée, et de la même référence non vide avec le même moyen dans cet accord. Deux versements réellement distincts identiques le même jour doivent avoir des références distinctes.
- `orders` : une par dossier et par accord. Le total se lit dans son accord immuable. `revision` protège le suivi de production. Les dates cibles et de solde restent facultatives et distinctes.
- `deposit_confirmations` : une par accord, liée à une commande et au reçu ajouté éventuel. `confirm_atelier_deposit` verrouille le dossier, ajoute éventuellement un reçu, vérifie la couverture, crée commande/confirmation/événement dans la même transaction. Une erreur annule tout. `record_atelier_payment` seul ne crée jamais de commande.
- `benzart.atelier_commands` : registre privé des UUID et payloads, résultat confirmé, verrouillage concurrent. Réessai même UUID/autre contenu refusé. Une confirmation d’acompte équivalente par un autre employé/UUID/révision obsolète retourne la même commande ; son payload reçu doit rester identique, ou NULL si la confirmation initiale utilisait les versements déjà enregistrés.
- `atelier_events` : modifications du projet, acceptation, reçu, confirmation et production avec auteur/date. Les événements de devis/envoi/relance et les événements historiques restent dans leurs tables existantes.
- `inquiries.snapshot`, références, origine, dates historiques et archives ne sont pas réécrits par l’édition. Une nouvelle édition de projet ne modifie ni une version finalisée ni l’accord d’une commande.
- Les FK financières sont restrictives. La purge prospect exclut accords, archives, relances et événements atelier. Aucun reçu ni ordre n’est reconstruit depuis `status='acompte'` ou `deposit_received_at`. L’ancienne RPC de statut ne permet plus de confirmer un acompte, y compris sur un ancien dossier.

## Permissions et états UI

Même permission atelier pour les membres actifs : session Auth valide, MFA AAL2, `is_admin()` existant. Vérification HTTP + dans chaque RPC + RLS pour chaque lecture. Affecter un responsable n’accorde aucun droit. Les tables financières sont seulement lisibles par le staff autorisé ; authenticated n’a aucune écriture directe. Helpers du schéma `benzart` interdits aux rôles API. PDFs et médias privés exigent une session valide.

La migration `202612190002_admin_read_plans.sql` évalue ce contrôle stable une fois par requête pour les anciennes politiques de lecture du catalogue, dossiers, événements, inspirations, alertes et témoignages. Elle conserve les mêmes conditions publiques et privées, sans mise en cache interrequêtes : une révocation reste effective dès la lecture suivante.

États à conserver : aucun dossier/contact ; plusieurs projets et confirmation du projet distinct ; brouillon enregistré ; version finalisée sans envoi ; envoi consigné par version ; relance future/due/en retard/faite ; aucun accord ; accord sans paiement ; versement partiel sans commande ; acompte couvert à confirmer ; commande créée ; solde positif sans échéance/à venir/dû/en retard ; livrée avec solde ; soldée ; ancien acompte sans justificatifs ; chargement en cours ; refus d’accès ; champ invalide ; conflit avec saisie conservée ; indisponibilité avec réessai ; dossier absent.

## PWA privée

Manifest `/dashboard/manifest.webmanifest`, nom Benzart Atelier, scope/start URL `/dashboard/`. Service worker `/dashboard/sw.js`, limité à ce scope. Réseau obligatoire : aucun CacheStorage/IndexedDB/localStorage de dossier, token, PDF ou réponse API. Le worker ne crée aucun cache, même pour les assets. Hors ligne : écran générique sans données. L’application masque les vues privées lors du passage hors ligne/pagehide, recharge au retour BFCache et propage la déconnexion aux onglets par BroadcastChannel. Logout invalide la session côté Auth et supprime les cookies. Le public ne dépend pas de ce worker.

Les vérifications Chrome et viewports mobiles ne constituent pas une validation d’installation iPhone/Android physiques. L’installation, la relance depuis l’écran d’accueil et les safe areas matérielles restent à essayer sur chaque appareil avant cette affirmation.

## Récupération et équipe

Routes publiques d’authentification, sans données privées : `/dashboard/connexion/`, `/dashboard/mot-de-passe-oublie/`, `/dashboard/activation/`. Route de gestion : `/dashboard/reglages/equipe/`, accessible uniquement au responsable AAL2 actif doté de `admin_members.can_manage_staff`. Le lien Équipe n’apparaît que pour lui ; accès direct sans capacité : 404. L’API répond 403 et les RLS ne retournent aucune invitation ni événement à un autre membre.

Toutes les actions sont des POST même origine, JSON, `private, no-store`, sans cache PWA. Les types SQL sont générés dans `lib/database.types.ts` ; l’orchestration serveur réside dans `lib/staff-auth.ts`.

| Action `/api/…/` | Entrée | Résultat / autorisation |
| --- | --- | --- |
| `recuperation` | `{email: string}` strict, aucun redirect utilisateur | `{ok:true,message}` identique pour adresse active ou inconnue et erreur fournisseur. Quota réseau 6/10 minutes ; quota HMAC de l’adresse 3/15 minutes, sans révéler son dépassement. |
| `activation/lien` | `{token: string,type:'invite'\|'recovery'}` | Échange Supabase `verifyOtp`, vérification de l’éligibilité serveur, cookie HttpOnly signé `bd-setup` valable 10 minutes ; `{ok:true,mfaRequired:boolean}`. Aucun cookie d’accès privé. |
| `activation/session` | `{}` | État minimal du cookie d’activation pour rechargement ; aucune donnée atelier. |
| `activation` | `{password:string,code?:string}` strict | Mot de passe de 12 à 200 caractères ; code TOTP obligatoire si facteur vérifié. Révocation de toutes les sessions SQL/Auth, suppression des cookies et retour à la connexion. |
| `admin/equipe/inviter` | `{key:UUID,email:string,name:string,resend?:boolean,confirmed:true}` strict | `{id:UUID,state:string}`. Double contrôle AAL2/capacité : action et RPC. Auth admin SDK exclusivement serveur. |

Les modèles d’e-mail sont versionnés dans `supabase/templates/`. Le hash à usage unique arrive dans le fragment `#token_hash=…&type=…`. `AccountSetup` supprime le fragment avant l’échange ; aucun jeton n’est enregistré en localStorage, sessionStorage ou IndexedDB. Un lien expiré/consommé propose une nouvelle demande. Le cookie de configuration est signé, HttpOnly, SameSite Strict, Secure en HTTPS, et son expiration est contrôlée côté serveur.

`AUTH_REDIRECT_ORIGIN` et `AUTH_ALLOWED_ORIGINS` (origines exactes séparées par virgule) sont obligatoires sur Vercel. Le callback unique est `/dashboard/activation/` ; ni chemin ni origine ne viennent d’un formulaire. En local seulement, l’origine loopback `SITE_URL` sert de valeur par défaut. Les mêmes URL exactes doivent être autorisées dans Supabase pour chaque environnement. Ne pas réutiliser les identifiants de production pour un Preview isolé.

La migration `202612190001_staff_auth.sql` ajoute la capacité explicite, `staff_invitations` et `staff_management_events`. Aucun membre existant ne reçoit automatiquement cette capacité. L’opérateur doit résoudre le compte désigné dans Auth, vérifier son adhésion active et son TOTP, puis accorder la capacité uniquement à cet UUID. Le bootstrap local ne la donne qu’au compte Mohamed synthétique. Un membre invité reçoit `can_manage_staff=false` à l’activation.

États d’invitation : `sending`, `sent`, `delivery_failed`, `password_set`, `accepted`, plus état UI dérivé `expired`. Réservation SQL avec verrou par adresse et bail de 90 secondes avant l’appel fournisseur ; même clé/autre payload = conflit, compte existant actif = refus, réessai équivalent = même invitation sans double adhésion. Le renouvellement est explicite, y compris après abandon entre mot de passe et TOTP. L’échec fournisseur est enregistré sans secret et permet un réessai. Un bail en cours donne « Envoi en cours », pas une fausse confirmation.

`staff_link_state()` ne donne qu’un état propre au compte et exige une session vivante. Un compte en attente ne lit aucune donnée privée. `finish_staff_password()` est réservé à `service_role`, marque le choix du mot de passe et révoque les sessions ; il n’active pas l’adhésion. Après nouvelle connexion, `finish_staff_onboarding()` n’active que le compte courant AAL2, avec invitation valable et responsable toujours actif et autorisé. Le facteur TOTP existant est préservé lors d’une récupération. `is_admin()` reste requis pour toute page/action/lecture RLS privée.

La confirmation d’envoi signifie que Supabase a accepté l’envoi ; elle ne prouve pas la réception dans une boîte distante. Les tests locaux vérifient Mailpit, les erreurs SMTP et le parcours complet sur destinataires synthétiques. La livraison réelle en production doit être vérifiée séparément avec le fournisseur configuré, sans envoyer d’invitation réelle sans destinataire confirmé.
