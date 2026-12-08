# Migration full-stack · première étape

## Accueil standard et publication

L’accueil reprend la version validée en français, anglais et arabe. La navigation, le footer, le hero, les collections, l’atelier, les étapes de commande, les guides et les FAQ utilisent les composants déjà validés. `BENZART_COMPONENT_REVIEW` ne détermine plus le rendu de l’accueil. La visibilité des exemples reste liée à la revue locale. Le réglage Pinterest du footer s’appuie sur la migration déjà présente dans le projet.

La sélection conserve l’ordre éditorial existant et peut être complétée par les modèles publiés. À moins de six pièces, elle omet le texte qui en annonce six. Une seule pièce occupe une carte à largeur adaptée. Sans pièce disponible dans la langue active, le hero montre la scène d’atelier, les liens des collections restent accessibles et la sélection est omise. Une seule photo de collection reste visible au survol des liens. Sans témoignage publié et autorisé, la version publique omet le bloc.

Le schéma Supabase existant couvre le brouillon, la publication et le retrait. L’API d’administration utilise toujours le RPC versionné `save_model` et invalide le cache catalogue, les pages publiques et le sitemap. L’accueil, les collections, les fiches directes et les liens du sélecteur passent par le même catalogue filtré. L’accès à une fiche localisée dépend de sa traduction complète. Le sitemap conserve son filtre sur les pièces publiables en excluant aussi les exemples lors de la revue locale.

## Recette sur build optimisé

Simulation `SITE_LIVE=true` sur `127.0.0.1:3105`, Supabase local. La pièce de recette portait un identifiant et une photo isolés, un intitulé explicite et aucun tarif ni renseignement de stock. L’API d’administration a été appelée avec un compte local à double authentification. La pièce, ses révisions et l’image de recette ont été supprimées en fin de test.

| État | Résultat |
| --- | --- |
| Brouillon | Aucun lien d’accueil ou de collection, aucune entrée sitemap, fiche 404 dans les trois langues. |
| Publication FR/EN | Deux fiches 200 avec canoniques propres et hreflang réciproques FR/EN. La fiche AR reste 404 et absente des résultats locaux et du sitemap. |
| Ajout de la traduction AR | Trois fiches en 200, canoniques et hreflang concordants. Les trois accueils affichent une seule carte et une seule photo de collection, sans annonce de six pièces. |
| Retrait | Première lecture après invalidation conforme pour l’accueil, les collections, les fiches 404 et le sitemap dans les trois langues. L’API d’estimation refuse aussi le modèle retiré. |

Les six anciennes redirections de guides répondent en 308 vers leur cible attendue. Le paramètre du test anglais est conservé. Un lien de comparaison avec paramètres initialise la longueur à 215 cm et garde la canonical sans paramètres. Le sélecteur propose l’URL AR dès que la traduction est disponible. Les routes publiques de la simulation ne portent pas de `X-Robots-Tag` d’exclusion. Le dashboard redirige vers la connexion avec `noindex` et une mutation sans session reçoit 401.

La recette existante a également vérifié le refus des sept fiches et des sept estimations de démonstration, ainsi que les états brouillon, publié et retiré d’un témoignage isolé. Le témoignage ne crée pas de lien vers une fiche indisponible.

L’aperçu standard optimisé sur le port 3000 a été vérifié séparément. Les trois accueils affichent la composition validée et les exemples identifiés. Le HTML et les headers portent `noindex, nofollow`, robots.txt exclut `/` et le sitemap omet les fiches de démonstration.

## Hero mobile en laboratoire

Chrome 158, 390 × 844 px, DPR 2, latence 80 ms, débit descendant 1,6 Mbit/s, CPU ralenti ×4. Cache navigateur désactivé pour chacun des quatre passages. Le premier accès demande une transformation d’image neuve, confirmée par `x-nextjs-cache: MISS`. Les trois suivants réutilisent la variante serveur, avec `HIT`. La réponse d’image fait 47 945 octets en 750 px. Sur les quatre essais, elle constitue le LCP.

| Cache de la photo côté serveur | LCP | Fin de la réponse image |
| --- | --- | --- |
| Froid, un passage | 4,92 s | 4,57 s |
| Chaud, trois passages | 1,66 s, 1,58 s et 1,68 s. Médiane 1,66 s. | 1,51 s, 1,50 s et 1,55 s |

La première transformation reste lente dans ce scénario. Les valeurs mesurent le cache de la photo Next.js en local. Elles ne renseignent pas les performances terrain ou celles du CDN de production.

## Commandes

- `npm run typecheck`
- `npm run build` avec `SITE_LIVE=true`, `SITE_URL=http://127.0.0.1:3105`
- `node tests/production-migration.mjs`
- `node tests/production-catalogue.mjs --temoignages`
- `npm run build` et `npm run start -- --port 3000` avec l’environnement local standard pour contrôler l’aperçu.
- `npm test` sur l’aperçu standard. Quatre tests réussis pour les accès, l’enregistrement, les photos, la messagerie, la purge et l’absence de secrets dans le JavaScript public.

## Informations à confirmer par Mohamed

- **Premier modèle.** Nom et catégorie, slug validé, descriptions et titres FR/EN/AR, essence, forme, dimensions de référence, finition de référence et autres finitions proposées. Confirmer les photos autorisées, leur ordre, leur finition et leurs textes alternatifs par langue. Confirmer les tarifs MAD hors livraison et leurs plages de dimensions, ou choisir explicitement « sur devis ». Valider la fabrication sur commande et les conditions de livraison qui peuvent être promises.
- **Pages légales.** Statut et identité professionnels, adresse, téléphone, courriel et identifiants applicables. Hébergeur et prestataires réellement utilisés, régions de traitement et outils d’audience activés. Durées de conservation et références CNDP et de transfert applicables. Conditions commerciales du devis, de livraison, de garantie et de rétractation.
