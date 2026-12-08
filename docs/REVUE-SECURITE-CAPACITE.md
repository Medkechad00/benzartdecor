# Revue locale de sécurité et de capacité

Branche `ui/optimisation`, base `b51e8c2`. Deux piles Supabase Docker distinctes pour la recette et la restauration, avec données fictives et Mailpit. Le build Next.js est lancé sur la boucle locale.

## Seuils fixés pour la mesure

| Série | Échantillon local | p95 maximal | 429 admis |
| --- | ---: | ---: | ---: |
| HTML, premier accès d’un nouveau processus | 4 URL, 2/s | 1 800 ms | 0 |
| HTML chaud | 20 à 5/s, 80 à 20/s, 150 à 50/s | 800 ms | 0 |
| Estimations répétées | 60 à 5/s | 800 ms | 0 |
| Confirmations de fond | 5 à 1/s | 2 000 ms | 0 |
| Confirmations en pointe sur une même adresse | 30 à 5/s | 2 000 ms | 8 |

Chaque série exige au moins une réussite et zéro 5xx, erreur réseau ou autre erreur HTTP. Chaque clé acceptée doit correspondre à une seule ligne PostgreSQL et retourner la même référence au rejeu. La pointe et la série de fond partagent le même quota de 25 nouvelles demandes sur 10 minutes. Le p95 HTML local mesure l’arrivée des en-têtes. Le premier accès conserve les fichiers issus du build.

Le configurateur attend 160 ms après une modification. Un budget de 120 estimations sur deux minutes permet de revoir plusieurs dimensions, finitions et destinations pendant une séance, y compris lorsque plusieurs visiteurs partagent une adresse. Les appels admis et les refus utilisent une fenêtre partagée en base. Un en-tête réseau absent ou invalide utilise une fenêtre commune bornée. La confirmation conserve sa propre lecture fraîche du prix.

## Accès observés dans la pile locale

Dernière migration `202612080002`. Les relevés [avant](../.local/audit-securite/permissions-avant.txt) et [après](../.local/audit-securite/permissions-apres.txt) contiennent 21 policies applicatives et 9 policies Storage, les ACL effectives par table et colonne, les définitions des vues, l’ACL et le `search_path` des fonctions `SECURITY DEFINER`, la délégation de rôles de PostgREST et les quatre configurations Storage. Les vues publiques de guides et de mise en avant restent en lecture seule. Les tables atelier et les écritures vérifient l’appartenance active avec `is_admin()` et le niveau AAL2.

| Profil et ressources | Accès attendu | Observation |
| --- | --- | --- |
| Visiteur · demandes, devis, guides privés, FAQ et réglages internes | Refus | PostgREST refuse les tables privées. Le dashboard redirige et l’API atelier répond 401. |
| Compte ordinaire, membre AAL1 et admin révoqué | Accès public et aucune ligne privée | RLS masque les lignes privées, les mutations sont refusées ou n’affectent aucune ligne. Le dashboard redirige et l’API atelier répond 403 avec la session. Le JWT de l’admin révoqué était encore accepté par Supabase Auth. |
| Admin actif AAL2 | Lecture et mutations métier autorisées | Dashboard 200, suivi des demandes et enregistrement de devis via RPC, modifications des brouillons des guides, de la FAQ et des coordonnées. La réécriture directe d’un devis finalisé et la modification d’un rôle sont refusées. |
| Les cinq profils · Storage | Catalogue publié et photos de guides publiés en lecture publique. Photos de brouillons du catalogue et inspirations rattachées réservées à l’admin actif. | Téléchargement des objets de la fixture conforme. Les transferts et les validations passent par les routes signées du site. Les objets temporaires et témoignages restent privés. Le proxy d’inspiration refuse les sessions sans droits. |
| `benzart_intake` | Quotas et soumission, accès borné au résultat par clé et empreinte | RPC attendues accessibles. Lecture de demandes, devis, brouillons, réglages, file et Storage refusée. |
| `benzart_worker` | Réserver et terminer des tâches, retirer les objets échus autorisés et nettoyer les compteurs | Lecture des colonnes nécessaires de la file et traitement disponibles, sans accès aux demandes, aux téléphones ni aux devis. Retrait des inspirations et temporaires expirés testé. Les objets récents, le catalogue et les RPC d’intake sont refusés. |

