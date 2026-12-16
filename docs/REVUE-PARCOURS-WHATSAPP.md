# Parcours produit WhatsApp · revue du 16 décembre 2026

## Base et périmètre

Branche `codex/product-whatsapp-release`, PR #5. Base `bddde08bfb0051c5609ecf66345581b868d777f6`, main distant et production constatés au début de la revue. Le candidat `846fb24` est son ancêtre ; main conserve les corrections Vercel, les alertes immédiates et les polices. La PR éditoriale #4 et les modifications du checkout initial restent séparées.

Les fiches tables conservent le configurateur et les règles tarifaires. La ville facultative précède l'estimation et l'unique action WhatsApp. Elle reste en mémoire, sans déterminer l'éligibilité à une offre. Le message traduit inclut la sélection, le montant encore valide, la destination explicite et l'URL canonique. Un recalcul ou un échec retire le montant précédent. Les dimensions invalides bloquent le lien. Le clic ne crée pas de demande et ne prouve aucun envoi.

La saisie manuelle privée propose langue du devis et dimensions. Les devis, PDF et archives restent privés. Correction supplémentaire : le contrôle d'origine utilise Host lorsque Next normalise son URL interne vers localhost ; les hôtes transférés ne sont pas acceptés.

## Environnements

Pile locale distincte `benzart-whatsapp-release`, API 56421, PostgreSQL 56422, Mailpit 56424, site 3020. Profil ignoré `.local/release-supabase.toml`, sélectionné par `BENZART_TEST_SUPABASE_CONFIG`. `npm run local:start` a d'abord rencontré un délai de santé Storage ; le redémarrage avec `--ignore-health-check`, puis `npm run local:setup`, a réussi. Les services ont ensuite été contrôlés sains ; les 23 migrations sont appliquées. Aucun changement de schéma distant.

À la demande du propriétaire, la Preview utilise les données Production déjà configurées. Aucun projet Supabase hébergé de recette créé. Vérifications hébergées en lecture seule, sauf calculs d'estimation et leurs quotas techniques ; aucun message WhatsApp ou e-mail réel envoyé et aucune demande fictive créée en Production.

Projet Vercel existant `benzartdecor`, `prj_KF0breOHEJsxqLAeC9i5D0MCgr6C`. Preview du code final `97713ecd52aa839f859ec06348ba951e9afd75ce` : `dpl_4CBJjrbuoXePpDD5fLMWsBeFjtNw`, READY, Next.js natif, région iad1. L'accès anonyme mène à la connexion Vercel ; le lien temporaire reste hors Git. Le déploiement Production précédent `dpl_7PjD3WGqo4PhmADESFXCbMi6Azzi` (`bddde08`) est conservé comme candidat de rollback. Aucune migration ajoutée ; aucun changement des données hébergées.

## Vérifications

