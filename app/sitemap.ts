import type { MetadataRoute } from "next";
import { languages, paths, isPilot } from "@/lib/languages";
import { budgetPath, materialsPath } from "@/lib/editorial";
import { catalog, origin } from "@/lib/db";
import { dimensionGuides, modelPath } from "@/lib/domain";
export const revalidate = 60;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const models = await catalog();
  return [
    "/",
    "/tables-basses/",
    "/tables-a-manger/",
    "/projet-sur-mesure/",
    "/atelier-et-commande/",
    ...Object.values(dimensionGuides),
    paths.fr.delivery,
    budgetPath,
    materialsPath,
    ...languages
      .filter((l) => l !== "fr")
      .flatMap((l) =>
        Object.entries(paths[l])
          .filter(() => models.some(isPilot))
          .map(([, path]) => path),
      ),
    "/contact/",
    "/mentions-legales/",
    "/confidentialite/",
    ...models.map(modelPath),
  ].map((p) => ({ url: new URL(p, origin).href }));
}
