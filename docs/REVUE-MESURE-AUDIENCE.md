# Mesure d’audience et crédit du footer · 17 décembre 2026

Branche `codex/audience-consent-footer`, issue de main `b4d6efa`. Le composant existant PublicMeasure et son emplacement dans le footer public sont conservés. Aucune CMP supplémentaire, dépendance, migration ou modification des réglages hébergés. La validation locale ci-dessous précède la publication autorisée ; le SHA fusionné et la vérification live sont consignés dans la livraison et la PR.

## Publication

Avant publication : main distant `b4d6efae2f40a3d86d7d54721f58930c94cdf724`, également servi par `benzartdecor.com`. Projet existant `benzartdecor` (`prj_KF0breOHEJsxqLAeC9i5D0MCgr6C`), équipe `team_NIHfp8BqJOIVS1oSRfsAGv97`. Référence de rollback : `dpl_GNB62TAb9Lnd3Tr8Kntn7PGDfZxT`. Le déploiement doit construire le commit Git fusionné avec les variables Production existantes ; aucun artefact local de recette n'est envoyé. Les contrôles hébergés interceptent les collectes analytics et les liens WhatsApp. Aucune écriture de recette dans Supabase Production.

La PR #7 a été fusionnée au SHA `d5ff65f9d16bc4bca9d011b7755338fc2176e0fa`, déployé automatiquement en Production (`dpl_5sRboh5RAv62P9i3SAne7w3WNmLC`). La Preview protégée a validé six pages, les canoniques, le crédit, la connexion et le refus des médias privés. Ses flags analytics sont réservés à la Production : ils sont conservés, et aucune variable temporaire n'a été créée. Les six cas mobiles live et le retrait inter-onglets ont réussi.

Le contrôle avec le véritable identifiant GA de Production a ensuite détecté une collecte initiale dont `dl` conservait le paramètre fictif `phone=private`, malgré le nettoyage de la configuration par identifiant. Cette collecte a été interceptée. Un essai isolé dans le navigateur a validé le correctif : définir globalement `page_location`, `page_referrer` et `send_page_view` avant `gtag("js")`, puis les actualiser à la navigation. Ce complément est intégré dans une PR corrective ; le résultat final est consigné dans la livraison. La vérification attend aussi l'hydratation du configurateur avant de cliquer les préférences après une navigation complète.

## Comportement livré

Un seul bandeau FR/EN/AR explique l’utilité facultative de la mesure d’audience. Accepter et Refuser ont les mêmes dimensions, couleurs et poids visuel ; leurs noms accessibles désignent la mesure d’audience. Le choix existant `localStorage["bd-measure"]` reste `oui` ou `non`, partagé entre langues. Ouvrir les préférences du footer conserve le choix jusqu’à la décision du visiteur.

Le refus bloque les deux transports. Le retrait bloque immédiatement les événements personnalisés, désactive GA4, retire ses cookies accessibles, puis recharge le document pour arrêter les SDK chargés. Un garde installé avant GA4 relit aussi le choix avant les appels `fetch` et `sendBeacon` vers ses seuls endpoints Google Analytics `/collect`, `/g/collect` et `/j/collect`. Il empêche ainsi un ancien lot de partir au déchargement, même si le SDK ne revérifie pas `ga-disable`. Les requêtes de l’application gardent leur transport d’origine. Le filtre Vercel relit le choix au moment de chaque événement, y compris automatique. Un changement depuis un autre onglet est appliqué. Si l’écriture du stockage échoue, le choix est gardé en mémoire, l’ancienne acceptation est retirée si possible et le rechargement automatique est évité.

La mesure reste soumise aux flags existants NEXT_PUBLIC_GA_ID et NEXT_PUBLIC_VERCEL_ANALYTICS : aucun SDK facultatif n’est activé par défaut. Les paramètres publicitaires GA sont refusés et les paramètres d’URL restent exclus de la mesure. Le stockage fonctionnel de configuration et d’origine de visite reste distinct.

Le bandeau est placé au-dessus du CTA produit existant. Sa hauteur et celle du CTA réservent l’espace de défilement ; les marges physiques de safe area sont adaptées au RTL. Les cibles font au moins 44 px. Le focus des préférences rejoint le premier choix. La saisie masque temporairement les panneaux mobiles ; le menu modal les masque aussi. Le nom latin Benzart Decor reste isolé et entier en arabe.