- `npm ci --ignore-scripts` : aucune vulnérabilité signalée.
- `npm run build` et `npm run typecheck` : réussis. Des passages initiaux ont signalé des timeouts de pool Supabase pendant la contention locale. Le passage de livraison limite les workers locaux avec `CIRCLE_NODE_TOTAL=2`, sans modifier la configuration déployée. Les builds Vercel contrôlés sont READY.
- `npm test` : 36 réussites, aucun échec, un test de proxy désactivé par son garde de plateforme. Exécution séquentielle désormais nécessaire : les tests partagent le worker, Mailpit et la base. La recette d'échec d'e-mail remet seulement sa propre alerte en attente, car l'envoi immédiat existant peut l'avoir déjà traitée.
- `npm run test:e2e` : 73 scénarios exécutés, 63 réussites au premier passage. Neuf attentes/sélecteurs de recette corrigés et rejoués avec succès (9/9) : identification par UUID plutôt que nom, attente des images différées, attente de la langue après navigation, vérification du brouillon créé par le test et alignement du parcours catalogue sur l'API conservée. Le scénario d'offres AR interrompu pendant un ralentissement a réussi seul, sans changement d'assertion (1/1). Tous les 73 scénarios sont ainsi validés après les relances ciblées.
- Les cinq nouveaux scénarios WhatsApp passent : FR/EN/AR, destination, ville, clavier, dimensions invalides, réponses d'estimation inversées, attente, panne et absence de prix périmé. Connexion mot de passe/TOTP, saisie manuelle AR, finalisation, PDF arabe, relecture d'archive et refus anonyme validés. Brouillons partagés, conflits, V1/V2 et frais inconnus/à zéro couverts par les tests existants. PDF arabe rendu et inspecté avec `pdftoppm` : texte lié, RTL et montants lisibles.
- Preview : 51 pages du sitemap en 200, canoniques et hreflang réciproques, 404, robots noindex, médias, destination WhatsApp et estimations FR/EN/AR conformes. Aucun problème trouvé. 814 528 octets de JavaScript chargé contrôlés sans motif de clé privée/provider ; le test local de bundle vérifie aussi les valeurs des secrets locaux. Aucun log error/fatal retourné pour la Preview contrôlée sur la fenêtre de 15 minutes.
- Numéro public/configuré vérifié : +212660203060. Les liens WhatsApp sont interceptés pendant les tests de clic. Ville avec arabe, esperluette, point d'interrogation et dièse correctement encodée.
- RTL et absence de débordement contrôlés à 320/360/390 px, ainsi que l'ordre ville → prix → action. Les premiers échecs ciblés provenaient d'un nom d'assertion erroné, du mauvais chemin du formulaire privé et du disque plein ; les deux premières causes sont corrigées.
- `npm run test:mobile` : LCP médian **1 412 ms**, essais 1 380 / 1 672 / 1 412 ms, TTFB 83 / 84 / 83 ms, CLS environ 0,0012. Chrome, 390 × 844, CPU ×4, latence 80 ms, débit descendant 1,6 Mbit/s. Mesure locale, sans garantie de performance sur tous les appareils.
- Traces ignorées : `.local/unit.log`, `.local/e2e-final.log`, `.local/e2e-retest.log`, `.local/offer-ar.log`, `.local/mobile.json`, `.local/hosted-audit.json`, `.local/sticky-decision.json`. Captures/PDF dans `test-results/`, `.local/retest-results/`, `.local/editorial-audit/` et `docs/recette/ui-public/after/`. Aucun secret ni lien de partage temporaire commité. Secrets GitHub requis `SITE_URL` et `CRON_SECRET` présents (noms seuls contrôlés).

## CTA mobile

Prototype temporaire testé en émulation Android Chromium, FR/EN/AR, 320 et 390 px : un seul lien déplacé, masquage au focus d'un champ, gestion du viewport, safe area et réserve d'espace. La barre occupe 69 px et peut proposer l'action avant que le prix soit visible. Décision : livrer uniquement l'action intégrée, immédiatement après l'estimation. Aucun code sticky conservé. iOS Safari/WebKit et appareils physiques indisponibles.

## Incident résolu et limites de la revue

Le disque C: est descendu à zéro octet libre ; une capture a échoué avec ENOSPC. La suppression du seul cache de ce worktree a été refusée par le contrôle automatique (« blocked by policy »). Aucun fichier utilisateur supprimé. Mohamed a libéré l'espace ; les contrôles ont repris avec environ 1,5 Go disponibles.

Un premier passage interrompu après trois réussites n'est pas compté comme validation. Le passage complet et les relances ci-dessus le remplacent. Le test de proxy conditionnel, les appareils physiques/iOS, les tests de capacité et de restauration ne sont pas rejoués. Aucun compte privé Production utilisé ; les essais privés avec écritures restent locaux. La connexion anonyme Production et les refus d'accès y sont contrôlés sans créer de demande.

La publication utilise le SHA fusionné de la PR #5, après vérification de main distant. Le réglage Production préexistant `SITE_LIVE=false` maintenait noindex et le marquage des devis de démonstration ; le lancement demandé active `SITE_LIVE=true` en Production seulement. La Preview reste à `false`, protégée et désindexée. Le résultat de déploiement, le SHA fusionné et le smoke test final sont consignés dans la PR et la livraison. En cas de régression, réaffecter le déploiement Production précédent avec la procédure de rollback Vercel ; préserver les données et les devis.
