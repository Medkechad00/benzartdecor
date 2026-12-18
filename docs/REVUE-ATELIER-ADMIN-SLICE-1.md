# Benzart Atelier Admin — tranche 1 locale

Revue du 18 décembre 2026. Périmètre : Bureau, recherche/contact et création manuelle d’un dossier WhatsApp, fermeture de la création publique. Aucun merge, push ou déploiement dans cette passe.

## Sources et état du checkout

- Racine vérifiée : `C:/Users/Mohamed/Desktop/Benzart-Decor-Dossier`, checkout principal et common-dir `.git`.
- Base locale : `main`, HEAD `89a6836320797aa51b55ab7fc561b6e8de215d43`. Aucun changement suivi au départ. Remote `origin` : `https://github.com/Medkechad00/benzartdecor.git`. Pas de fetch/alignement distant nécessaire pour cette livraison locale.
- Branche d’intégration : `codex/atelier-admin-slice-1`. Modifications laissées dans le working tree pour revue, sans commit.
- Sources lues : `AGENTS.md`, guide 00, audit/handoff local non suivi `docs/ATELIER-ADMIN-V1-AUDIT-HANDOFF.md`, code des routes et permissions existantes, documentation Next locale `use-client.md`.
- Prototype lu via Git au commit approuvé `0c7832e818313a4c8e16a00c2986e72dfe95b78a` : README, contrats, fixtures/adaptateur, application, CSS et replay. Worktree `.claude/worktrees/sweet-haslett-caedc5` vérifié à ce commit. Aucun cherry-pick ou déplacement de ses sources dans Next.
- Les 57/57 du replay sont une preuve du prototype uniquement, pas des tests de cette intégration. Les captures locales approuvées à 1440/390 servent de référence visuelle.
- Non suivis préexistants conservés : `.agents/`, `.claude/`, `SECTIONSIMAGES/`, `concepts-guide-detail.md`, `cta-copy-proposal.md`, `screenshots/`, audit/handoff. Aucun binaire de police ou capture ajouté au diff d’intégration.

## Résultat et fichiers

| Fichiers | Rôle |
| --- | --- |
| `app/dashboard/(prive)/page.tsx` | Bureau alimenté par les demandes manuelles réelles, recherche téléphone/nom/référence, filtre responsable, entrée de saisie WhatsApp. États honnêtes pour relances/livraisons/soldes non connectés. |
| `app/dashboard/(prive)/demandes/page.tsx`, `lib/dashboard.ts` | Recherche dans Demandes et lecture paginée conservant tous les canaux historiques. |
| `app/dashboard/(prive)/demandes/nouvelle/page.tsx`, `components/dashboard/NewWhatsAppCase.tsx` | Recherche préalable, projets existants, confirmation explicite d’un projet distinct, saisie réelle, erreurs et lien de secours vers le dossier créé. |
| `app/dashboard/(prive)/demandes/[reference]/page.tsx`, `components/dashboard/AtelierDossier.tsx` | Nouveau dossier, contact/configuration/destination/notes/responsable, historique, autres projets et liens vers le devis existant. Ancien rendu conservé pour les dossiers historiques sans nouvelles données. |
| `components/dashboard/Workshop.tsx`, `WorkshopNav.tsx`, layouts privés, `app/dashboard/atelier.css` | Listes et navigation du prototype, rail 216 px, surfaces neutres, typo système et glyphes arabes IBM Plex via les fichiers existants ; signature BenzartWeb. Navigation mobile Bureau/Demandes/Commandes/Plus. |
| `app/dashboard/(prive)/commandes/page.tsx` | État explicite de tranche future ; aucune commande fictive ni nouvelle logique d’acompte. |
| `lib/atelier.ts`, `lib/domain.ts` | Validation des champs et normalisation partagée incluant `+212 (0)6…`. Dimensions et unités restent saisies en texte explicite dans cette tranche. |
| `app/api/[...action]/route.ts` | POST public `demande` fermé (410), création staff authentifiée, recherche enrichie. Acteur et canal ne viennent pas du navigateur. |
| `components/InquiryForm.tsx`, `lib/public-request-copy.ts` | Remplacement commun des anciennes saisies publiques par le composant WhatsApp existant, texte adapté FR/EN/AR. Configurateur, estimateur, numéro professionnel et devis privés conservés. |
| `supabase/migrations/202612180001_atelier_intake.sql`, `lib/database.types.ts` | Schéma et RPC locaux, types régénérés. |
| `tests/browser/atelier-slice1.spec.mjs`, `tests/atelier-intake.test.mjs` | Recette de la vraie application, distincte du replay du prototype ; fermeture SQL et concurrence entre clés distinctes. |

