# Benzart Atelier Admin V1 — recette locale complète

## Checkout et livraison

Racine vérifiée : `C:/Users/Mohamed/Desktop/Benzart-Decor-Dossier`. Branche d’intégration locale : `codex/atelier-admin-backend`, issue exactement de `codex/atelier-admin-slice-2`, checkpoint **`adc306268c8d82b4a799533f74de65db5c3dd5bf`**. Ce checkpoint était déjà présent au début de cette passe ; aucun changement suivi de tranche 2 ne restait à sauvegarder. Le checkpoint tranche 1 reste `f2c911c90be9eac5642be8b78b58979b4f336176`.

Commit d’implémentation vérifié : **`a3220d12181e1cfc7816531cee7f8845c7c17687`**. Le présent rapport est sauvegardé dans un commit de revue distinct, immédiatement après ce commit, sur la même branche locale.

Les fichiers non suivis initiaux `.agents/`, `.claude/`, `SECTIONSIMAGES/`, `concepts-guide-detail.md`, `cta-copy-proposal.md`, `screenshots/` et le handoff local ont été conservés. Aucun fetch, push, merge, déploiement, changement de production ou reset de la base source. Les comptes, coordonnées et montants de recette sont synthétiques. Les accès restent dans `.local/access.json`, ignoré par Git.

Instructions AGENTS, guide 00, spécifications socles et trois documents de passation/revue lus. Documentation Next **locale 16.4.6** consultée pour Server Functions, Route Handlers, manifest et gestion d’erreur (`retry`, propre à cette version). Les composants publics n’ont pas été redessinés.

## Comportement livré

- Les dossiers WhatsApp existants restent la source du parcours : recherche normalisée, plusieurs projets par contact, édition de configuration, notes et affectation, conservation des origines et snapshots. Les éditions sont historisées et protégées par révision.
- Brouillons, versions finalisées/PDF, envois déclarés et relances restent séparés et réutilisent la tranche 2. Les liens WhatsApp ne font aucune écriture. Le récepteur public retourne toujours 410.
- Accord explicite sur une version finalisée ; copie immuable du devis et du projet à l’accord. Total de commande lié à cet accord. V2 ne remplace pas V1 acceptée.
- Reçus confirmés, auteur et date serveur, montant entier en centimes, date reçue/méthode/référence. Solde calculé par agrégation SQL de tous les reçus. Liste paginée par 50, sans fausser les totaux au-delà de la limite REST de 1 000 lignes.
- Confirmation transactionnelle de l’acompte : verrou dossier, reçu éventuel, contrôle de couverture, commande unique, confirmation et historique atomiques. UUID et contenu protègent les réessais ; une confirmation équivalente par un second employé retourne la même commande. Contradiction refusée. Un paiement partiel seul ne crée pas de commande.
- Production indépendante : À lancer → En fabrication → Prête → Livraison planifiée → Livrée. Contrôle de révision, transition et dates côté SQL. Aucune livraison ne solde un paiement.
- Bureau réel : nouvelles demandes, relances dues/en retard, livraison de J à J+7, soldes positifs. Date métier Casablanca. Échéance inconnue distinguée du retard. Chargements des files financières indépendants avec réessai.
- Anciens statuts d’acompte sans commande : « Acompte historique — à rapprocher », y compris recherche/listes. Aucun accord, reçu ou commande fabriqué. Ancienne confirmation par statut fermée pour tous les dossiers.
- Fondation PWA privée : manifest et icônes sous `/dashboard/`, service worker réseau uniquement, aucun CacheStorage/IndexedDB de données, aucun cache géré par le worker, écran hors ligne générique. Logout invalide Auth, efface les cookies et avertit les autres onglets. Les vues sont masquées à la sortie/hors ligne et rechargées lors d’un retour BFCache.

Le [contrat réel pour Claude](ATELIER-ADMIN-CONTRACT.md) décrit les routes, types, actions, permissions, erreurs et états à conserver.

## Migrations locales

Pile source uniquement : `benzart-decor-v1`, API `127.0.0.1:55421`, PostgreSQL `55422`, `SITE_LIVE=false`.

