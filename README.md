# Benzart Decor

Le [candidat Vercel Next.js natif](docs/CANDIDAT-VERCEL-NEXT.md) consigne les réglages Preview/Production et l'état de la recette locale.

Site public de l’atelier de Marrakech en français, anglais et arabe, avec espace privé pour Mohamed et Mehdi. Le [tableau des routes, les captures et la recette trilingue](docs/REVUE-SITE-TRILINGUE.md) accompagnent cette version. Les pages et vérifications V3 sont réunies dans la [revue éditoriale](docs/REVUE-V3.md). Le site utilise Next.js App Router, TypeScript, Tailwind, Supabase PostgreSQL, Auth et Storage. Le catalogue de revue contient sept modèles, des photos de Benzart et des prix fictifs en MAD.

## Lancer la revue locale

Prérequis testés sur Windows avec Node 26 à jour (`.nvmrc`), npm, Docker Desktop (moteur Linux) et Chrome pour la recette navigateur. Le contrôle de démarrage refuse les données de fuseau Casablanca périmées : Node 24 avec tzdata 2026b peut proposer le lendemain à partir de 23 h UTC, contrairement à PostgreSQL et aux données actuelles. La recette utilise Node 26.15.1 avec tzdata 2026e. Depuis la racine du projet, démarrer Docker Desktop puis exécuter les commandes ci-dessous. La première ouverture de Supabase télécharge plusieurs images Docker.

```powershell
npm ci
npm run local:start
npm run local:setup
npm run dev
```

