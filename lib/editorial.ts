export const modelCopy: Record<string, { title: string; meta: string }> = {
  "bords-naturels": {
    title: "Table à manger en noyer massif à bords naturels",
    meta: "Découvrez notre table en noyer massif à bords naturels et estimez-la dans vos dimensions.",
  },
  "rive-transparente": {
    title: "Table à manger en noyer et résine transparente",
    meta: "Observez les rives du noyer à travers la résine et demandez une estimation de cette table à vos dimensions.",
  },
  "ronde-fumee": {
    title: "Table basse ronde en noyer et résine fumée",
    meta: "Choisissez le diamètre de votre table basse ronde en noyer et résine fumée et consultez son estimation.",
  },
};
export const budgetPath = "/guides/prix-table-noyer/";
export const materialsPath = "/guides/noyer-naturel-ou-resine/";

export function splitCopy(text: string) {
  const match = /^\*\*(.+?)\*\*\s*·?\s*(.*)$/.exec(text);
  return match ? [match[1], match[2]] : [text, ""];
}