Le crédit FR/EN/AR affiche **Mohamed Elkechchad**, lien `https://wa.me/212679310770`. Le WhatsApp atelier configuré et les CTA produit/contact sont conservés, notamment `212660203060` dans les fiches contrôlées.

## Vérification réseau : ce qui est établi

| Situation | GA4 | Vercel Analytics |
| --- | --- | --- |
| Première visite sans choix | Aucun tag, aucun événement | Aucun tag, aucun événement |
| Refus, rechargement et changement de langue | Aucun chargement ni collecte | Aucun chargement ni collecte |
| Acceptation explicite | `/gtag/js`, puis `/g/collect` avec `page_view` ; `view_item` observé pendant le parcours | `/_vercel/insights/script.js`, puis `/view` et `/event` (`view_item`) |
| Acceptation enregistrée, rechargement ou changement de langue | Choix réutilisé, mesure active, pas de nouveau bandeau | Même comportement |
| Retrait après chargement | `ga-disable` actif avant déchargement ; les transports GA4 sont gardés contre les lots différés, ainsi que la sonde de l’ancien SDK | Le filtre bloque la sonde de l’ancien SDK ; plus de requête |
| Après retrait, rechargement et autre onglet | Choix `non`, aucun nouveau SDK ni événement | Même comportement |

La recette charge les véritables SDK téléchargés depuis leurs sources publiques, avec un identifiant synthétique `G-CONSENTQA`. Les requêtes de collecte sont **interceptées localement avec réponse 204** : aucune vue de test n’est livrée aux comptes de production. L’émulation réseau utilise un profil de visiteur, car le SDK Vercel ignore les navigateurs d’automatisation. Les données du rapport réseau ne contiennent pas les identifiants de session des collecteurs.

Trois niveaux restent distincts : chargement du tag, tentative HTTP de collecte, puis réception et enregistrement dans la propriété. Les deux premiers sont vérifiés dans cette recette ; **GA4 Realtime et la réception réelle Vercel ne sont pas confirmés**. Le chargement observé auparavant ne permet pas, à lui seul, d’expliquer ou de résoudre le zéro affiché dans Realtime. L’identifiant public trouvé dans les scripts du site live lors de la lecture seule est `G-38W9C0MMKR` ; il n’a pas été modifié. Une vérification réelle nécessite la propriété GA4 correspondante et des requêtes non interceptées.

