# Réconciliation du Bureau et parcours produit · 16 décembre 2026

## État constaté avant modification

Le Bureau Windows résolu est `C:\Users\Mohamed\Desktop`. Les deux dossiers utilisent le dépôt `https://github.com/Medkechad00/benzartdecor.git`.

| Copie | Racine Git / relation | Branche et commit initiaux | Travail local |
| --- | --- | --- | --- |
| Benzart-Decor-Dossier | Dépôt principal, `.git` local | `codex/relecture-contenu-public`, `20aab295fb40c77fdc7e18ce27d44d9bfeb1f418` | Guides, Document, textes et tests modifiés ; GuideFolio et GuideToc nouveaux |
| Benzart-Decor-PR4 | Worktree enregistré, git-dir dans `Dossier/.git/worktrees/Benzart-Decor-PR4` | HEAD détachée `095eb6271315a89efcf9896c47df8d074b65c036` | `next.config.ts` : origine LAN locale ; lockfile : huit marqueurs peer |

Le processus Next.js 20040 lance explicitement le binaire de Dossier sur 127.0.0.1:3000 ; son serveur enfant 14068 et les processus PostCSS chargent aussi Dossier. `/guides/` répond en 200 avec « Les guides de l’atelier ». Aucun serveur PR4 constaté. Ce diagnostic repose sur les commandes des processus et la réponse HTTP, pas sur le nom des dossiers ou leur date.

Remote main et le domaine public servent initialement `d86dc17f02e4186d3f96dc5d138b0d619524f062`, déploiement Vercel `dpl_GaWwHSV9v6WLWHZFZDZ1RbbQKGhD`. Le candidat natif `846fb24` est un ancêtre de main. Dossier possède en plus le travail dashboard `877c0d2` et la revue éditoriale locale. PR4 possède les commits `68d2c56` et `095eb62`, correspondant à la PR #4.

## Intégration et conservation

Branche de travail `codex/reconciliation-product-20261216`, PR #6. Les changements éditoriaux locaux sont enregistrés avant intégration de main. L’historique PR4 est fusionné ; la version plus avancée des guides de Dossier et son dashboard sont conservés. Les corrections PR4 de polices sont reprises. Sa feuille de guides devenue inutilisée est supprimée ; l’origine LAN propre au poste et les marqueurs peer n’ajoutent pas de comportement de production et restent archivés dans un patch.

Les patchs avant modification, l’inventaire et la configuration privée unique de PR4 sont sauvegardés sous `.local/reconciliation-20261216/`, ignoré par Git. Les quatre fichiers de polices PR4 sont identiques aux fichiers Dossier. Les dossiers de skills, captures, SECTIONSIMAGES et les propositions locales uniques de Dossier sont conservés sur place, sans ajout massif au commit. Aucun secret, node_modules ou résultat de compilation ajouté à Git.

## Choix produit

Produit : tables en noyer et résine sur mesure ; photos réelles du catalogue. Voix : textes Benzart existants, prix et erreurs directs. Galerie plus large sur ordinateur, configuration regroupée avec estimation et action ; ordre mobile titre, description, galerie, configuration, prix et suite du parcours. Champagne & Limousines en FR/EN, IBM Plex Sans Arabic en AR ; palette, titres jaunes et navigation conservés.

Une seule action produit : « Discuter de mon projet sur WhatsApp », traduite en EN/AR. C’est le même élément DOM, intégré sur ordinateur et fixe en bas sur mobile. La barre affiche le prix courant et la règle de livraison, renvoie vers l’estimation détaillée et disparaît pendant la saisie et quand le menu modal est ouvert. Réserve d’espace mesurée, safe area, viewport-fit et marges de défilement. Un choix invalide ramène au champ concerné. Le clic ouvre WhatsApp et ne crée aucune demande.

Ville facultative avant estimation ; aucune déduction de pays à partir de la ville. Les règles existantes de finition, dimensions, piètement et pays sont conservées. Le montant est retiré pendant recalcul, erreur ou dimensions invalides. Une demande de confirmation du prix reste possible avec dimensions valides. Message traduit, modèle, sélection, ville fournie, estimation valide et lien canonique ; numéro configuré officiel +212660203060. Devis, PDF et archives restent privés.

## Environnements et validations

Supabase local isolé `benzart-whatsapp-release` : API 56421, PostgreSQL 56422, Mailpit 56424 ; build servi par Dossier sur 3020. Profil `.local/release-supabase.toml` via `BENZART_TEST_SUPABASE_CONFIG`, accès fictifs locaux. La configuration locale Dossier initiale est sauvegardée avant la recette.

Le propriétaire confirme la Preview sur les données de production en lecture seule ; les écritures de recette restent locales. Pas de demande fictive, connexion privée Production ni message WhatsApp réel. Les calculs publics d’estimation et leurs quotas techniques restent le comportement normal du site.

Projet Vercel existant `benzartdecor`, `prj_KF0breOHEJsxqLAeC9i5D0MCgr6C`, équipe `team_NIHfp8BqJOIVS1oSRfsAGv97`, Next.js natif. La protection Vercel des déploiements reste active et SITE_LIVE reste false en Preview / true en Production. Aucun changement de schéma ni de données hébergées.

Build production : compilation, typecheck et 58 pages générées sans erreur, un worker local (`CIRCLE_NODE_TOTAL=2`). `npm test` sur la pile isolée : 36 réussites, aucun échec, un test conditionnel de proxy ignoré. Le test de révocation crée désormais son propre brouillon privé au lieu de dépendre d’un brouillon préexistant. Le contrôle du bundle exclut les secrets ; la recherche de motifs de clés privées dans les fichiers modifiés ne relève rien.

