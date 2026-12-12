# Qualification du candidat pour preview Netlify

Le candidat de la branche `codex/guides-articles-lot-1` est **prêt pour validation du passage en preview isolée**, sous réserve du provisionnement prévu dans le [plan Netlify](PREVIEW-NETLIFY-CANDIDAT.md). Aucun déploiement n'a été effectué. Ce relevé complète l'[audit initial](AUDIT-EDITORIAL-SECURITE-SEO-QA.md) et ne présente pas ses reprises ciblées comme une exécution complète.

## Version vérifiée

- Base Git : `6307c2faf81bf0d70f8a9ca08c68f81929a5f6d1`. Le SHA livré est celui du commit contenant ce relevé : `git show -s --format=%H HEAD` après création du commit local.
- Build Next de production reconstruit dans ce worktree, identifiant `9HuEw-6F2GKQh-wWkDRQf`. Les sources sélectionnées n'ont pas changé après ce build ; seuls les documents et scripts privés de préparation ont été complétés.
- Site local 3064, Supabase isolé 59021/59022, projet `benzart-guides-articles`, Mailpit 59024. `SITE_LIVE=false`, revue de composants désactivée, purge désactivée, polices licenciées locales existantes, aucune clé Resend utilisée. Le serveur du test simule Netlify avec `NETLIFY=true` ; il ne prouve pas les en-têtes du véritable runtime hébergé.
- Les ports et le nom de pile de `supabase/config.toml` restent hors du commit. Pour reproduire la recette, configurer ces valeurs localement avec un environnement privé correspondant, utiliser la copie de recette et les comptes fictifs déjà préparés. Ne pas relancer un seed destructif sur cette copie ni la remplacer par les données de démonstration historiques.

## Chaque exécution de cette préparation

| Exécution | Commande / périmètre | Résultat |
| --- | --- | --- |
| Build 1 | `npm run build`, pile isolée, production locale | Réussi ; compilation 48 s, TypeScript 11,1 s, pages générées |
| Typecheck 1 | `npm run typecheck` | Réussi, aucune erreur |
| Navigateur 1 | `BENZART_TEST_SITE_URL=http://127.0.0.1:3064 npx playwright test`, un worker, sans filtre ni retry | **65/65 réussis en une seule exécution**, 10,3 min, 0 échec, 0 ignoré |
| Node 1 | `BENZART_TEST_PROXY=netlify node --test --test-concurrency=1 tests/*.test.mjs` | **13/13 réussis en une seule exécution**, 73,949 s, 0 échec, 0 ignoré |
| Copie SQL 1 | Répétition privée du schéma cible, sans données réelles | Échec du script de copie : séparateur manquant entre les définitions renvoyées par `pg_get_functiondef`. Aucune anomalie de migration applicative et aucune écriture distante |
| Copie SQL 2 | Même relevé cible, séparateurs corrigés, nouvelle base de copie | Réussi : dix contrôles de compatibilité, autorisation, idempotence et retour arrière ; copie laissée corrigée |

La seule adaptation des tests sélectionnés pendant cette préparation a précédé le build 1 : le guide est retrouvé par son slug et sa langue au lieu d'un manifeste privé généré. Aucun code applicatif ni test sélectionné n'a été corrigé après le démarrage de l'exécution Navigateur 1 ; aucune reprise ciblée n'est nécessaire pour atteindre les nombres ci-dessus. La correction du script privé de copie SQL n'affecte ni le build ni les suites.

Le cas Node optionnel des quotas est effectivement exécuté : refus après quota partagé entre cookies de même IP, autre IP acceptée, repli sans adresse, expiration, quotas photos et décodeurs bornés. Les délais observés sont 25 s, 25 s et 90 s ; trois refus de décodeur sur cinq, avec `Retry-After: 2`. Le test de révocation utilise Auth/TOTP réels de la pile isolée, puis un JWT non expiré rejoué après logout contre API, RPC/RLS et Storage. Les fichiers de test sont exécutés successivement pour éviter les interférences de compteurs et de boîte Mailpit.

## Schéma cible et migration

Lecture distante **strictement en transaction read-only** : `payfkahfedzyojexgbck`, 19 migrations jusqu'à `202612080002`. Empreinte SHA-256 du relevé privé : `33b9d6bd60eb6bd8674ea6301ba8dc6012f70212b682e110cea84ccd873b32a9`.

La copie ciblée couvre les cinq colonnes et trois fonctions nécessaires, sans sessions Auth ni données client distantes. La migration est appliquée deux fois de façon équivalente ; les membres révoqués, sessions expirées/supprimées, AAL1 et mauvais identifiants de session sont refusés. L'annulation transactionnelle et la restauration de la définition antérieure puis réapplication sont répétées. Ce contrôle SQL ciblé complète la vraie révocation Auth du test Node ; il ne prétend pas être un clone complet du service Auth hébergé.

L'ordre d'application, la sauvegarde de définition/ACL, le risque de réintroduire S01 au rollback et les étapes de vérification sur la vraie preview sont détaillés dans le [plan de preview](PREVIEW-NETLIFY-CANDIDAT.md). Aucun changement de migration n'a été effectué sur la cible hébergée.

## Préservation et exclusion des données privées

Après les suites, les 14 brouillons commerciaux et la préparation privée Rive transparente restent protégés ; les 23 empreintes média sont inchangées et les 19 médias privés sont refusés en anonyme. Les offres et configurations Rive à 17 000 MAD et Ronde à 7 000 MAD sont identiques. Les cinq guides historiques et leurs quinze traductions sont préservés ; le guide supplémentaire est publié uniquement dans la recette locale pour ces tests, soit 6 guides et 18 traductions.

