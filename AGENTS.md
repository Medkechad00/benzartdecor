# Benzart Decor · Instructions pour Codex

Livrer la V1 complète du site français et du dashboard avec Next.js, TypeScript, Tailwind et Supabase Free. Cible d’hébergement : Vercel, avec Pro pour l’usage commercial. Travailler localement avec données fictives jusqu’à la revue. Les spécifications métier du dossier guident les choix.

## Choisir le contexte utile

Au démarrage, lire le guide 00, repérer la structure du dépôt et les scripts existants. Pour la construction complète, parcourir les six spécifications une fois, puis revenir aux seules sections touchées. Pour une correction ciblée, utiliser cette carte.

| Travail | Sources |
|---|---|
| Routes, parcours, règles catalogue | 01 PRD |
| Pages publiques, indexation, attribution | 02 SEO + section de la page dans 03 Contenus FR |
| Schéma, prix, demandes, transactions | 04 Base de données + règles d’accès de 05 |
| Auth, dashboard, photos privées, conservation | 05 Sécurité + tables concernées de 04 |
| Cache, alertes, sauvegardes, recette de charge | 06 Trafic |

## Travailler efficacement

- Faire un plan court puis réaliser les étapes sans attendre de validation intermédiaire. Demander une décision uniquement si elle modifie le périmètre, engage un coût, touche la production ou bloque concrètement le travail.
- Repérer les fichiers par nom, symbole ou route. Grouper les lectures indépendantes et limiter les sorties aux extraits utiles. Réutiliser composants, migrations et commandes du dépôt. Éviter les refontes voisines et les résumés répétés des spécifications.
- Utiliser une skill déjà disponible si elle aide la tâche en cours. Pour le design, appliquer la direction de Benzart. Pour le SEO et la sécurité, les annexes et critères ci-dessous suffisent pour commencer. Vérifier un comportement fournisseur incertain dans sa documentation officielle.
- Pendant les changements, exécuter les tests ciblés. Avant livraison, exécuter les contrôles applicables du dépôt, le build de production et les parcours critiques. Signaler les échecs, les dépendances externes et les validations non effectuées.

## Contrôles de livraison

- SEO : vérifier le HTML rendu de l’accueil, d’une collection et d’un modèle. Contrôler title, H1, canonique, liens internes, sitemap, 404 et désindexation des aperçus. Le sitemap public contient uniquement les URL publiées. Le dashboard exige une authentification.
- Sécurité : tester en local avec données fictives les permissions côté serveur, PostgreSQL/RLS et Storage pour visiteur, compte sans rôle, admin actif et admin révoqué. Contrôler les photos privées, les secrets côté serveur et l’absence de données personnelles dans les événements analytics.
- Métier : publier un modèle, demander un devis, vérifier la sélection et le prix mémorisés, puis confirmer un acompte une seule fois. Tester un double clic et un échec d’e-mail. Un clic WhatsApp seul reste un clic.
- Livraison : fournir les commandes réellement testées, les accès de test à configurer et les résultats en quelques lignes. Distinguer données de démonstration, intégrations vérifiées et réglages qui attendent le propriétaire.
