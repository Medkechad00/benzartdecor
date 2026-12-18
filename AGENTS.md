# Benzart Decor · Instructions pour Codex

La V1 utilise Next.js, TypeScript, Tailwind et Supabase Free. Travailler en local avec des données fictives jusqu’à la revue. Vercel Pro est prévu pour l’usage commercial. Commencer par le [guide 00](00-LIRE-EN-PREMIER.md), puis ouvrir les sources de la tâche.

## Revue sur `ui/optimisation`

L’aperçu local sur le port 3010 sert les accueils FR `/`, EN `/en/` et AR `/ar/`. Activer `BENZART_COMPONENT_REVIEW=true` avec les URL locales du site et de Supabase. Appliquer les migrations locales. Renseigner Instagram et Pinterest dans Dashboard → Réglages quand les profils officiels sont confirmés.

Préserver Champagne & Limousines en FR/EN et IBM Plex Sans Arabic en AR, le surlignage jaune des H2, la navbar sur sa propre rangée, le menu plein écran, les coordonnées communes au menu et au footer ainsi que le bouton découpé sans déplacement au survol. Demander à Mohamed de valider le hero, le parcours, les témoignages et les guides section par section avant toute généralisation. Voir [la revue de l’accueil](docs/REVUE-ACCUEIL-OPTIMISATION.md) et [la revue des composants publics](docs/REVUE-COMPOSANTS-PUBLICS.md).

## Métier, rédaction et SEO

- La mesure d’audience GA4/Vercel reste facultative : aucune balise ni événement sans `bd-measure=oui`. Préserver les valeurs `oui`/`non` entre langues, les préférences du footer et le blocage immédiat au retrait. Le bandeau ne doit pas masquer le CTA WhatsApp fixe.
- La fiche modèle montre une estimation disponible en MAD hors livraison par défaut. Une offre de départ peut inclure la livraison pour une configuration précise et la réserver à un pays de livraison. Appliquer la destination choisie indépendamment de la langue et du numéro de téléphone. Le devis PDF confirme la finition, le prix, les frais et les modalités de livraison. L’acompte reçu après acceptation lance la fabrication. Au Maroc, compter habituellement 4 à 5 semaines à compter de l’acompte. À l’international, le devis précise coût et délai. Un clic WhatsApp seul reste un clic.
- Rédiger pour l’intention d’achat de chaque page, avec un H1 pertinent et des sous-titres hiérarchisés. Employer les routes et libellés de la langue active. En AR, utiliser le RTL, des propriétés logiques et des flèches orientées dans le sens de lecture. Isoler les noms latins, numéros et coordonnées au besoin.
- Rendre les liens internes en HTML. Maintenir des canoniques, des alternatives hreflang réciproques et un sitemap cohérent avec les routes publiées. Les aperçus restent désindexés et le dashboard exige une authentification.
- Les témoignages publics exigent une publication explicite, un accord et des photos autorisées. Garder la citation originale, sa langue et ses traductions. Au plus trois photos. Avec zéro témoignage publié, omettre la section publique. Les citations et prix fictifs restent locaux. Signaler les exemples de témoignages en dehors de la carte.

## Atelier Admin V1

- Suivre le [contrat réel](docs/ATELIER-ADMIN-CONTRACT.md) pour la refonte du dashboard. Un contact peut avoir plusieurs projets. La création publique reste fermée (HTTP 410) ; les liens WhatsApp ne font aucune écriture.
- Brouillon, version finalisée, envoi déclaré et accord sont distincts. Une acceptation vise une version immuable. Les conditions globales ne remplacent pas les conditions déjà enregistrées par devis.
- Les reçus confirmés déterminent le solde en centimes MAD, par agrégation SQL complète. Seule la confirmation transactionnelle d’un acompte couvert crée la commande À lancer. Production, livraison et règlement restent indépendants. Conserver idempotence, conflits, MFA active et RLS dans toute nouvelle interface.
- Un ancien statut d’acompte n’est pas une preuve financière. Ne reconstruire aucun accord, reçu ou ordre sans saisie explicite. Préserver les archives financières et leurs protections de purge.
- La PWA privée est limitée à `/dashboard/` et exige le réseau ; aucun dossier, PDF, jeton ou réponse API en cache persistant applicatif. Les téléchargements Storage passent par la médiation applicative, y compris pour le catalogue publié. Les essais navigateur ne remplacent pas l’installation sur iPhone/Android physiques.

## Selon la tâche

| Travail | Fichiers à ouvrir |
| --- | --- |
| Un bouton ou un lien | [Bouton découpé](components/component-review/Preview.tsx), [styles](components/component-review/preview.css), [lien éditorial](components/EditorialLink.tsx) |
| Accueil et responsive | [HomePage](components/HomePage.tsx), [styles de la revue](app/home-review.css), [textes de l’aperçu](lib/component-review-copy.json) |
| Témoignages et photos | [ClientStories](components/ClientStories.tsx), [navigation](components/StoryProjects.tsx), [galerie](components/StoryGallery.tsx), [données](lib/story-data.ts) |
| Navbar, menu, footer et typographie | [PublicLayout](components/PublicLayout.tsx), [LocaleNavigation](components/LocaleNavigation.tsx), [public-ui.css](app/public-ui.css) |
| Brief éditorial et routes | [Contenus V3](Benzart-03-Contenus-V3.md), [contenus FR](Benzart-03-Contenus-FR.md), [PRD](Benzart-01-PRD.md), [routes localisées](lib/languages.ts) |
| Indexation et maillage | [Stratégie SEO V3](Benzart-02-Strategie-SEO-V3.md), [stratégie socle](Benzart-02-Strategie-SEO.md), [dernier audit](docs/AUDIT-SEO-POST-UI.md) |
| Données, permissions et exploitation | [Schéma](Benzart-04-Base-de-donnees.md), [sécurité](Benzart-05-Securite-et-donnees.md), [trafic et exploitation](Benzart-06-Trafic-et-exploitation.md) |

## Vérifier avant livraison

- Utiliser `npm run local:start` et `npm run local:setup` pour préparer Supabase. Contrôles courants avec `npm run typecheck`, `npm test`, `npm run build` et `npm run test:e2e`. Voir le [README](README.md) pour les accès locaux.
- Pour une modification publique, contrôler le HTML des pages touchées, les liens, langues et métadonnées, puis le clavier et le RTL. Vérifier les 404 et le sitemap si l’indexation change. `npm run test:mobile` mesure la fiche de référence. Pour l’accueil, suivre le protocole de l’audit SEO.
- Pour les changements métier ou de sécurité, vérifier les accès côté serveur, RLS et Storage pour visiteur, compte sans rôle, admin actif et révoqué. Tester publication, demande de devis, estimation mémorisée, confirmation idempotente de l’acompte et échec d’e-mail. Exécuter `npm run test:capacite` et `npm run test:restauration` selon le périmètre.
- Consigner les commandes, mesures, captures et vérifications en attente dans le rapport de revue. Garder les décisions durables ici et l’historique dans Git.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