Les seuls écarts de comparaison avec la copie initiale sont les dates techniques locales `published_at` et `saved_at` déjà expliquées dans l'audit. Les fixtures fictives retirées ne sont pas des brouillons commerciaux. La file d'essai a été vidée vers Mailpit avant les cas Node ; aucun message n'a été envoyé à Resend/Gmail.

La sélection et le contenu des fichiers sont contrôlés avant commit : aucune valeur privée de l'environnement local ou des clés Supabase hébergées connues, aucune clé privée/PAT/JWT littéral. Les configurations réelles, captures, sauvegardes et données générées sont ignorées et exclues. La liste exacte du commit est la suivante (53 fichiers) ; la configuration locale modifiée n'en fait pas partie.

## Fichiers inclus

- `app/dashboard/(prive)/guides/editor.tsx`
- `app/public-ui.css`
- `components/ClientStories.tsx`
- `components/Delivery.tsx`
- `components/EditorialGuide.tsx`
- `components/ModelStory.tsx`
- `components/PrintableQuote.tsx`
- `components/Product.tsx`
- `components/ProductPage.tsx`
- `components/QuoteGuideLink.tsx`
- `docs/AUDIT-EDITORIAL-SECURITE-SEO-QA.md`
- `docs/PREPARATION-GUIDES-ARTICLES-LOT-1.md`
- `docs/PREVIEW-NETLIFY-CANDIDAT.md`
- `docs/VALIDATION-CANDIDAT-PREVIEW.md`
- `lib/editorial-pages-copy.ts`
- `lib/guide-content.ts`
- `lib/http.ts`
- `lib/meta.ts`
- `lib/product-detail-copy.ts`
- `lib/public-page-copy.ts`
- `lib/quote-guide-copy.json`
- `lib/request-network.mjs`
- `next.config.ts`
- `playwright.config.ts`
- `scripts/capacity.mjs`
- `scripts/import-quote-guide-local.mjs`
- `scripts/mobile-metrics.mjs`
- `supabase/migrations/202612120001_active_admin_session.sql`
- `tests/browser/catalogue-display.spec.mjs`
- `tests/browser/chez-nos-clients.spec.ts`
- `tests/browser/devis-dashboard.spec.mjs`
- `tests/browser/editorial-lot.spec.mjs`
- `tests/browser/estimation-personnalisee.spec.mjs`
- `tests/browser/guides-dashboard.spec.mjs`
- `tests/browser/langues.spec.mjs`
- `tests/browser/order-content.spec.mjs`
- `tests/browser/parcours-commercial-migration.spec.mjs`
- `tests/browser/parcours.spec.mjs`
- `tests/browser/preproduction-stockage.spec.mjs`
- `tests/browser/rive-transparente-offer.spec.mjs`
- `tests/browser/site-trilingue.spec.mjs`
- `tests/browser/temoignages-dashboard.spec.mjs`
- `tests/browser/validated-offers.spec.mjs`
- `tests/catalogue-fixtures.mjs`
- `tests/guide-links.test.mjs`
- `tests/permissions.test.mjs`
- `tests/production-catalogue.mjs`
- `tests/production-migration.mjs`
- `tests/production-temoignage.mjs`
- `tests/quotas.test.mjs`
- `tests/request-network.test.mjs`
- `tests/security-boundaries.test.mjs`
- `tests/session-revocation.test.mjs`

## Journaux de test conservés hors Git

Les journaux bruts restent dans `.local/preview-candidate/`, accessible localement. Ils peuvent contenir des références fictives et des traces atelier ; ils ne sont pas ajoutés au commit. Les empreintes ci-dessous permettent de vérifier les fichiers livrés sans en publier le contenu.

| Fichier local | SHA-256 |
| --- | --- |
| [build-run-1.log](../.local/preview-candidate/build-run-1.log) | `bd85c0ee9ab98fabf40c1faf02674aad2bc1a5e6c373c46f46fd3ef3f6df173c` |
| [typecheck-run-1.log](../.local/preview-candidate/typecheck-run-1.log) | `b483f3538a2a9f5c6e8396ac52eb9147280d0768d487cfedc1a544fb03bfee10` |
| [browser-run-1.log](../.local/preview-candidate/browser-run-1.log) | `8437b24b3269f1ca493870863794f21e982710fe4231bce5d080dd2162a15100` |
| [node-run-1.log](../.local/preview-candidate/node-run-1.log) | `e306fb4952c50ffa9b7399c6fc9f42b0bd3989f09a1bd56d5e3132ec5f810964` |
| [migration-copy.log](../.local/preview-candidate/migration-copy.log) | `1b2be7e451d42c9919b24caf91cd2116506beab024450afa8a6f5646252b0151` |
| [migration-copy-run-2.log](../.local/preview-candidate/migration-copy-run-2.log) | `82ce415716ab604452edbcb3eb7ab649b9599a4fe891552c3ae3b90a735813ab` |

Les preuves complémentaires privées sont `selection-and-secret-scan.json`, `migration-copy-result.json`, `private-media.log` et `preserved.log`. Aucun journal d'échec n'est supprimé ni transformé en succès.

## Ce qui attend encore validation

Aucun push, déploiement, transfert distant ou publication du guide. Le projet Supabase de preview et son ref restent à provisionner/vérifier ; ils doivent être distincts du Live. Les polices privées de preview exigent le provisionnement décrit dans le plan, car le script de téléchargement actuel est réservé à Production. Le vrai runtime Netlify, les cookies HTTPS/TOTP, le CDN, le PDF arabe et les liens FR/EN/AR hébergés seront vérifiés à cette étape. La preview devra rester désindexée et le guide hébergé en brouillon.