| Migration additive | Résultat / objet |
| --- | --- |
| `202612180004_atelier_orders.sql` | Appliquée via `local:setup`. Accords, commandes, reçus, confirmations, événements, registre d’idempotence privé, RPC, RLS, protections historiques/purge. |
| `202612180005_atelier_bureau.sql` | Appliquée. Vue invoker de commandes et soldes, soumise aux RLS. |
| `202612180006_atelier_transaction_variables.sql` | Appliquée. Qualification des variables locales des transactions, corrigée après le premier essai de RPC. |
| `202612180007_atelier_receipt_totals.sql` | Appliquée. Agrégation SQL des reçus avant création de commande, indépendante de la pagination. |

Les migrations 001/002/003 étaient conservées. `npm run db:types` régénère les types sur la pile locale. Aucune purge n’a été activée pour migrer. La recette de maintenance existante est exécutée uniquement sur les données synthétiques locales ; les tests ciblés de conservation utilisent des transactions annulées.

## Recette et preuves

| Critère | Observation |
| --- | --- |
| Samira dans l’application réelle | Test `atelier-v1.spec.mjs` : recherche → création UI → édition/rechargement → V1 18 000 MAD, acompte 30 % = 5 400 MAD → PDF → envoi déclaré → relance terminée → accord V1 → deux confirmations concurrentes, une commande et un reçu. |
| Argent et livraison | Solde 12 600 MAD vérifié à chaque étape de production, encore 12 600 après livraison ; paiement final explicite de 12 600 → zéro. Échéance inconnue puis retard vérifiés au Bureau. |
| V2 | V2 à 19 000 MAD après commande ; archive V1 relue identique et PDF V1 inchangé en contenu ; accord/commande gardent 18 000 MAD. |
| Concurrence et panne | Tests Node : trois confirmations concurrentes (deux clés/deux employés), un reçu, une commande, un événement ; clés/payloads contradictoires refusés. Trigger de panne synthétique avant la confirmation : aucun reçu/ordre/clé partiel ; réessai identique réussi. |
| Paiement partiel et agrégation | 1 000 MAD partiels : aucune commande ; complément 4 400 + confirmation : commande. Test 1 001 reçus : somme SQL exacte malgré plafond de lecture REST. Zéro/négatif/trop de décimales/doublon/dépassement refusés. |
| Accès et histoire | Anonyme, sans rôle, AAL1, session échue/révoquée refusés en HTTP/RPC/RLS ; écriture directe des tables interdite. Ancien statut/origine/snapshot conservés, aucune conversion implicite. |
| PWA navigateur | Chrome : manifest/scope, absence de CacheStorage/IndexedDB/localStorage privé, passage hors ligne/rechargement sans dossier, déconnexion inter-onglets après hydratation, retour/relaunch vers connexion, ancien jeton refusé. |
| Mobile navigateur | Captures 1440/390/320 ; pas de débordement horizontal de la commande. 11 contrôles visibles et actifs atteints par défilement à 390 et 320, avec point de clic au-dessus de la barre fixe (`mobile-controls.json`). Cela ne vérifie pas les safe areas matérielles. |

