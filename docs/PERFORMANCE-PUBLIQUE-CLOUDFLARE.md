# Performance publique sur Workers Free

Les pages publiques partagent `app/[[...segments]]/layout.tsx` : une racine Next commune permet les transitions client, y compris entre langues. Les anciennes implémentations de pages et de métadonnées sont conservées dans `components/public-pages/`. `PublicLink` conserve des ancres HTML et utilise le routeur après hydratation, sans préchargement automatique de tout le catalogue. Les API, l’atelier et les fichiers ne sont pas interceptés.

Le build de recette prépare des variantes WebP des seules images éditoriales immuables du dépôt, et des WOFF2 dérivés des polices approuvées. Les images du catalogue et les fichiers privés restent soumis à leur contrôle d’accès et à `private, no-store`. Le routage ASSETS direct est réservé aux fichiers présents ; les chemins API, dashboard, médias et snapshots empaquetés passent en premier par le Worker.

La mention de recette des noms commerciaux provenait du script privé de données fictives, et non des traductions commerciales. Les sept modèles publiés de recette ont été corrigés via l’API atelier avec contrôle de version, sans changer leurs prix, slugs ni statuts. Un bandeau séparé identifie la recette ; la production ne l’affiche pas. Le noindex est conservé.

Les mesures avant/après et traces réseau sont conservées dans `.local/cloudflare/public-performance/`, hors Git. La publication reste manuelle. Aucun push ni changement de domaine n’est inclus dans cette passe.