### Écarts corrigés

| Ressource et rôle | Attendu | Observé au départ et correction |
| --- | --- | --- |
| FAQ et conditions · visiteur | Lecture des seuls champs destinés au public | Les pages utilisaient `service_role` pour lire le document de gestion. Elles utilisent la vue `published_order_content` avec le client anonyme. Les questions placées et leurs traductions complètes sont projetées par champ. Les brouillons et les métadonnées de gestion restent réservés à l’atelier. |
| Déconnexion · session utilisateur | Révocation de la session par son jeton | La route appelait le client `service_role`. Le client public transmet désormais le jeton de la session à Supabase Auth. |
| Estimation · visiteur | Quota partagé et durée de reprise sur la fenêtre en cours | L’API n’appliquait aucun quota. Deux clients à la même adresse partagent la limite. Deux requêtes sans adresse exploitable partagent une fenêtre de secours. Le premier accès après expiration réussit. |
| Photos · visiteur | Délai adapté au quota ou à la disponibilité du décodeur | Les deux refus annonçaient 600 s. La recette observe 90 s pour une fenêtre de quota à laquelle il reste 90 s, et une consigne de 2 s pour trois traitements refusés pendant l’occupation des deux décodeurs. |
| Compteurs · intake et worker | Retirer les fenêtres échues par lot dans le worker | Le RPC supprimait les anciennes lignes pendant chaque appel. Le test observe trois admissions sur huit appels concurrents pour un quota de trois. Une fenêtre expirée reste en place jusqu’au passage du worker. |
| Recette de capacité | Une série sans réussite échoue | La comparaison de références à vide passait. Une seconde mesure avec le quota des confirmations déjà plein obtient 0 succès, 35 réponses 429, 0 ligne et un code de sortie 1. |

Le client privilégié reste utilisé pour les autorisations de transfert vers `temporaires`, le traitement et l’écriture protégée des objets, ainsi que les deux proxys de photos de témoignage. Le proxy public vérifie la publication et l’appartenance de la photo au récit. Le proxy atelier vérifie la session active après TOTP et l’association à la fiche. Le catalogue, les conditions et les opérations atelier utilisent le rôle public ou le rôle de la session correspondante.

## Mesure locale

Next.js 16.4.6 sur Windows, Node 24 et Supabase Docker. Les deux offres fictives équivalentes reprennent 17 000 MAD livraison comprise pour Rive transparente, et 7 000 MAD avec livraison au Maroc pour Ronde fumée, avec calcul sur devis pour une destination internationale. Les lectures, estimations et écritures ont été exécutées par séries séparées.

| Série | Succès | 429 | 5xx | p95 | Demandes enregistrées |
| --- | ---: | ---: | ---: | ---: | ---: |
| Premier accès HTML | 4/4 | 0 | 0 | **2 520 ms** | 0 |
| HTML chaud à 5/s | 20/20 | 0 | 0 | 286 ms | 0 |
| HTML chaud à 20/s | 80/80 | 0 | 0 | 42 ms | 0 |
| HTML chaud à 50/s | 150/150 | 0 | 0 | 63 ms | 0 |
| Estimations à 5/s | 60/60 | 0 | 0 | 468 ms | 0 |
| Confirmations à 1/s | 5/5 | 0 | 0 | 867 ms | 4 |
| Confirmations à 5/s | 26/30 | 4 | 0 | 255 ms | 21 |

Zéro autre erreur réseau ou HTTP. Les 25 clés acceptées correspondent à 25 demandes distinctes. Six clés rejouées renvoient leur référence initiale. Le premier accès dépasse le seuil de 1 800 ms. Il mesure quatre requêtes sur un processus neuf dont les fichiers pré-rendus sont déjà présents. Les réponses sont marquées `STALE` et le premier lot chaud contient encore des réponses `STALE`. Les deux lots chauds suivants sont `HIT`. Le seuil initial est conservé. [Mesure principale](../.local/audit-securite/capacite.json) · [Contrôle à zéro succès](../.local/audit-securite/capacite-zero.json)

