import type { Model } from "./domain";

export const displaySlots = ["home", "dining-order", "coffee-order", "dining-photo", "coffee-photo"] as const;
export type DisplaySlot = (typeof displaySlots)[number];
export const categorySlots = {
  "dining-order": "tables-a-manger",
  "coffee-order": "tables-basses",
  "dining-photo": "tables-a-manger",
  "coffee-photo": "tables-basses",
} as const satisfies Record<Exclude<DisplaySlot, "home">, Model["category"]>;

export type CatalogueModel = Model & { created_at: string; published_at: string | null };
type Order = { model_ids: string[] | null; saved_at: string | null };

export function collectionOrder(models: CatalogueModel[], order?: Order) {
  if (!order?.model_ids || !order.saved_at) return models;
  const ranks = new Map(order.model_ids.map((id, index) => [id, index]));
  const publication = (model: CatalogueModel) => Date.parse(model.published_at ?? model.created_at);
  const saved = Date.parse(order.saved_at);
  const rank = (model: CatalogueModel) => publication(model) <= saved ? ranks.get(model.id) ?? Infinity : Infinity;
  return [...models].sort((a, b) => {
    const first = rank(a), second = rank(b);
    return first === second ? publication(a) - publication(b) || a.id.localeCompare(b.id) : first - second;
  });
}

export function selectedModels(models: CatalogueModel[], ids: string[]) {
  const eligible = new Map(models.map((model) => [model.id, model]));
  return [...new Set(ids)].flatMap((id) => {
    const model = eligible.get(id);
    return model ? [model] : [];
  });
}
