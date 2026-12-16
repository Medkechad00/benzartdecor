# Préparation · Guides et Articles · lot 1

Ce worktree part de la version publique approuvée `6307c2f`, sur la branche `codex/guides-articles-lot-1`. La pile isolée utilise Supabase `127.0.0.1:59021` et le site local `127.0.0.1:3064`. Elle conserve une copie des contenus du dashboard hébergé et ne partage pas la base locale du lot catalogue.

La qualification du commit local et les résultats des suites complètes figurent dans [le relevé du candidat](VALIDATION-CANDIDAT-PREVIEW.md). Le [plan de preview Netlify](PREVIEW-NETLIFY-CANDIDAT.md) prépare une étape séparée, sans autoriser de déploiement ni de publication.

## État de la préparation

Les textes FR/EN/AR transmis par Mohamed sont intégrés dans les sources de revue. La pile contient 6 guides et 18 traductions, dont une seule nouvelle fiche devis : `d8a01254-86c6-413c-813f-acd82ed2c9ea`. L'import `scripts/import-quote-guide-local.mjs` est réservé à cette pile et préserve les traductions déjà présentes. Les nouvelles traductions sont initialement privées ; le test navigateur vérifie leur absence publique avant de les publier uniquement en recette pour les contrôles anonymes. Les offres commerciales et la préparation privée Rive transparente restent distinctes et inchangées.

La cible hébergée a été revérifiée : le site Live `benzartdecor.netlify.app` expose `payfkahfedzyojexgbck.supabase.co` dans la CSP générée depuis `SUPABASE_URL`. L’accès en lecture au projet `benzart-preprod` est valide. La sauvegarde ciblée est dans `.local/preflight/`, ignoré par Git. Les accès privés restent hors du code et de ce rapport.

## Sources à utiliser

| Contenu | Source et mécanisme existants | Contraintes conservées |
| --- | --- | --- |
| Nouveau guide devis | `guides`, `guide_translations`, `lib/guide-content.ts`, éditeur `app/dashboard/(prive)/guides/` | Une fiche, trois traductions ; `draft` séparé de `published` ; collision unique `(language, slug)` ; publication distante interdite pour ce lot |
| Livraison | `lib/public-page-copy.ts`, `components/Delivery.tsx` | Rubrique de préparation et ancre `#access` ; FAQ historique `#delivery-access` ; liens existants |
| Rive transparente | `components/ProductPage.tsx`, `lib/product-detail-copy.ts`, modèle commercial `e6a09852-d95d-48ee-a55a-43bb0d6051d9` | Galerie commerciale validée ; préparation privée distincte ; configurateur et offre inchangés |
| Ronde fumée | Mêmes composants, modèle commercial `4bd7b8f1-7839-430d-ac75-ace4b66e8ab7` | Photo existante ; CTA vers le configurateur ; offre inchangée |
| Conditions partagées | `lib/order-content.ts`, `lib/order-content-data.ts` | Tokens `{{moroccoTiming}}`, `{{depositRate}}`, `{{balanceRate}}` lorsque pertinents |
| Liens vers un guide | `lib/guide-data.ts`, `components/GuideAwareLink.tsx` | Lien public uniquement si la traduction est publiée |
| Métadonnées | Routes Guides, `lib/meta.ts`, `resolveGuide`, `guideLinks` | Canonical et hreflang issus des seules traductions publiques |

## Recette et périmètre actuels

1. Contrôler l’identité et les slugs du guide, préparer un import relançable sans écraser les corrections.
2. Intégrer et vérifier le guide et les trois sections dans cette pile uniquement.
3. Tester les quatre contenus en FR/EN/AR à 390 et 1440 px, RTL, ancres, CTA et exemple fictif de Casablanca.
4. Publier le guide uniquement sur la pile locale pour tester canonical et hreflang. Aucune écriture hébergée n'est effectuée pendant cet audit.
5. Lancer typecheck, build et tests navigateur ciblés ; vérifier à nouveau les cinq guides historiques, les quinze traductions, les quinze brouillons catalogue et les deux offres publiées.
6. Réserver le transfert distant à une étape ultérieure distincte. La demande actuelle limite toutes les écritures et tous les tests actifs à la recette isolée.

## Liens locaux de revue

Préfixe : `http://127.0.0.1:3064`.

| Contenu | FR | EN | AR |
| --- | --- | --- | --- |
| Guide devis | `/guides/devis-table-sur-mesure/` | `/en/guides/custom-table-quote/` | `/ar/adilla/talab-ard-sier-tawila/` |
| Livraison | `/livraison/#access` | `/en/delivery/#access` | `/ar/tawsil/#access` |
| Rive transparente | `/tables-a-manger/rive-transparente/#plateau-en-photos` | `/en/dining-tables/rive-transparente/#plateau-en-photos` | `/ar/tawilat-taam/rive-transparente/#plateau-en-photos` |
| Ronde fumée | `/tables-basses/ronde-fumee/#devant-le-canape` | `/en/coffee-tables/ronde-fumee/#devant-le-canape` | `/ar/tawilat-qahwa/ronde-fumee/#devant-le-canape` |

Éditeur : `/dashboard/guides/d8a01254-86c6-413c-813f-acd82ed2c9ea/?lang=fr` (ou `en`, `ar`), avec compte fictif atelier et TOTP.

SHA de départ : `6307c2faf81bf0d70f8a9ca08c68f81929a5f6d1`. Dernier déploiement Live observé : `6b1d8812b5a1103a2ba30729`, commit `6307c2f`. Le candidat local comprend des modifications non commitées absentes du Live. API Supabase locale : `59021`, DB `59022`, messagerie locale `59024`, `SITE_LIVE=false`, purge réelle désactivée. Les clés et pièces privées restent dans les chemins ignorés `.env.local` et `.local/`.

Aucune publication, aucun push et aucun redéploiement ne font partie de ce lot.