Preview du SHA `4dafceb062962a5923bbdbdf114e93d2ef4ee25f` : `dpl_8pBMjP82QTXBPamETyUYevUEwz45`, READY. Vérification HTTP : protection anonyme, 51 pages publiées en 200, noindex, canoniques cohérentes avec le domaine de Preview, hreflang réciproques, 404, entrée de connexion et refus du média privé. Les liens temporaires et cookies d’accès restent hors Git.

Recette navigateur : 73 scénarios exécutés, 67 réussis au passage complet. Les six autres sont validés par relances ciblées : suspension réseau Windows, deux délais Auth locaux, chargement d’une photo et sauvegarde de guide interrompus ; le dernier attendait l’ancien libellé « Voir le modèle » et l’ancienne classe de la liste des guides. Les assertions utilisent désormais « Voir ce modèle » et les cartes Folio réellement livrées. Passage de relance : 5/6, puis 1/1 après ce second ajustement. Aucun échec restant parmi les 73 scénarios. Pas d’assouplissement des contrôles métier.

Les scénarios couvrent FR/EN/AR, RTL, galerie mobile, estimation, offres et pays, ville sans effet tarifaire, réponses inversées, panne sans prix périmé et clic WhatsApp sans demande créée. Le parcours privé vérifie mot de passe/TOTP, saisie manuelle AR, devis V1/V2, PDF, archive et refus anonyme. PDF arabe rendu avec Poppler et inspecté : texte lié, RTL, montants et frais à zéro lisibles. RLS/Storage et révocation validés par les tests actifs.

Preview : 18 cas fonctionnels supplémentaires sur Chromium (émulation Android, 320/390/820/1440 px) et WebKit (émulation iPhone, 320/390 px), dans les trois langues. Une seule action, lien et message encodés, photos chargées, bar masqué au focus, estimation détaillée visible au-dessus du dock, dernier lien du footer dégagé et retour au champ invalide : conformes. Les liens WhatsApp ouverts sont interceptés. Aucun message envoyé ni écriture métier hébergée. Les captures sont inspectées ; les vrais appareils et Safari iOS physique restent non testés.

Bundle hébergé : 15 scripts, 955 781 octets cumulés sur les pages contrôlées, aucun motif de clé privée/provider. Les secrets locaux sont aussi exclus par le test du bundle complet. Aucun log error/fatal retourné sur la fenêtre Preview contrôlée. Build Vercel : Next.js 16.4.6, 55 routes générées, terminé en 20 s. Avertissement préexistant non bloquant : engines `>=22.12` permet une future montée majeure ; le projet utilise actuellement Node 26.x. Aucun réglage de runtime modifié.

`npm run test:mobile` : LCP médian 1 820 ms (1 820 / 1 796 / 1 848), TTFB 84 / 85 / 83 ms, CLS de 0,026 à 0,037. Chrome 390 × 844, CPU ×4, latence 80 ms et débit 1,6 Mbit/s. Mesure locale, sans garantie sur un appareil physique.

Contrôle performance design-taste sur la fiche Rive, 1440/390 px : zéro FAIL, six WARN. Les avertissements concernent 689 Ko de JavaScript parsé (224 Ko compressés), les deux images Next/Image fill dont les dimensions sont réservées par CSS, et les logos existants non différés. Aucun débordement, requête cassée ou image surdimensionnée ; pas de modification générale du footer pour ces avertissements.

Traces ignorées sous `.local/reconciliation-20261216/` : build-final.log, unit-isolated.log, e2e.log, e2e-retest.log, guide-retest.log, hosted-audit.json, preview-browser.json, hosted-bundle.json, mobile-final.json, captures et rendu PDF. La suppression du cache de développement arrêté a été refusée par le contrôle automatique (« blocked by policy ») ; aucun contournement ni fichier utilisateur supprimé. Après reprise, le disque dispose d’environ 2,3 Go et les validations reprennent. Docker Desktop et le serveur ont été relancés ; les piles locales inutilisées ont été mises en pause sans suppression des volumes pendant la recette.

Tests de capacité/restauration non rejoués : aucun changement de schéma, stockage ou traitement serveur dans cette réconciliation. Pas de connexion avec un compte privé Production. L’identifiant de fusion, le déploiement et le smoke test final sont consignés dans la PR et le compte rendu de livraison, après publication.

Le checker générique design-taste signale 35 règles de page promotionnelle : sections d’une hauteur d’écran, galerie pleine largeur, téléphone interdit, bouton non découpé, absence d’animation imposée, etc. Ces règles ne sont pas déclarées passées : les consignes explicites Benzart (coordonnées officielles, bouton découpé, galerie/configurateur, conservation du site) et le parcours produit priment. Les contrôles fonctionnels et visuels réels restent nécessaires.

## Publication et nettoyage

Rollback de référence pour cette livraison : `dpl_GaWwHSV9v6WLWHZFZDZ1RbbQKGhD`, SHA `d86dc17`. En cas de régression, réaffecter ce déploiement Production via le rollback Vercel, sans modifier la base ni les devis.

PR4 est conservé jusqu’à validation du SHA fusionné sur le domaine public et vérification finale des fichiers uniques. Son retrait éventuel doit passer par `git worktree remove`, après conservation des particularités locales, sans suppression manuelle du répertoire Git partagé.