## Données et sécurité

Migration appliquée exclusivement au Supabase local `benzart-decor-v1` : API `http://127.0.0.1:55421`, PostgreSQL 55422. `SITE_LIVE=false`, site local 3000. Aucun accès à Supabase ou Vercel de production.

- Ajout de `contacts` (téléphone E.164 unique), annuaire privé (`admin_members.display_name`) et colonnes facultatives `contact_id`, `assigned_to`, `project_details` sur `inquiries`. Aucun backfill ni réécriture des anciennes demandes.
- `project_details` contient nom, modèle/titre, brief, dimensions explicites, finition, piètement, pays, ville, notes internes et langue. L’affectation est aussi une FK vers le personnel ; le pays et la ville ne calculent aucun tarif.
- RPC `create_whatsapp_case` : contrôle `is_admin()` existant (membre actif, AAL2, session Auth valide), acteur `auth.uid()`, canal forcé `whatsapp`. Vérification du responsable actif. Pas d’insertion directe par le rôle authenticated dans contacts/demandes.
- RLS contacts et annuaire : staff actif AAL2 uniquement. Historique et devis réutilisent les permissions existantes.
- Idempotence transactionnelle par clé UUID + empreinte du payload et de l’acteur dans le registre existant. Verrou contact pour sérialiser deux créations du même téléphone. Sans confirmation de projet distinct, un numéro possédant un dossier est refusé (409). Un double clic/réessai de même clé retourne la même référence ; un payload différent avec la même clé est refusé.
- Le paramètre SQL de confirmation doit être explicitement `true` : `NULL` ne contourne pas le contrôle. La RPC de cette migration encore locale/non commitée a été rafraîchie avec sa définition finale via PostgreSQL local, sans réinitialisation des tables. Vérification dédiée dans `atelier-intake.test.mjs`.
- L’ancien récepteur SQL `submit_inquiry` est remplacé par un wrapper réservé au rôle technique existant : canal WhatsApp et acteur staff actif exigés. L’ancienne fonction n’est plus exécutable par les rôles publics/intake. L’API staff historique reste utilisable après son contrôle admin/TOTP.
- Les liens WhatsApp ne créent ni contact, ni dossier, ni commande, ni preuve d’envoi. Tests avec interception locale de `wa.me`, sans envoi réel.
- Le worker/purge n’a pas été lancé. La politique de conservation existante n’a pas été redéfinie dans cette tranche ; son adaptation reste un sujet avant les futures archives financières.

## Environnement et commandes

Docker Desktop était arrêté. Démarré pour résoudre le prérequis Supabase, puis `npm run local:start` et `npm run local:setup` ont préparé la pile locale et les comptes fictifs. Les accès restent dans `.local/access.json` (ignoré par Git), sans copie dans ce rapport. Les piles d’autres travaux redémarrées automatiquement par Docker ont été arrêtées pour rendre de la mémoire ; leur liste est dans `.local/atelier-paused-containers.txt`. Aucun volume supprimé. La pile locale de cette revue reste active.