Références techniques : [désactivation GA4](https://developers.google.com/tag-platform/security/guides/privacy), [filtrage Vercel beforeSend](https://vercel.com/docs/analytics/package), [vérification d’une installation GA4](https://developers.google.com/analytics/devguides/collection/ga4/troubleshoot).

## Contrôles exécutés

- Typecheck et build de production : réussis, y compris après le garde GA4. Le dernier build génère 61 pages avec les fixtures locales et conserve les corrections RTL.
- Tests Node : la première passe donne **40 réussites et un test de proxy conditionnel ignoré**. Après le garde GA4, les **cinq tests de consentement passent** ; la passe complète donne 40 réussites, un échec Auth `Database error querying schema` au premier appel après redémarrage SQL et un test ignoré. Le test d’accès réussit en relance ciblée : **41 tests actifs uniques validés après relance, un ignoré**. Le premier échec reste conservé dans les traces.
- Chromium : **15 scénarios uniques validés après relance ciblée**. Les huit nouveaux couvrent première visite, acceptation, refus, rechargement, langue, retrait, autre onglet, clavier, CTA et crédit. Les autres contrôlent le parcours privé existant, le HTML/métadonnées/navigation, WhatsApp trilingue, les réponses d’estimation inversées et les pannes sans prix périmé. Un délai local de route.fetch a réussi lors de la relance.
- Avant le garde de transport, une relance Chromium valide **9/9** : les huit cas de consentement et le recalcul en échec précédemment retardé. **Après le garde GA4, la passe complète de consentement valide 8/8** : FR/EN/AR à 320/390 px sans débordement, masquage pendant la saisie, boutons équivalents, prix consultable au-dessus du bandeau et CTA accessible avant toute décision ainsi qu’après refus. Les événements différés et les sondes sont bloqués après le retrait, y compris inter-onglets. Tous les clics WhatsApp sont interceptés ; aucun message réel envoyé.
- WebKit : avant le garde GA4, les six cas FR/EN/AR à 320/390 px et le retrait inter-onglets ont réussi (**7/8**), tandis que le scénario de retrait a révélé l'envoi différé décrit plus bas. Le masquage pendant la saisie a aussi réussi en FR 320 et EN 320. **Après le correctif, le scénario ciblé de retrait réussit (1/1)** : chargement des deux SDK après acceptation, langues, rechargement, sonde des anciens SDK et aucun appel de collecte après `non`. La première tentative sur ce build a expiré avant d'atteindre la page ; le délai de navigation WebKit est ensuite passé à 60 s. Une nouvelle grille globale n'a pas été stabilisée : environ 200 à 250 Mo de RAM libre, délais SQL locaux et chargements expirés. Ces tentatives interrompues ne sont pas comptées comme une passe globale réussie. Aucun iPhone ou Android physique n'a été utilisé.

Environnement : Supabase local isolé benzart-whatsapp-release, API 56421, site 3020. Les credentials de cette pile sont sélectionnés par BENZART_TEST_ACCESS_FILE ; le chemin `.local/access.json` reste le défaut des tests habituels. Aucun secret n’est ajouté à Git. Les comptes et `.env.local` du dossier principal ne sont pas remplacés. Après recette, le serveur 3020 est arrêté, les 18 conteneurs temporairement suspendus sont rétablis, puis Docker Desktop est arrêté pour retrouver son état initial. Aucun volume ni fichier local unique n'est supprimé.

Le premier appel du build via --env-file a été refusé par le worker Next.js ; l’environnement est ensuite passé au processus enfant, sans ce flag. Les premiers tests Node utilisaient les credentials de l’autre pile locale ; le chemin explicite a résolu ces trois refus de connexion. Une première sonde de test retenait le rechargement pendant le retrait ; elle est remplacée par une sonde beforeunload qui laisse la navigation se terminer.

Des tentatives WebKit ont révélé un défaut réel : un ancien `view_item` mis en lot partait après `non`, alors que `ga-disable` bloquait la nouvelle sonde. L’instrumentation du `fetch` dans le navigateur, horodatée avec le choix enregistré, a confirmé l’envoi environ 800 ms après le retrait. Le garde des transports GA4 a été ajouté pour corriger ce cas ; le cinquième test unitaire vérifie aussi des transports capturés avant le retrait et le maintien des requêtes d’estimation. Les relances après cette correction sont distinguées ci-dessus des passages antérieurs. La base locale a été redémarrée sans suppression de données après les délais SQL ; une lecture SQL du catalogue a de nouveau répondu. Les passages en échec ou interrompus ne sont pas présentés comme validations réussies.

Traces ignorées : `.local/audience-measurement/` (build-transport-gate.log, unit-transport-gate.log, unit-access-retest.log, chromium-gate-final.log, webkit-gate-retest.log, network-final-chromium.json, network-final-webkit.json, network-timing-*.json et captures). Les traces antérieures sont conservées. La réception dans les rapports fournisseurs et les appareils physiques ne sont pas testés.

## Fichiers modifiés

| Fichier | Changement |
| --- | --- |
| components/PublicClient.tsx | PublicMeasure existant, choix, préférences, arrêt et bandeau |
| lib/audience-consent.ts | Lecture/écriture du choix, filtre Vercel et garde des lots GA4 |
| lib/web.ts | Vérification du choix avant chaque événement personnalisé |
| components/ProductAction.tsx | Exposition de la hauteur visible du CTA, sans action supplémentaire |
| app/globals.css | Bandeau compact, cibles équivalentes, focus, safe area et espace réservé |
| lib/words.ts | Textes et noms accessibles FR/EN/AR |
| components/component-review/FooterReview.tsx | Nom et lien du crédit uniquement |
| lib/component-review-copy.json | Crédit localisé dans les trois langues |
| tests/audience-consent.test.mjs | Cinq tests du stockage et des gardes, dont les transports GA4 déjà capturés par le SDK |
| tests/browser/audience-measurement.spec.mjs | Huit scénarios avec SDK réels et collecte interceptée |
| tests/browser/parcours.spec.mjs | Accord explicite dans la fixture existante d’événements |
| tests/local.mjs | Chemin optionnel des credentials de recette isolée |
| AGENTS.md | Règle durable de consentement et de non-recouvrement |
| docs/REVUE-MESURE-AUDIENCE.md | Ce rapport |
