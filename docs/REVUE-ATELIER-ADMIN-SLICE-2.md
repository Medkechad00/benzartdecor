# Benzart Atelier Admin — tranche 2 locale

## Checkout et périmètre

Racine vérifiée : `C:/Users/Mohamed/Desktop/Benzart-Decor-Dossier`. La branche initiale était `codex/atelier-admin-slice-1`, HEAD `89a6836320797aa51b55ab7fc561b6e8de215d43`, avec les modifications de tranche 1 encore non commitées. Après inspection du diff, **23 fichiers de tranche 1 uniquement** ont été sauvegardés dans le commit local **`f2c911c90be9eac5642be8b78b58979b4f336176`**. La tranche 2 part de ce checkpoint sur **`codex/atelier-admin-slice-2`**.

Les autres fichiers non suivis, dont `.agents/`, `.claude/`, `SECTIONSIMAGES/`, les propositions éditoriales, `screenshots/` et le handoff local non suivi, ont été conservés. `.local/`, accès Supabase, polices ignorées et captures restent hors Git. La tranche 2 reste non commitée dans son working tree pour revue ; le checkpoint tranche 1 est un commit séparé. Aucun fetch, push, merge, déploiement, accès à la Production ni réinitialisation des données locales dans cette passe. `main` reste à `89a6836320797aa51b55ab7fc561b6e8de215d43`.

Instructions, guide 00, revue tranche 1 et handoff lus. Le commit Claude `0c7832e818313a4c8e16a00c2986e72dfe95b78a` reste une référence séparée : README, contrats, CSS et vues Bureau/dossier consultés via Git ; aucune intégration du prototype autonome. Son replay n’est pas compté dans les tests de l’application réelle. Documentation Next locale des Server Functions consultée avant les modifications.

## Résultat

- Éditeur, aperçu/PDF et historique existants réutilisés. Acompte par devis en **pourcentage (points de base)** ou **montant fixe (centimes MAD)**, conservé dans le brouillon. Le taux global reste seulement une valeur de départ.
- La RPC de finalisation valide les conditions, calcule total/acompte/solde et fige montants et configuration. Les données de configuration copiées excluent les notes internes. Les versions antérieures ne sont pas réécrites.
- Les archives antérieures sans nouvelles colonnes restent lisibles depuis leur `paper` et leur taux figé. Un test dédié imprime une ancienne archive arabe en RTL sans la modifier.
- Brouillon, version finalisée et envoi déclaré sont distincts. Le dossier affiche chaque version avec ses propres déclarations ; le badge et l’action principale indiquent l’état de la dernière version. V2 ne reprend pas automatiquement l’envoi de V1.
- **Consigner l’envoi** vise une version finalisée existante et une date déclarée, avec auteur déterminé par la session et date d’enregistrement serveur. Une date future est refusée. Finaliser, imprimer, enregistrer le PDF ou ouvrir WhatsApp n’appelle aucune écriture d’envoi.
- Relances réelles : échéance, responsable actif, note interne facultative, message WhatsApp modifiable en mémoire. Seul **Marquer la relance faite** renseigne auteur/heure de clôture. L’ouverture du chat ne change pas l’état.
- Bureau affiche les relances ouvertes dues ou en retard, avec recherche et filtre responsable. Comparaisons à la date métier **Africa/Casablanca**, pas à la date UTC ou à la langue. Les tâches futures et terminées sont exclues.
- Conservation de la direction approuvée : police système privée, signature BenzartWeb, glyphes arabes IBM Plex existants, surfaces neutres groupées et navigation mobile. Les actions ont été atteintes par défilement réel à 390 et 320 px et contrôlées par leur géométrie et le point de clic face à la barre fixe.
- Aucun paiement, acceptation, commande ou mécanisme PWA ajouté. Le chemin de statut seul ne permet plus de déclarer un nouvel envoi. La confirmation d’acompte par ce chemin est bloquée pour les nouveaux dossiers ; l’ancien suivi des seuls dossiers historiques reste compatible, sans création de reçu/commande.

## Schéma et accès

Pile Supabase **locale seulement**, `benzart-decor-v1`, API 55421 / PostgreSQL 55422, site `http://127.0.0.1:3000`, `SITE_LIVE=false`. Les comptes et données sont synthétiques.

