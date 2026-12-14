# Pilote statique Workers Free

Périmètre autorisé : Ronde fumée et le guide devis, dans les trois langues, sur la recette existante. Le code reprend `36c7ec4` avec son bilan documentaire local. Aucun push ni bascule Live dans ce pilote.

Le build Next produit les HTML et payloads RSC publics ; après succès d'OpenNext, `prepare-static-pilot.mjs` copie seulement les six routes autorisées vers ASSETS et génère leur manifeste SHA-256. Une publication absente du pré-rendu devient une réponse 404 explicite, sans repli vers SSR. Le build suivant remplace ensemble manifeste et assets. Un build échoué ne doit pas être déployé.

`static-pilot.mjs` sélectionne ces assets avant le handler Next. Le Worker est encore invoqué pour cet aiguillage léger : la preuve attendue est **absence de rendu Next**, pas absence de toute invocation Worker. Le corps reçu doit correspondre au SHA-256 du fichier HTML construit ; les en-têtes `X-Benzart-Render`, `X-Benzart-Snapshot` et `X-Benzart-Asset-SHA256` permettent la vérification. Les liens publics sont des ancres HTML. Le payload RSC complet est également empaqueté ; le pilote ne généralise pas la navigation segmentée Next au catalogue.

Les en-têtes de sécurité et de désindexation proviennent du build Next. Les réponses du pilote sont `private, no-store`, y compris avec cookie, et ne créent pas de cache public de session. Leur HTML contient uniquement le snapshot public anonyme. Les contrôles frais de publication des médias, Auth/TOTP, devis et opérations atelier restent sur leurs routes actuelles. Retirer un média en base doit le rendre inaccessible avant même la reconstruction du HTML qui le référençait.

Commandes : `node .local/cloudflare/run-hosted-private.mjs scripts/cloudflare.mjs build`, puis typecheck, tests ciblés, dry-run et audit. Le déploiement de recette autorisé avant push utilise le précontrôle privé existant, sans assouplir le script normal exigeant un SHA GitHub. Aucun secret dans ce document ou la configuration versionnée. Les preuves détaillées restent dans `.local/cloudflare/static-pilot/` ; bilan à compléter après vérification hébergée.
