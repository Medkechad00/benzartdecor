# Recette locale du 26 novembre 2026

Windows, Node 24.18, Next.js 16.4.6 en mode production, Chrome et pile Supabase Docker. Sept modèles de départ. Toutes les coordonnées, estimations et commandes de la recette sont fictives. Le devis imprimé a été rendu pour inspection visuelle.

| Contrôle | Résultat observé |
|---|---|
| Compilation et TypeScript | Build Next.js réussi. Pages publiques rendues en HTML et pages de gestion dynamiques. Contrôle TypeScript réussi. |
| Parcours commercial | Publication depuis le dashboard avec upload d’une photo, modèle trouvé dans sa collection, diamètre personnalisé à 85 cm et tarif retrouvé après un aller-retour par le guide. Le snapshot conservait 250 000 centimes comme borne basse. |
| Devis et acompte | Impression PDF A4 avec vendeur identifié, table à 2 800 DH, livraison à 200 DH, total de 3 000 DH et acompte de 1 500 DH. Changement de statut après transmission puis confirmation du paiement. Deux confirmations simultanées donnent un seul événement d’acompte. |
| Prix et écritures concurrentes | Une révision de prix entre consultation et envoi impose une nouvelle confirmation. Deux envois identiques produisent la même référence et une seule demande. Une clé réutilisée avec un autre contenu est refusée. Deux projets distincts avec le même téléphone sont conservés. Le snapshot survit au retrait du modèle. |
| WhatsApp et mesure | Numéro modifié en gestion puis vérifié sur une fiche rechargée. Le message reprenait le modèle et le diamètre. Ouverture interceptée dans le navigateur de recette. Le nombre de demandes est resté identique après ce clic. Les événements applicatifs capturés ne contenaient ni téléphone ni note. |
| Accès privés | Authentification TOTP réelle des deux administrateurs. Visiteur et compte sans rôle refusés par les routes privées et les politiques RLS. L’admin actif ouvre la photo rattachée. Une session encore ouverte perd l’accès après révocation, y compris en requête directe à Storage. Le lien signé d’essai expiré a été refusé. |
| Fichiers et rôles techniques | Fichier illisible, taille déclarée excessive et rattachement depuis une autre session refusés. Les rôles intake et worker ne peuvent pas lire les numéros clients. Le test du bundle navigateur recherche les valeurs réelles des secrets du serveur. |
| Panne et reprise | Mailpit suspendu pendant l’essai. Demande conservée et alerte reportée en base. Après reprise, nouvelle tentative réussie et un seul enregistrement dans la file pour la demande. |
| Conservation | Test PostgreSQL transactionnel avec prospect échu, prospect récent et commande. Seul le prospect échu est purgé et son objet est inscrit dans la file de suppression. La purge automatique de production reste à activer après décision métier. |
| SEO et navigation | HTML de l’accueil, d’une collection et d’une fiche relu. Title, H1, description, canonique, liens internes et noindex local présents. Sitemap comparé aux statuts en base. URL inconnue en 404. Dashboard privé. |
| Responsive | 320, 390, 768, 820, 1024 et 1440 px. Accueil, collection, modèle, guide et formulaire d’inspiration vérifiés sans débordement horizontal de page. Menu mobile, lien d’évitement au clavier, images et tableaux de bord à 390 et 1440 px contrôlés. |
| Exécutions automatisées | Deux scénarios Playwright réussis et quatre tests Node réussis sur la dernière recette. |
| Restauration | Export PostgreSQL et copie séparée de 12 objets. Restauration dans une base et un bucket privés isolés, SHA-256 des objets vérifiés, comptes, facteurs, statuts, références photos et déduplication contrôlés. Premier exercice chronométré à 62 s. Une seconde restauration après les dernières migrations a vérifié 16 objets en 277 s. |

## Mesures de capacité

Sur un essai court de huit secondes par palier, les 600 lectures HTML chaudes ont réussi. Les p95 locaux ont été de 65, 38 et 54 ms aux débits de 5, 20 et 50 lectures par seconde. Les confirmations mesurées en parallèle ont présenté des p95 de 519 ms à une demande par seconde et 423 ms à cinq demandes par seconde. Les références confirmées ont été retrouvées en base. Ces mesures précèdent les derniers ajustements de présentation et de rôles techniques.

La fiche mobile a été mesurée à 390 × 844, DPR 2, débit descendant de 1,6 Mbit/s, latence de 80 ms, cache navigateur désactivé et CPU ralenti quatre fois. Un passage a donné un LCP de 3,67 s et un CLS de 0,0074. La cible de 2,5 s pour le LCP reste à vérifier sur la préproduction et sur téléphone physique. Le scénario long, le démarrage à froid sur Vercel, dix photos simultanées proches du plafond, les coûts et l’alerte externe nécessitent une recette de préproduction.

## Revue visuelle

La revue a corrigé les URL de photos traitées par Next Image, le contraste du texte et le débordement du dashboard étroit. Le dernier passage du checker de `design-taste-frontend` s’est terminé par `GATE: ERROR (the checks ran past 9.5 minutes)`. Le passage antérieur signalait notamment le rythme des sections, des cibles tactiles et la détection du texte français et des images optimisées Next. La validation automatique de cette skill reste ouverte. Les parcours Playwright et les captures ci-dessous proviennent du build local final.

| Interface | Mobile | Bureau |
|---|---|---|
| Accueil | [390 px](recette/accueil-390.webp) | [1440 px](recette/accueil-1440.webp) |
| Fiche modèle | [390 px](recette/modele-390.webp) | [1440 px](recette/modele-1440.webp) |
| Dashboard | Capture locale de la recette navigateur à 390 px | Capture locale de la recette navigateur à 1 440 px |

Les messages ont été capturés localement. La livraison Resend, les tableaux GA4 et Vercel, Search Console, le domaine, l’autorisation typographique et les informations légales attendent les comptes et validations du propriétaire.
