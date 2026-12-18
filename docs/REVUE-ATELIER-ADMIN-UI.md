# Benzart Atelier Admin — revue de l’interface

Refonte de l’espace privé sur `claude/project-thread-3xvana`, issue de `a1722fcd9271466fc6852720fbadefca7ead9568`. Locale seulement : ni push, ni déploiement, ni donnée de production. Routes, types, actions serveur, migrations, calculs et droits du [contrat](ATELIER-ADMIN-CONTRACT.md) sont inchangés.

## Direction

Référence visuelle : prototype `0c7832e`. Fond neutre clair, groupes compacts, filets fins, sélection de navigation discrète. Le jaune Benzart désigne l’action principale. Police système, chiffres tabulaires ; IBM Plex Sans Arabic pour l’arabe, BenzartWeb pour la seule signature.

**Écart assumé avec `CLAUDE.md`** : ses règles demandent fonds blancs et polices du projet. La demande de refonte exige explicitement police système et fonds neutres pour l’admin. Elle a donc prévalu, uniquement sous `/dashboard`. Le site public n’est pas touché.

**Nouveaux tokens** (`app/dashboard/desk-base.css`, préfixe `--desk-`) : surfaces, encres, filets, états danger/réussite, rayons 12/10/8, hauteur de contrôle 40 px (44 px sous 1024 px). Ils remplacent les valeurs dispersées des anciennes feuilles `workshop.css` et `atelier.css`, supprimées. Ils sont nécessaires parce que les tokens publics ne couvrent ni fond neutre, ni états d’erreur et de réussite, ni densité d’outil.

## Écrans

| Écran | Ce qui change |
| --- | --- |
| Bureau | Compteurs « à traiter », quatre files distinctes, filtre équipe réel, échec isolé par file avec réessai. |
| Demandes | Recherche et filtres alignés sur Commandes, pagination, états vides expliqués. |
| Nouvelle demande | Numéro, puis contact et projets existants, puis nouveau dossier. Projet distinct à confirmer explicitement. |
| Dossier | Une seule prochaine action, déduite des faits enregistrés. Ouvrir WhatsApp reste à part et n’écrit rien. |
| Devis | Brouillon, finalisé, envoyé, accepté distincts. La V1 acceptée reste signalée quand une V2 existe. |
| Commandes | Production, livraison et solde en tête. Reçus, accord figé et PDF accepté. Paiement séparé de la production. |
| Connexion, activation, Plus | Même système pour Catalogue, Guides, Témoignages, Réglages et conditions commerciales. |

Erreurs : réseau coupé, 401/403 et 409 ont chacun un message et une issue. La saisie est conservée ; la clé d’idempotence aussi, jusqu’à modification du contenu. Une réussite n’apparaît qu’après la réponse du serveur.

Défaut existant corrigé : les heures du détail de commande différaient entre Node et Chrome (19:14 / 20:14) et cassaient l’hydratation. Elles sont maintenant formatées côté serveur seulement, en heure de Casablanca.

## Points pour Codex

1. **Accès refusé et session expirée sont confondus au chargement d’une page.** `staff()` redirige les deux vers la connexion sans motif. L’interface explique les deux cas sur l’écran de connexion. Pour les distinguer, transmettre un motif, par exemple `?motif=session|acces`.
2. **Actions serveur** (devis, guides, ordre, conditions) : si la session expire pendant la saisie, `staff()` redirige et la saisie est perdue. Les écritures par `/api/admin/…` n’ont pas ce problème. Il faudrait renvoyer une erreur 401 typée au lieu de rediriger.
3. **Temps de réponse** : environ 1,8 s par page privée sur ce PC, comme dans l’aperçu d’origine (mesuré sur 3000 et 3100). Sous charge, certaines lectures ont dépassé le délai PostgreSQL (`57014`). À profiler côté RLS et requêtes.

## Vérifications

Build de production du commit livré, servi sur `http://127.0.0.1:3100`, pile Supabase locale.

| Contrôle | Résultat |
| --- | --- |
| `npm run build`, `npm run typecheck` | Réussis. |
| `npm test` | 50 réussis, 0 échec, 1 ignoré sur 51 (exige `BENZART_TEST_PROXY`). |
| `npx playwright test`, 89 scénarios | **79 réussis, 2 échecs, 8 ignorés.** Les 8 ignorés sont les tests GA4/Vercel, fournisseurs non activés. |
| Rejeu des 2 échecs | Réussis (4/4 sur les deux fichiers). Assertions inchangées. |
| Samira, test `atelier-v1` | Dossier, V1, envoi, relance, accord, acompte, commande, livraison, paiement final. 12 600 MAD jusqu’après la livraison, 0 MAD après paiement. La V2 laisse l’accord et la commande intacts. |
| Reprise d’erreur, clavier, barre basse | 36 contrôles sur 36 : réseau coupé, 409, 401, saisie conservée, focus, dernière commande atteignable à 390 et 320 px, cibles d’au moins 44 px. |
| Papier du devis FR/EN/AR | Styles calculés identiques à l’origine ; seule la marge de centrage à l’écran change. |

### Les deux échecs de la suite complète

- `atelier-slice2.spec.mjs:284`, bouton de relance à 390/320 px : course dans le test. Il envoie un coup de molette puis mesure sans attendre la fin du défilement. Mesuré : 47 écarts sur 100 avec la molette, 0 sur 100 sans. Le bouton est bien atteignable. À stabiliser par Codex en attendant la fin du défilement.
- `chez-nos-clients.spec.ts:20`, page publique en français : délai dépassé en attendant une photo stable. Cause non établie. Non reproduit en 9 rejeux ; aucun fichier public n’est modifié par cette branche.

### Non vérifié

Tout a été contrôlé dans Chrome, avec émulation des tailles. Aucun iPhone ni Android physique : installation PWA, zones sûres réelles, clavier tactile et impression sur imprimante restent à essayer. Plusieurs photos du catalogue local manquent (404, aussi sur l’aperçu d’origine).

Données de revue synthétiques ajoutées : [dossier Samira](http://127.0.0.1:3100/dashboard/demandes/BD-E63DF41CEC2545/), [commande à 12 600 MAD](http://127.0.0.1:3100/dashboard/commandes/CMD-588E964D132A41/), [dossier en arabe](http://127.0.0.1:3100/dashboard/demandes/BD-4F89BE8CDC3349/).
