"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { staff } from "@/lib/dashboard";
import { catalog, service } from "@/lib/db";
import { categorySlots } from "@/lib/catalogue-display";

const ids = z.array(z.uuid()).refine((value) => new Set(value).size === value.length, "Les modèles doivent être distincts.");
const photo = z.object({ modelId: z.uuid(), path: z.string().regex(/^[\w-]+\.webp$/) });
const inputSchema = z.object({ version: z.number().int().positive() }).and(z.union([
  z.object({ slot: z.enum(["home", "dining-order", "coffee-order"]), ids: ids.nullable() }),
  z.object({ slot: z.enum(["dining-photo", "coffee-photo"]), photo: photo.nullable() }),
]));

export async function saveDisplay(input: unknown) {
  const { client } = await staff();
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { error: "Vérifiez les choix et leur ordre." } as const;
  const value = parsed.data;
  const all = await catalog();
  const slot = value.slot;
  const eligible = slot === "home" ? all : all.filter((model) => model.category === categorySlots[slot]);

  if ("ids" in value && value.ids) {
    if (value.slot === "home" && value.ids.length > 6) return { error: "Choisissez au plus six modèles." } as const;
    const eligibleIds = new Set(eligible.map((model) => model.id));
    if (value.ids.some((id) => !eligibleIds.has(id)))
      return { error: "Un modèle n’est plus publié. Retirez-le de la sélection ou rechargez la page." } as const;
  }
  if ("photo" in value && value.photo) {
    const { modelId, path } = value.photo;
    const model = eligible.find((entry) => entry.id === modelId);
    if (!model?.config.images.some((entry) => entry.path === path))
      return { error: "Cette photo ne fait plus partie d’une galerie publiée de la collection." } as const;
    const media = await service(true).storage.from("catalogue").exists(path);
    if (!media.data || media.error) return { error: "La photo n’est plus disponible." } as const;
  }
  const fields = "ids" in value ? { model_ids: value.ids }
    : { photo_model_id: value.photo?.modelId ?? null, photo_path: value.photo?.path ?? null };
  const { data, error } = await client.from("catalogue_display").update(fields)
    .eq("slot", value.slot).eq("version", value.version).select("version").maybeSingle();
  if (error) return { error: "Le réglage n’a pas été enregistré. Réessayez." } as const;
  if (!data) return { error: "Ce réglage a changé depuis son ouverture. Rechargez la page." } as const;
  updateTag("catalogue-display");
  revalidatePath("/dashboard/catalogue/ordre/");
  return { version: data.version } as const;
}