Fixture persistante de revue : [dossier Samira](http://127.0.0.1:3000/dashboard/demandes/BD-50FC2EA67E7640/), [commande livrée et soldée](http://127.0.0.1:3000/dashboard/commandes/CMD-03D63DDDDD3E4C/). Le dossier conserve V1 acceptée et V2. Les fichiers `.local/atelier-v1/fixture.json`, `samira-state.json`, `samira-v1.pdf`, `bureau-delivery-balance.png` et `commande-{1440,390,320}.png` restent locaux/ignorés.

Les premières passes ont révélé les variables SQL non qualifiées et des sélecteurs de recette ambigus entre texte de textarea, notes et formulaires de paiement masqués. Les variables ont été corrigées par migration additive ; les recettes ciblent les champs visibles et attendent l’hydratation du second onglet. Une assertion de retour attendait la connexion alors qu’aucune page privée ne précédait le document dans l’historique ; le scénario contient maintenant un vrai retour vers Bureau. Ces tentatives ne sont pas comptées comme réussites.

## Commandes de livraison

| Commande / passe | Résultat observé |
| --- | --- |
| `npm run local:start`, `npm run local:setup` | Réussis, source locale existante conservée. Logs de préparation dans `.local/atelier-v1-setup.log`. |
| Migrations + `npm run db:types` | 30 migrations présentes jusqu’à `202612180007` ; quatre migrations nouvelles appliquées, types régénérés. Logs `atelier-v1-migration*.log`, `atelier-v1-types-final.log`. |
| `npm run build`, `npm run typecheck` | Réussis sur le code final. Logs `.local/atelier-v1-build-final.log`, `atelier-v1-typecheck-final.log`. |
| `npm test` | **50 réussis, 0 échec, 1 ignoré / 51** sur le dernier build. Le test ignoré exige `BENZART_TEST_PROXY`, absent sur ce serveur Next local. Log `atelier-v1-node-final.log`. |
| `npm run test:e2e` — suite entière | 89 scénarios parcourus : **74 réussis, 5 échecs de recettes héritées, 8 ignorés et 2 non exécutés** à cause de leur `beforeAll` en échec. Log `atelier-v1-e2e-full.log`. |
| Rejeu des six fichiers concernés et du parcours V1 | 14 scénarios : 12 réussis, puis les deux dernières assertions héritées corrigées et **2/2 réussies** au dernier rejeu. Logs `atelier-v1-e2e-corrected.log`, `atelier-v1-e2e-final-replay.log`. **81 scénarios distincts applicables validés au total ; aucun échec restant.** |
| `npm run test:capacite` | Profil local court : tous les seuils réussis. 28 clés distinctes = 28 dossiers, 7 réessais, zéro doublon, zéro 429/5xx. p95 : HTML premier accès 1 154 ms ; HTML chaud 24–29 ms à 5/20/50 req/s ; estimation 82 ms ; création staff 176 ms à 1 req/s et 200 ms à 5 req/s. Logs `atelier-v1-capacity.log`, `.local/capacity.json`. |
| `npm run test:restauration` | **Réussi sur une nouvelle cible fraîche** : 31 tables, 79 objets (44 catalogue, 35 inspirations), 79 empreintes identiques, contenu des 5 tables financières identique, relations commerciales/reçus contrôlées, connexion/TOTP et refus Storage direct vérifiés. 24,316 s pour copie et vérification, hors démarrage de la pile. Log `atelier-v1-restoration-final.log`. |
| Relecture HTTP et SQL finale | Bureau, Demandes, Dossier, Commandes et détail en 200, `private, no-store` ; public 410. V1 acceptée 1 800 000 centimes, acompte 540 000 ; une commande/confirmation, deux reçus 540 000 + 1 260 000, livrée et solde zéro. V2 reste à 1 900 000 avec ses propres conditions. Preuve `final-verification.json`. |

Les 8 scénarios navigateur ignorés sont les tests d’audience GA4/Vercel : les deux fournisseurs facultatifs ne sont pas activés dans ce build. Aucune balise n’a été activée pour cette recette. Le profil long de capacité `--complet` n’a pas été lancé. `test:mobile`, mesure de performance de la fiche publique de référence inchangée, n’a pas été rejoué ; le responsive du dashboard et les parcours publics trilingues sont contrôlés par Playwright.

Les recettes héritées ont été ajustées sans rouvrir de chemin métier fermé : ciblage des notes affichées plutôt que textarea masqués, titre visible plutôt que H1 hors ligne masqué, modèle de test à slug isolé, refus de l’ancien acompte par statut et édition explicite du taux par devis après changement des réglages globaux. Pour les seules recettes qui bloquent volontairement les scripts avant hydratation, le service worker est désactivé dans leur contexte Playwright afin que l’interception des requêtes JS fonctionne ; le worker réel reste testé dans le scénario PWA dédié.

La première restauration a terminé la copie et les vérifications de contenu mais a échoué sur une ancienne assertion qui autorisait le téléchargement Storage anonyme du catalogue. La migration existante `202612140001` exige désormais la médiation applicative, même pour les images publiées. Le contrôle a été corrigé pour vérifier la projection publique et le refus du téléchargement direct, puis toute la restauration a été rejouée avec succès sur une **seconde cible fraîche**, sans modifier la politique d’accès ni la source.

Cibles isolées : `.local/atelier-v1-restore/` (55621/55622, première tentative) et `.local/atelier-v1-restore-final/` (55721/55722, réussite). Les deux piles ont été arrêtées après vérification, volumes conservés. La pile source et l’aperçu sur 3000 restent actifs. Aucun worker n’a été démarré dans les cibles.

## Appareils et limites

- iPhone physique / Safari iOS : installation et relance depuis l’écran d’accueil **non exécutées**.
- Android physique / Chrome Android : installation et relance depuis l’écran d’accueil **non exécutées**.
- Chrome Windows et viewports mobiles : contrôles navigateur distincts des appareils physiques. Aucun envoi WhatsApp réel.
- Aucun hébergement, CDN ou quota Vercel de production testé. La recette reste strictement locale.