| Migration | Changements / résultat |
| --- | --- |
| `202612180002_atelier_quotes_followups.sql` | Appliquée avec succès. Colonnes facultatives d’acompte sur brouillon ; acompte, montants et configuration figés sur versions ; `quote_dispatches`, `follow_ups`, index et RLS. RPC de devis, déclaration d’envoi, planification et clôture. Protection de la purge pour les dossiers possédant une version archivée ou un historique de relance. Aucune archive existante modifiée. |
| `202612180003_explicit_quote_workflow.sql` | Appliquée avec succès. Fermeture de l’ancien RPC d’écriture de devis pour authenticated et du statut générique « devis envoyé » ; la nouvelle RPC appelle le moteur transactionnel existant désormais privé. |

Types régénérés (`npm run db:types`). Les nouvelles RPC réutilisent `is_admin()` : membre actif, AAL2, session Auth valide. Les tables ne permettent que la lecture aux membres autorisés ; leurs mutations passent par RPC. Affecter quelqu’un n’accorde aucun rôle. Les noms d’auteur sont figés pour préserver la lisibilité si le membre change ensuite de nom ou est révoqué.

Les déclarations/créations utilisent un UUID et vérifient le même contenu lors d’un réessai. Verrou par dossier pour les écritures de devis/envoi/planification ; révision et verrou de tâche pour la clôture. Deux clôtures concurrentes conservent le premier auteur et la première heure. Les versions finalisées ne sont pas modifiables par authenticated. Les anciennes origines `catalogue`/`inspiration` ne deviennent pas `whatsapp`.

## Fichiers touchés

| Fichiers | Responsabilité |
| --- | --- |
| `lib/quote.ts`, `lib/quote-paper.ts`, `components/PrintableQuote.tsx` | Conditions d’acompte, calcul/affichage compatibles avec anciennes archives, configuration publique du devis. |
| `app/dashboard/(prive)/demandes/[reference]/devis/{actions.ts,editor.tsx,page.tsx}` | Saisie des conditions par devis, sauvegarde/finalisation serveur, lecture immuable et réimpression. |
| `components/dashboard/AtelierQuoteFollowUps.tsx`, `AtelierDossier.tsx`, page dossier et `components/AdminActions.tsx` | Versions/envois/relances réels, actions explicites, ancien bouton générique remplacé. |
| `app/dashboard/(prive)/page.tsx`, `lib/atelier-workflow.ts`, `lib/business-day.ts`, `lib/dashboard.ts`, `app/dashboard/atelier.css` | File des relances, dates Casablanca, recherche et styles privés. |
| `app/api/[...action]/route.ts` | Mutations staff pour déclaration, planification et clôture ; erreurs validées côté serveur. |
| `lib/database.ts`, `lib/database.types.ts`, deux migrations ci-dessus | Contrat typé, schéma et autorisations. |
| `tests/atelier-workflow.test.mjs`, `permissions.test.mjs`, `quote-native.test.mjs`, `retention.test.mjs` | Calculs/gel, concurrence, accès/RLS et conservation ; adaptation de l’ancien chemin RPC fermé. |
| `tests/access.test.mjs`, `tests/catalogue-request.mjs` | HTTP 410 et fixtures historiques explicites, maintien des contrôles photos privées et alertes historiques. |
| `tests/browser/atelier-slice2.spec.mjs`, `atelier-legacy-quote.spec.mjs` | Scénario Samira réel et archive arabe historique. |
| `tests/browser/{fiche,langues,parcours,product-whatsapp,estimation-personnalisee,parcours-commercial-migration,rive-transparente-offer,site-trilingue}.spec.mjs` | Retrait des anciennes soumissions publiques ; fixtures historiques locales clairement nommées, vrai WhatsApp intercepté et déclaration versionnée. |
| Ce rapport | Commandes, résultats et limites de revue. |

## Vérifications réellement exécutées