Ouvrir [le site](http://127.0.0.1:3000/) en conservant cette adresse exacte pour les formulaires et les cookies. Dans un deuxième terminal, lancer le traitement des alertes.

```powershell
npm run worker
```

La boîte de test [Mailpit](http://127.0.0.1:55424/) capture les messages de la démo. Pour exécuter un seul passage du worker, utiliser `npm run worker -- --once`. Pour essayer le build optimisé, arrêter le serveur de développement, puis lancer `npm run build` et `npm start`. Le serveur Next est lié à l’interface locale. Docker Desktop peut publier les ports 55421, 55422 et 55424 sur toutes les interfaces de l’hôte. Utiliser la pile de démonstration sur un poste isolé ou limiter ces ports dans le pare-feu du poste.

## Entrer dans le dashboard

```powershell
npm run local:access
npm run local:access -- mehdi
```

Ouvrir [la connexion atelier](http://127.0.0.1:3000/dashboard/connexion/). La commande affiche l’adresse locale, le mot de passe généré et le code TOTP du compte choisi. Saisir le mot de passe, puis le code à six chiffres. Relancer la commande si le code change. La session de gestion expire avec le jeton Supabase. La révocation du membre prend effet au prochain accès privé.

Les deux comptes nominatifs disposent des mêmes droits atelier. Le compte Mohamed synthétique dispose en plus de la gestion d’équipe en local ; cette capacité n’est jamais accordée automatiquement en production. Le compte `visiteur@example.test` sert aux tests de refus. Les mots de passe et les secrets TOTP de ces seuls comptes de démonstration restent dans `.local/access.json`. Ce dossier et `.env.local` sont exclus de Git. Le provisionnement local est rejouable et conserve les modèles déjà modifiés. Relancer `npm run local:setup` et redémarrer Next pour renouveler les jetons techniques locaux, valables 30 jours.

## Essayer une commande

1. Dans **Catalogue**, créer un modèle, indiquer ses dimensions, ses finitions et ajouter une photo. Régler la finition de la photo et son texte alternatif. Enregistrer en brouillon pour l’aperçu privé. Sélectionner **Publié dans la collection** pour ouvrir la fiche au public.
2. Ajouter un tarif à une combinaison précise. Les montants sont saisis en DH et conservés en centimes. La fiche indique que l’atelier peut chiffrer sur devis un format inconnu ou incomplet et conserve le repère du format photographié.
3. Depuis la collection, ouvrir la fiche sur téléphone. Modifier les dimensions, passer par le guide, revenir, renseigner éventuellement la ville et relire l’estimation. **Ouvrir WhatsApp** prépare un message avec ces choix ; la recette intercepte le lien sans envoyer de message réel.
4. Après réception effective d’un message, rechercher le numéro depuis **Nouvelle demande WhatsApp** avant de créer un projet distinct. Le projet, les notes internes et le responsable restent modifiables dans le dossier. **Préparer le devis PDF** permet de saisir prix, livraison et acompte fixe ou pourcentage ; finaliser puis consigner séparément l’envoi de cette version. Consigner ensuite l’accord explicite sur la version retenue. Un versement partiel reste sans commande ; **Confirmer l’acompte reçu** crée la commande uniquement lorsque l’acompte convenu est couvert.
5. Depuis **Commandes**, suivre la fabrication et les dates de livraison, puis enregistrer les paiements complémentaires. Livrer ne règle pas le solde. Les anciennes photos privées restent consultables dans leurs dossiers. Le public conserve les estimateurs et les messages WhatsApp ; l’ancienne création publique répond 410.

La [recette Atelier V1](docs/REVUE-ATELIER-ADMIN-V1.md) et le [contrat pour la refonte](docs/ATELIER-ADMIN-CONTRACT.md) décrivent les parcours réels et les contrôles. Le manifest privé est limité à `/dashboard/` ; une connexion réseau est requise pour consulter les dossiers.

Le numéro WhatsApp vient des **Réglages** de l’atelier. Les actions de discussion préparent le message ; le clic seul ne crée aucune demande et ne prouve aucun envoi. Sur une fiche table, les dimensions invalides bloquent le lien. Pendant un recalcul ou après son échec, le message omet le montant précédent et précise que l’atelier confirmera le prix. La ville libre ne détermine jamais l’éligibilité à une offre. Les autres formulaires conservent leur contrôle de sélection et de révision.

## Tests

Démarrer le build de production et Supabase avant la recette. Fermer les workers locaux pendant le test d’indisponibilité de Mailpit.

```powershell
npm run typecheck
npm run build
npm start
# Dans un autre terminal
npm run test:e2e
npm test
npm run test:mobile
npm run test:capacite
$env:BENZART_RESTORE_WORKDIR = "C:\chemin\pile-supabase-cible"
npm run test:restauration
```

Les tests utilisent exclusivement les ports locaux du projet et des données fictives. La recette navigateur conserve ses captures et un PDF témoin dans `test-results/`. La recette d’accès suspend brièvement le conteneur Mailpit de la pile testée et le réactive. Pour la restauration, démarrer une deuxième pile fraîchement migrée, avec un identifiant et des ports distincts. Le résultat restauré reste sur cette pile pour vérification. [Préparer la pile de restauration](docs/EXPLOITATION.md#conservation-et-sauvegarde)

Les [résultats de recette](docs/RECETTE.md) et le [guide de mise en production et d’exploitation](docs/EXPLOITATION.md) précisent les contrôles effectués et les décisions du propriétaire. Les migrations se trouvent dans `supabase/migrations/`. Les fixtures et les originaux redimensionnés de démonstration sont isolés dans `supabase/demo/`.

Le [passage de Git à la revue commerciale](docs/MISE-EN-REVUE-GIT.md) recense les fiches, les guides et les réglages à transférer depuis Supabase. Les rapports de revue peuvent renvoyer vers des captures générées sur le poste. La recette des fiches et des guides produit ses captures dans `.local/finalisation/`.

## Identité visuelle

La skill demandée est installée dans `.agents/skills/design-taste-frontend/`. Le dossier contient son `SKILL.md` et le verrou de provenance se trouve dans `skills-lock.json`. La copie tierce est locale au projet. Après un clone, lancer `npx --yes skills add https://github.com/Leonxlnx/taste-skill --skill design-taste-frontend --agent codex --yes`.

Les photos proviennent de la photothèque locale Benzart Creative Studio. L’accueil et les collections utilisent les photos des modèles publiés. Le logo dérive du fichier de marque de ce studio. Les noms éditoriaux et les autorisations de diffusion sont à confirmer par l’atelier.

La licence accompagnant les fichiers Champagne & Limousines demande une licence commerciale pour le web. La préparation locale utilise les deux TTF fournis à la racine lorsqu’ils sont présents. En leur absence, la revue utilise la famille installée sur l’appareil puis Fahkwang hébergée localement sous licence OFL. Après vérification des droits, déposer les originaux autorisés dans `public/fonts/champagne-regular.ttf` et `public/fonts/champagne-bold.ttf`, puis définir `NEXT_PUBLIC_LICENSED_FONTS=true` et reconstruire. Ces fichiers sous licence sont exclus de Git. Les accents jaunes signalent les actions et l’estimation.

Pour `benzartdecor.netlify.app`, le build Production récupère les deux TTF du bucket privé `benzart-build-fonts` de `benzart-preprod`. Dans **Live app / Production**, activer `NEXT_PUBLIC_LICENSED_FONTS=true` et renseigner le secret `BENZART_FONT_SOURCE_URLS` avec un objet JSON qui associe `champagne-regular.ttf` et `champagne-bold.ttf` à leur lien Supabase signé en lecture. Renouveler ces liens avant leur échéance. Le script vérifie les empreintes puis dépose les fichiers dans `public/fonts/`. Un lien invalide ou un fichier différent de l’original arrête le build lorsque l’option est active.
