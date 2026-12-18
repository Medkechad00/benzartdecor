# Benzart Atelier — préparation de release

## Baseline vérifiée avant modification

- Checkout : `C:/Users/Mohamed/Desktop/Benzart-Decor-Dossier`, branche `codex/atelier-admin-release`.
- Backend : `a1722fcd9271466fc6852720fbadefca7ead9568` ; implémentation `a3220d12181e1cfc7816531cee7f8845c7c17687`.
- Refonte approuvée : `eb5293e5ef0fb5c8ce076030b77c27f3e8166b56`, comprenant `fe0a651` et la correction responsive `94f58be`. Descend directement du backend ; intégration par fast-forward, aucun conflit.
- Worktree Claude source : `.claude/worktrees/beautiful-bassi-828471`, branche `claude/project-thread-3xvana`, fichiers suivis propres. Les autres worktrees et fichiers non suivis initiaux sont conservés.
- `npm run build` réussi ; build natif servi sur `http://127.0.0.1:3120/dashboard/`. Lecture réelle Supabase locale, HTTP 200, titre Bureau, aucune erreur JavaScript. Police de baseline : `AtelierArabic, system-ui, -apple-system, Segoe UI, sans-serif`.
- Captures avant changements : `.local/atelier-release/baseline/bureau-1440.png` et `connexion-1440.png`, inspectées. Composition conservée pour la suite.

## Cibles constatées

- Vercel : projet `benzartdecor`, `prj_KF0breOHEJsxqLAeC9i5D0MCgr6C`, équipe `team_NIHfp8BqJOIVS1oSRfsAGv97`.
- Release existante : `dpl_GmbCof7KN4S1XqxKjY1aEfkwPYGt`, commit `89a6836320797aa51b55ab7fc561b6e8de215d43` ; domaines `benzartdecor.com` et `www.benzartdecor.com`.
- Supabase actuellement utilisé en production : `payfkahfedzyojexgbck` (nom historique `benzart-preprod`). Les variables Preview héritent aussi de cette cible : une surcharge isolée est indispensable avant le déploiement de recette.
- Projet de recette existant distinct : `umnzfuvpyabrudypknxb` (nom historique `benzart-cloudflare-recette`). Aucune réinitialisation de ses données n’est autorisée par cette release.
- Le responsable de gestion d’équipe et le compte de vérification production sont ceux désignés explicitement par Mohamed dans cette conversation. Leur UUID doit être résolu et vérifié côté Auth ; aucun e-mail personnel ou secret n’est figé dans une migration.

Les résultats, migrations et références finales seront complétés après la recette et le déploiement.