| Commande | Résultat |
| --- | --- |
| `npm run local:start`, `npm run local:setup` | Réussis, données fictives locales. |
| `npx supabase migration up --local` | Migration `202612180001` appliquée avec succès ; aucune autre migration en attente à appliquer. |
| `npm run db:types` | Réussi. |
| `npm run build` | Réussi sur la version finale ; Next 16.4.6. Log `.local/atelier-build-final.log`. |
| `npm run typecheck` | Réussi (`tsc --noEmit`), log `.local/atelier-typecheck-final.log`. |
| `node --test --test-concurrency=1 tests/quote-native.test.mjs tests/whatsapp-quote.test.mjs tests/request-origin.test.mjs tests/security-boundaries.test.mjs tests/session-revocation.test.mjs tests/permissions.test.mjs` | **12/12 réussis** : devis, WhatsApp/localisation, origine HTTP, sessions expirées/révoquées, RLS et quatre buckets. Log `.local/atelier-checks-final.log`. |
| `node --test tests/atelier-intake.test.mjs` | **2/2 réussis** : fermeture du récepteur technique historique, fonction legacy inaccessible, sérialisation entre clés différentes et confirmation explicite requise aussi pour un appel RPC avec NULL. Log `.local/atelier-intake-checks.log`. |
| `npx playwright test tests/browser/atelier-slice1.spec.mjs tests/browser/devis-dashboard.spec.mjs tests/browser/product-whatsapp.spec.mjs --grep 'Real staff\|Public WhatsApp\|Devis ·\|WhatsApp unique'` | **9/9 réussis** sur le build : création/rechargement/recherche Bureau et Demandes, projet distinct, formats de téléphone équivalents, même clé concurrente, refus public/AAL1/sans rôle/révoqué, TOTP UI ; sur mesure et fiches FR/EN/AR, estimation, destination, mobile/RTL et WhatsApp intercepté ; devis brouillon/conflit/réimpression/versions et livraison. Log `.local/atelier-e2e-final.log`. |
| `npx playwright test tests/browser/atelier-slice1.spec.mjs --grep 'Real staff'` | **1/1 réussi** après les dernières finitions CSS et le durcissement SQL : parcours complet et vues 1440/390/320. Log `.local/atelier-e2e-responsive-final.log`. |

Les premières tentatives sur le serveur de développement ont échoué sous forte pagination mémoire/hydratation. Le bouton de recherche est désormais désactivé jusqu’à l’hydratation. La recette utilise ensuite un vrai build `next build` / `next start`. Deux assertions de recette ont aussi été corrigées : ouvrir le volet de l’origine historique, et cibler le CTA prérempli plutôt que le lien WhatsApp générique du menu. Les échecs ne sont pas comptés comme validations.

## Revue visuelle et essai

- Application : `http://127.0.0.1:3000/dashboard/` (serveur de production **local**, pas un déploiement).
- Prototype laissé séparé : `http://127.0.0.1:4317/`.
- Fixture de revue : Samira — recette, Rive transparente, 220 × 95 × 75 cm, résine transparente, piètement métal, Rabat/Maroc, notes de livraison fictives. [Dossier local BD-5891F34A81BC4E](http://127.0.0.1:3000/dashboard/demandes/BD-5891F34A81BC4E/), également dans `.local/atelier-review/fixture.json`. Un autre projet fictif conserve le canal `inspiration` et la source `instagram` pour essayer le retour vers l’historique.
- Captures finales : `.local/atelier-review/bureau-1440.png`, `bureau-390.png`, `dossier-1440.png`, `dossier-390.png`. Mesures : `measurements.json`. Ces fichiers restent ignorés et locaux.
- Comparaison : rail, marges, typo, surfaces groupées et emplacement action principale/projet repris du prototype. Les sections de commande, paiements et relances du prototype ne sont pas simulées. Les actions réelles du devis actuel sont conservées.
- Limites : navigateur Chrome/Chromium Windows en viewport 1440/390/320 ; pas d’iPhone/Android physique ni de Safari. Notes et configuration enregistrées à la création et consultables ; leur édition après création n’est pas ajoutée ici. Aucun test de charge/restauration ni replay complet des futures commandes/acompte/PWA.
- La suite générale n’a pas été lancée : certaines recettes héritées (`access.test.mjs`, `fiche.spec.mjs`, helper `catalogue-request.mjs`) attendent encore l’ancienne création publique. Leur contrat doit être adapté pour une future recette globale ; ne pas réouvrir l’API pour les rendre vertes. Les tests de cette tranche couvrent expressément sa fermeture.

La livraison reste locale pour validation sur `codex/atelier-admin-slice-1`.