## Reprise et supervision

- **File e-mail.** Une pointe de 16 demandes à 5/s laisse 16 tâches en attente. Le premier passage avec Mailpit arrêté remet six tâches en attente pour environ 30 s. Deux passages simultanés après redémarrage livrent les dix autres. Le passage à échéance livre les six restantes. La file est vide 37,3 s après le début de la pointe et Mailpit contient un message par référence. La coupure locale dure 1,3 s. Pour exercer le journal de dépassement, une tâche fictive est vieillie de 11 min avant le premier passage. [Trace de l’exercice](../.local/audit-securite/file-email.log)
- **Restauration.** Sur une seconde pile migrée à `202612080002`, restauration des données de 22 tables en 25,2 s, avec 13 objets vérifiés par SHA-256 à leurs chemins d’origine. Le catalogue compte dix objets. Inspirations, temporaires et témoignages en comptent un chacun. Les relations de photos ont été vérifiées et la reconnexion de l’admin rétablit AAL2 après TOTP. Le worker est arrêté sur la cible. Ce temps couvre une petite fixture et une archive en mémoire. [Trace de restauration](../.local/audit-securite/restauration.log)

| Signal | Configuration vérifiée en local |
| --- | --- |
| Erreurs | Les erreurs serveur applicatives produisent le journal `benzart_request_failed`. Aucun seuil d’alerte 5xx ni canal de notification n’est configuré sur cette pile. |
| Latence | Les seuils sont évalués par la recette de capacité. Aucun collecteur de p95 ni seuil d’alerte continue n’est configuré en local. |
| File | Le journal `benzart_outbox_overdue` se déclenche à dix minutes et a été observé. Aucun routage externe n’est configuré sur cette pile. |
| Quotas | Limites de requêtes et plafond Storage de 8 Mio appliqués. Les 429 exposent le délai de reprise. Aucune alerte de consommation, de plafond de plan ni de budget n’est configurée sur cette pile locale. |

`vercel.json` déclare un cron par minute pour l’hébergement. La recette appelle directement le worker local. Les valeurs et destinations des alertes hébergées restent à vérifier sur l’environnement de préproduction.

## Vérifications exécutées

- `npm run build` a généré 66 pages avec les fixtures et `npm run typecheck` a réussi dans la copie isolée.
- `node --test --test-concurrency=1 tests/*.test.mjs` a passé les huit tests. L’exercice HTTP a utilisé le serveur local lancé avec `VERCEL=1` et la suite avec `BENZART_TEST_PROXY=true` pour simuler le proxy. Les deux tests de droits et de projection ont été rejoués avec contrôle de la déconnexion Auth. [Intégration](../.local/audit-securite/integration.log) · [Matrice finale](../.local/audit-securite/droits-apres.log)
- `npm run test:e2e -- tests/browser/order-content.spec.mjs tests/browser/guides-dashboard.spec.mjs tests/browser/devis-dashboard.spec.mjs` a passé six scénarios. Le rendu FR/EN/AR, les placements FAQ, les traductions incomplètes, les aperçus privés et les devis finalisés sont couverts. `BENZART_TEST_SITE_URL` pointait vers le port local 3034. [Résultats Playwright](../.local/audit-securite/navigateur.log)

## Limites avant campagne

Rejouer sur la préproduction protégée avec ses connexions et quotas réels. Mesurer le cache CDN froid, les séries longues et dix photos proches de 8 Mio. Vérifier l’adresse fournie par le proxy, les cas de NAT et le comportement des fenêtres entre instances. Exercer une indisponibilité prolongée du fournisseur d’e-mail, la reprise des baux et la déduplication côté fournisseur. Vérifier le cron et router les signaux 5xx, latence, file, stockage et coûts vers un canal indépendant. Exercer la restauration d’une sauvegarde hors site avec les réglages et le chiffrement de la préproduction.
