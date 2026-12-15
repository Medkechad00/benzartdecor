# Passe ciblée estimation → demande → devis sur Workers Free

Base : `2d012061b5e79f2aed5a51c1e8d2c163e7ef8a59`. Les snapshots publics, leur révision commune au sitemap, les médias et les commandes manuelles de publication sont conservés. Aucun nouvel adaptateur, cache privé/public, privilège ou service de données.

Une version fraîche du même SHA est d'abord déployée sur la recette existante. Trois parcours fictifs sont exécutés avec des pauses : estimation, demande et rejeu idempotent, ouverture du devis, sauvegarde du brouillon, finalisation V1 et lecture archivée. Les marqueurs techniques, méthode, chemin, CF-Ray et horodatages relient les réponses aux traces CPU disponibles. Les premières requêtes après déploiement sont distinguées des répétitions ; un nouvel isolat peut apparaître ensuite. Aucune trace absente n'est assimilée à zéro CPU.

Coûts confirmés : le devis reconstruit cinq formatteurs de montants pour un rendu complet et plusieurs formatteurs de dates ; la Server Action appelle revalidatePath, entraînant le renvoi d'environ 9 Ko de page après chaque mutation, alors que l'éditeur conserve déjà sa révision et navigue vers une version finalisée immuable. Le handler Next installé confirme que l'absence de revalidation permet de sauter ce nouveau rendu de page.

Correction : réutilisation de formatteurs immuables FR/EN/AR ; absence de revalidatePath pour cette seule action sur Cloudflare (comportement Netlify conservé). Les lectures atelier restent non mises en cache et chaque mutation vérifie encore Auth/RLS, les champs, le taux d'acompte et la révision optimiste ; le RPC atomique et l'archivage du document ne changent pas. Le client met à jour son état sauvegardé comme auparavant ; un accès ultérieur relit les données.

Le refus GET sans cookie des deux endpoints de médias atelier est effectué avant Next. La présence d'un cookie n'est jamais une authentification : jeton présent, forgé ou révoqué continue vers les vérifications existantes. Les écritures gardent leur contrôle d'origine et leur chemin complet. Les mêmes en-têtes privés/no-store et de sécurité sont conservés.

Les réponses du parcours indiquent si le module Next a déjà été utilisé dans l'isolat et si cette famille de route a déjà été rencontrée. Ces marqueurs techniques n'autorisent rien et ne mesurent pas à eux seuls toute l'initialisation des composants. Le CPU complet provient uniquement des traces Cloudflare.

Après un build/audit et déploiement du candidat propre, les trois essais bornés sont répétés, puis les neuf groupes de parcours hébergés et l'inventaire de 69 URL une seule fois. Les preuves, traces absentes, payloads mesurés (tailles seulement), contrôles d'intégrité et bilan restent dans `.local/cloudflare/flow-reliability/`. Si une étape critique dépasse encore régulièrement les 10 ms Free ou échoue, la passe s'arrête avant une autre refonte. Push, main, DNS, base Live, indexation et abonnements restent inchangés.
