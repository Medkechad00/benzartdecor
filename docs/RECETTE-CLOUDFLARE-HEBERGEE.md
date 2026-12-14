# Recette Workers Free — 14 décembre 2026

## Périmètre

URL réelle : https://benzart-cloudflare-recette.benzartdecor.workers.dev. Un seul Worker full-stack OpenNext, assets issus du même build, binding Images réel. Supabase Auth/PostgreSQL/Storage : projet Free distinct `umnzfuvpyabrudypknxb`. Données exclusivement fictives, `SITE_LIVE=false`, noindex, cron et purge désactivés. Aucun changement de DNS, de `main`, du Netlify publié ou du projet Supabase Live.

Premier candidat hébergé : `ce54a9177ff3147f099389dcc87d3d201bd86931`. Build Next et transformation OpenNext complets sur le poste Windows, puis upload réel par Wrangler ; aucun build Linux Workers Builds n'est revendiqué. Déploiement initial : 8 527,69 KiB brut, 1 712,20 KiB gzip, démarrage 123 ms. Les six secrets runtime sont présents séparément des variables de build. La page de plan affiche Free et l'API abonnements reste vide. Aucun plan payant, R2, KV, D1 ni second Worker n'a été activé.

## Contrôles hébergés du premier candidat

Sept groupes sur huit passent : HTTPS/noindex/métadonnées FR/EN/AR ; quatre nouveaux contenus dans les trois langues, RTL, polices et retour guide vers modèle ; connexion atelier par mot de passe et TOTP ; upload JPEG réellement réencodé WebP avec métadonnées retirées via Images ; fichiers invalides/format interdit/limite 8 Mio refusés ; estimation arabe → demande fictive avec inspiration privée → PDF arabe ; déconnexion et révocation du jeton atelier. Le PDF hébergé a été rendu et inspecté visuellement : une page A4, texte arabe lisible, RTL et montants alignés.

Échec bloquant : une photo publiée puis retirée restait accessible par le CDN Storage. Le statut `retire` en base et le HIT/200 direct Storage ont été vérifiés. La correction ajoute une autorisation fraîche avant lecture/crop, des réponses sans cache partagé et la migration `202612140001_server_media_reads`. Voir le protocole et les exigences de rollback dans [la migration](MIGRATION-CLOUDFLARE.md). La nouvelle recette doit rejouer le cycle complet, y compris l'optimiseur et les téléchargements directs avec JWT client.

Quotas hébergés : quatre requêtes bornées, identité Cloudflare effective distincte de `unknown`, en-têtes génériques et en-tête interne forgé ignorés, 429 avec `Retry-After: 10`, réponse sans cache et reprise après expiration. Seul le compteur de cette recette a été temporairement préparé puis restauré. Aucun test de charge sur le Live.

## Blocage Workers Free

L'inventaire hébergé contient **69 URL**, contre 54 localement : cinq modèles fictifs publiés supplémentaires, chacun en FR/EN/AR, expliquent les 15 URL supplémentaires. Le premier passage retourne 53 réponses 200 et 16 réponses 503. Des requêtes diagnostiques suivantes reproduisent aussi des 500. Les traces filtrées confirment `outcome=exceededCpu` et `Worker exceeded CPU time limit` ; d'autres rendus réussis consomment 62–139 ms. Ces réussites occasionnelles ne prouvent pas le respect des 10 ms Free. Aucun dépassement mémoire n'est observé dans cet échantillon ; cela ne constitue pas un test de charge ni une mesure exhaustive de mémoire.

Une erreur de promesse partagée entre requêtes est aussi observée après annulation. Elle correspond au défaut Next/OpenNext décrit dans [l'issue 1550](https://github.com/opennextjs/opennextjs-cloudflare/issues/1550). Désactiver le contrôle du contexte des promesses ne résout pas le budget CPU et risquerait de masquer le défaut. Aucun patch des modules Next verrouillés ni assouplissement de ce contrôle n'est appliqué.

La [documentation des limites Cloudflare](https://developers.cloudflare.com/workers/platform/limits/) fixe Free à 10 ms CPU/requête, 128 MiB par isolate et 3 MiB gzip par Worker. Le bundle passe la limite de taille ; le runtime complet n'est pas validé sur Free. La [recommandation OpenNext](https://opennext.js.org/cloudflare/perf) de cache Static Assets est réservée au SSG sans revalidation ; l'application gère publication/retrait et invalidations depuis l'atelier. L'activer en lecture seule risquerait de figer les contenus. Le découpage en plusieurs Workers ne correspond pas à la cible demandée.

Réévaluation de vinext avant tout changement d'adaptateur : version npm `1.4.8`, Node >=22 et React 19.3.1 compatibles avec les versions verrouillées, mais nouvelles dépendances Vite 8/RSC et sémantiques différentes. La [documentation vinext](https://github.com/cloudflare/vinext/blob/main/README.md) demande de vérifier l'application et signale des écarts App Router, cache et fontes locales. Aucun benchmark CPU hébergé Benzart sous vinext n'est disponible ; ses mesures de build ne garantissent pas un runtime inférieur à 10 ms. Aucun remplacement d'adaptateur ou nouveau lockfile n'est introduit sans preuve applicative.

## Conditions avant bascule

La recette accessible ne vaut pas validation de migration. Résoudre le budget CPU et la stabilité sur le plan retenu, rejouer l'inventaire et les parcours hébergés sans erreur, puis obtenir l'accord de bascule. Toute activation payante exige une décision du propriétaire. L'indexation reste une décision séparée.

Resend n'est pas testé : aucune clé/boîte de test autorisée. Aucun e-mail de production envoyé. Les alertes restent désactivées ; ne préparer qu'un ordonnanceur au cutover, purge toujours désactivée. Les sauvegardes, la migration Live, le domaine canonique et la répétition du rollback Netlify restent des étapes de bascule futures, après validation de recette. Les brouillons commerciaux, Rive transparente et offres existantes ne sont pas transférés depuis la base fictive.
