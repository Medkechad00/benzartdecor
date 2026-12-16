# Parcours produit WhatsApp · revue du 16 décembre 2026

## Base et périmètre

Branche `codex/product-whatsapp-release`, PR #5. Base `bddde08bfb0051c5609ecf66345581b868d777f6`, main distant et production constatés au début de la revue. Le candidat `846fb24` est son ancêtre ; main conserve les corrections Vercel, les alertes immédiates et les polices. La PR éditoriale #4 et les modifications du checkout initial restent séparées.

Les fiches tables conservent le configurateur et les règles tarifaires. La ville facultative précède l'estimation et l'unique action WhatsApp. Elle reste en mémoire, sans déterminer l'éligibilité à une offre. Le message traduit inclut la sélection, le montant encore valide, la destination explicite et l'URL canonique. Un recalcul ou un échec retire le montant précédent. Les dimensions invalides bloquent le lien. Le clic ne crée pas de demande et ne prouve aucun envoi.

La saisie manuelle privée propose langue du devis et dimensions. Les devis, PDF et archives restent privés. Correction supplémentaire : le contrôle d'origine utilise Host lorsque Next normalise son URL interne vers localhost ; les hôtes transférés ne sont pas acceptés.

## Environnements

Pile locale distincte `benzart-whatsapp-release`, API 56421, PostgreSQL 56422, Mailpit 56424, site 3020. Profil ignoré `.local/release-supabase.toml`, sélectionné par `BENZART_TEST_SUPABASE_CONFIG`. `npm run local:start` a d'abord rencontré un délai de santé Storage ; le redémarrage avec `--ignore-health-check`, puis `npm run local:setup`, a réussi. Les services ont ensuite été contrôlés sains ; les 23 migrations sont appliquées. Aucun changement de schéma distant.

À la demande du propriétaire, la Preview utilise les données Production déjà configurées. Aucun projet Supabase hébergé de recette créé. Vérifications hébergées en lecture seule, sauf calculs d'estimation et leurs quotas techniques ; aucun message WhatsApp ou e-mail réel envoyé et aucune demande fictive créée en Production.

Projet Vercel existant `benzartdecor`, `prj_KF0breOHEJsxqLAeC9i5D0MCgr6C`. Preview `77abc1a943bbfc787b634c1a39f49f37d2a13c7b` : `dpl_AgWFVrLta8EcnFnaSStpEbfStt5s`, READY, Next.js natif, région iad1. L'accès anonyme mène à la connexion Vercel ; le lien temporaire reste hors Git. Le domaine Production sert encore `bddde08`, déploiement `dpl_7PjD3WGqo4PhmADESFXCbMi6Azzi`, candidat de rollback conservé.

## Vérifications

- `npm ci --ignore-scripts` : aucune vulnérabilité signalée.
- `npm run build` : réussi. Le deuxième passage a terminé avec des avertissements de timeout/cache Supabase sous forte contention locale ; ne pas assimiler ces avertissements à une recette sans réserve. Les deux builds Vercel contrôlés sont READY.
- `npm test` : 36 réussites, aucun échec, un test de proxy désactivé par son garde de plateforme. Exécution séquentielle désormais nécessaire : les tests partagent le worker, Mailpit et la base. La recette d'échec d'e-mail remet seulement sa propre alerte en attente, car l'envoi immédiat existant peut l'avoir déjà traitée.
- Playwright ciblé : réponses d'estimation inversées, attente, panne et absence de prix périmé validées ; connexion mot de passe/TOTP, saisie manuelle AR, finalisation, PDF arabe, relecture de l'archive et refus anonyme validés (2/2).
- Preview : 51 pages du sitemap en 200, canoniques et hreflang réciproques, 404, robots noindex, médias, destination WhatsApp et estimations FR/EN/AR conformes. Aucun problème trouvé. 814 528 octets de JavaScript chargé contrôlés sans motif de clé privée/provider ; le test local de bundle vérifie aussi les valeurs des secrets locaux.
- Numéro public/configuré vérifié : +212660203060. Les liens WhatsApp sont interceptés pendant les tests de clic. Ville avec arabe, esperluette, point d'interrogation et dièse correctement encodée.
- RTL et absence de débordement contrôlés à 320/360/390 px, ainsi que l'ordre ville → prix → action. Les premiers échecs ciblés provenaient d'un nom d'assertion erroné, du mauvais chemin du formulaire privé et du disque plein ; les deux premières causes sont corrigées.

## CTA mobile

Prototype temporaire testé en émulation Android Chromium, FR/EN/AR, 320 et 390 px : un seul lien déplacé, masquage au focus d'un champ, gestion du viewport, safe area et réserve d'espace. La barre occupe 69 px et peut proposer l'action avant que le prix soit visible. Décision : livrer uniquement l'action intégrée, immédiatement après l'estimation. Aucun code sticky conservé. iOS Safari/WebKit et appareils physiques indisponibles.

## Blocage avant fusion

Le disque C: est descendu à zéro octet libre ; une capture a échoué avec ENOSPC. La suppression du seul cache de ce worktree a été refusée par le contrôle automatique (« blocked by policy »). Aucun fichier utilisateur supprimé. Demande de libérer au moins 2 Go en attente.

La suite complète de 73 scénarios a été lancée puis interrompue après trois réussites, faute d'espace. Elle doit être terminée, avec les scénarios ciblés FR/EN/AR rejoués après leurs corrections. Mesures `test:mobile`, contrôle final du build/typecheck et revue des éventuels autres échecs restent à finir. Les tests de capacité/restauration ne sont pas requis pour cette modification sans migration ; ils ne sont pas rejoués.

Ne pas fusionner ni publier ce candidat comme validé avant ces contrôles. Mettre ensuite à jour contre origin/main, finaliser la PR, fusionner selon le workflow du dépôt, déployer le SHA fusionné sur le projet existant et contrôler le domaine. Le réglage Production préexistant `SITE_LIVE=false` maintient noindex ; il n'a pas été modifié. Aucun compte privé Production utilisé ; seuls les accès anonymes/connexion y sont vérifiés. Les essais privés avec écritures restent locaux.
