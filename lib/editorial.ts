export const modelCopy: Record<string, { title: string; meta: string }> = {
  "bords-naturels": {
    title: "Table à manger en noyer massif à bords naturels",
    meta: "Découvrez notre table en noyer massif à bords naturels et estimez-la dans vos dimensions.",
  },
  "rive-transparente": {
    title: "Table à manger en noyer et résine transparente",
    meta: "Observez le bord du noyer à travers la résine transparente. Comparez le format photographié, essayez vos dimensions et demandez un devis à l’atelier.",
  },
  "ronde-fumee": {
    title: "Table basse ronde en noyer et résine fumée",
    meta: "Découvrez Ronde fumée, une table basse ronde en noyer sur pieds en métal noir. Essayez le diamètre et la hauteur qui conviennent à votre canapé.",
  },
};
export const budgetPath = "/guides/prix-table-noyer/";
export const materialsPath = "/guides/noyer-naturel-ou-resine/";

export function splitCopy(text: string) {
  const match = /^\*\*(.+?)\*\*\s*·?\s*(.*)$/.exec(text);
  return match ? [match[1], match[2]] : [text, ""];
}
