import type { MetadataRoute } from "next";
import { catalog, origin } from "@/lib/db";
import { modelPath } from "@/lib/domain";
export const revalidate = 60;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const models = await catalog();
  return [
    "/",
    "/tables-basses/",
    "/tables-a-manger/",
    "/projet-sur-mesure/",
    "/atelier-et-commande/",
    "/guides/dimensions-table-a-manger/",
    "/contact/",
    "/mentions-legales/",
    "/confidentialite/",
    ...models.map(modelPath),
  ].map((p) => ({ url: new URL(p, origin).href }));
}