| Contrôle | Résultat final |
| --- | --- |
| Deux migrations locales et génération des types | Réussis. Versions 202612180001/2/3 présentes dans le registre local. |
| `npm run build` | Réussi ; build Next natif local, log `.local/atelier-slice2-build-final.log`. |
| `npm run typecheck` | Réussi ; log `.local/atelier-slice2-typecheck-final.log`. |
| `npm test` | **46 réussis, 0 échec, 1 ignoré (47 au total)**. Inclut calculs et gel de version, concurrence, rôle/MFA/RLS, médias privés, récepteur public fermé, sessions expirées/révoquées, conservation et contrôle des secrets du bundle. Log `.local/atelier-slice2-regressions-final.log`. |
| Playwright — Samira, public et régressions adaptées | **21/21 réussis** après adaptation des anciennes recettes. Fichiers `atelier-slice2`, `langues`, `parcours-commercial-migration`, `parcours`, `product-whatsapp`, `rive-transparente-offer`, `site-trilingue`. Log `.local/atelier-slice2-browser-updated.log`. |
| Playwright — archive AR, tranche 1, devis, estimation et galerie | **13/13 réussis**, groupe distinct des 21 ci-dessus. Fichiers `atelier-legacy-quote`, `atelier-slice1`, `devis-dashboard`, `estimation-personnalisee`, `fiche`. Log `.local/atelier-slice2-browser-remaining.log`. **Total final : 34 scénarios distincts validés sur ces deux passes**, aucun échec restant dans ce périmètre. |

Les premières tentatives ont mis au jour la suppression du tiret long dans la recherche et une édition possible avant hydratation du message de relance ; les deux ont été corrigées. Une assertion attendait un séparateur d’espace alors que `fr-MA` rend « 5.400 » ; elle accepte maintenant le format local réel. Les anciennes recettes utilisaient aussi un titre/bouton supprimé du Bureau, l’ancienne saisie manuelle ou des slugs fixes déjà occupés. Elles ont été adaptées sans remplacer de fiche existante. Le helper historique conserve les traductions et l’absence de libellé de livraison quand elle reste à confirmer. La tentative en serveur dev a été perturbée par ses rechargements : elle n’est pas comptée comme validation. Les passes de livraison se font sur `next build` / `next start`.

La suite Node garde un test de proxy explicitement ignoré lorsque `BENZART_TEST_PROXY` n’est pas configuré ; ce n’est pas une vérification de quotas en hébergement Vercel. Aucun test de charge, restauration complète, appareil physique ou Safari dans cette tranche. Les anciens parcours financiers sont hors périmètre ; le scénario nouveau vérifie que `deposit_received_at` reste NULL.

## Revue locale et preuves

- [Bureau](http://127.0.0.1:3000/dashboard/), connexion TOTP existante. Accès fictifs inchangés dans `.local/access.json`, ignoré par Git.
- [Fixture persistante Samira — recette tranche 2](http://127.0.0.1:3000/dashboard/demandes/BD-BE031B4E176C4D/) : V1 à 18 000 MAD et acompte 5 400 MAD envoyée explicitement ; V2 à 19 000 MAD, acompte fixe 5 400 MAD, non envoyée ; ancienne relance terminée et tâche future distincte. La preuve d’équivalence 30 % / montant fixe à total 18 000 MAD est aussi vérifiée côté SQL.
- État relu après la recette dans `.local/atelier-slice2/state.json` : deux versions, une déclaration visant V1, une relance faite, une future ouverte et `deposit_received_at: null`. Aucun message réel envoyé ; liens WhatsApp interceptés.
- Captures `.local/atelier-slice2/bureau-{1440,390}.png` : Samira dans la file en retard **avant** clôture.
- Captures `.local/atelier-slice2/dossier-{1440,390}.png` : V2 finalisée non envoyée, V1 avec son envoi déclaré, relance terminée et tâche future distincte.
- Captures `relance-scroll-{390,320}.png` et `all-actions-scroll-{390,320}.png` : actions accessibles après défilement, au-dessus de la navigation fixe. **22 contrôles visibles/actifs atteints à chaque largeur**, sans débordement horizontal, formulaire d’envoi et planification ouverts. Résultats dans `mobile-actions.json`. Les safe areas matérielles restent non vérifiées sur appareil physique ; le CSS réserve `env(safe-area-inset-bottom)`.
- PDF : `samira-v1.pdf`, `samira-v1-after-v2.pdf`, `historical-ar.pdf` dans le même dossier ignoré. L’archive est le snapshot immuable réimprimable existant, pas un fichier PDF stocké côté serveur. Le contenu V1 et son objet d’archive sont comparés après V2 ; les deux impressions PDF sont générées. Les octets d’un PDF réimprimé peuvent différer à cause de ses métadonnées de génération.

Livraison locale pour revue, sans merge ou publication.
