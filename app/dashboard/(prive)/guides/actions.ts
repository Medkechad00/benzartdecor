"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { staff } from "@/lib/dashboard";
import { guideContentSchema, guideSlug, publicationIssue } from "@/lib/guide-content";
import { languages } from "@/lib/languages";
import type { Json } from "@/lib/database.types";

const desk = "/dashboard/guides/";
const uuid = z.uuid();
const publicationInput = z.object({
  id: uuid, language: z.enum(languages), slug: guideSlug, version: z.number().int().min(0),
  content: guideContentSchema, mode: z.enum(["draft", "publish"]),
});
type EditionResult = { error: string } | { version: number; published: boolean; locked: boolean; message: string };

function changed(publicPage: boolean) {
  if (publicPage) updateTag("guides");
  revalidatePath(desk);
}

export async function createGuide() {
  const { client } = await staff();
  const { error, data } = await client.from("guides").insert({}).select("id").single();
  if (error) throw error;
  changed(false);
  redirect(desk + data.id + "/?lang=fr");
}

export async function saveGuide(input: unknown): Promise<EditionResult> {
  const { client } = await staff();
  const parsed = publicationInput.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue.path.join(".");
    return { error: field === "slug" ? "Renseignez un slug composé de lettres a–z, de chiffres et de tirets."
      : "Vérifiez les champs du guide. " + issue.message };
  }
  const { id, language, slug, version, mode, content } = parsed.data;
  const publishing = mode === "publish";
  const issue = publishing && publicationIssue(content);
  if (issue) return { error: issue };
  const row = { slug, draft: content as NonNullable<Json>, version: version + 1,
    ...(publishing ? { slug_locked: true, published: content as Json } : {}) };
  const query = version === 0
    ? client.from("guide_translations").insert({ guide_id: id, language, ...row })
    : client.from("guide_translations").update(row).eq("guide_id", id).eq("language", language).eq("version", version);
  const { data, error } = await query.select("version,slug_locked,published").maybeSingle();
  if (error?.code === "23505") return { error: "Cette URL est réservée dans cette langue, ou la traduction a été créée ailleurs. Vérifiez le slug et rechargez si nécessaire." };
  if (error?.code === "23514") return { error: "L’URL d’une traduction déjà publiée est conservée." };
  if (error) return { error: "L’enregistrement a échoué. Réessayez." };
  if (!data) return { error: "Cette traduction a changé depuis son ouverture. Rechargez la page." };
  changed(publishing);
  return { version: data.version, published: data.published !== null, locked: data.slug_locked,
    message: publishing ? "Traduction publiée." : "Brouillon enregistré." };
}

export async function withdrawGuide(input: unknown): Promise<EditionResult> {
  const { client } = await staff();
  const parsed = publicationInput.pick({ id: true, language: true, version: true }).safeParse(input);
  if (!parsed.success) return { error: "Traduction inconnue." };
  const { id, language, version } = parsed.data;
  const { data, error } = await client.from("guide_translations")
    .update({ published: null, version: version + 1 })
    .eq("guide_id", id).eq("language", language).eq("version", version)
    .select("version,slug_locked").maybeSingle();
  if (error || !data) return { error: "Le retrait a échoué. Rechargez la traduction et réessayez." };
  changed(true);
  return { version: data.version, locked: data.slug_locked, published: false, message: "Traduction retirée. Son brouillon reste disponible." };
}

type SettingsResult = { message?: string; error?: string; version?: number };

export async function saveGuidePosition(_previous: SettingsResult, form: FormData): Promise<SettingsResult> {
  const { client } = await staff();
  const values = z.object({ id: uuid, position: z.coerce.number().int().min(0).max(9999) })
    .safeParse(Object.fromEntries(form));
  if (!values.success) return { error: "Choisissez un rang compris entre 0 et 9999." };
  const { id, position } = values.data;
  const { error, data } = await client.from("guides").update({ position }).eq("id", id).select("id").maybeSingle();
  if (error || !data) return { error: "Le rang n’a pas été enregistré." };
  changed(true);
  return { message: "Rang enregistré." };
}

const placementSchema = z.object({
  home_first: z.union([uuid, z.literal("")]),
  home_second: z.union([uuid, z.literal("")]),
  dining: z.union([uuid, z.literal("")]),
  coffee: z.union([uuid, z.literal("")]),
  version: z.coerce.number().int().positive(),
});

export async function saveGuidePlacements(_previous: SettingsResult, form: FormData): Promise<SettingsResult> {
  const { client } = await staff();
  const parsed = placementSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Vérifiez les emplacements sélectionnés." };
  const { version, home_first, home_second, dining, coffee } = parsed.data;
  if (home_first && home_first === home_second) return { error: "Choisissez deux guides différents pour l’accueil." };
  const { data, error } = await client.from("guide_placements").update({
    home_first: home_first || null, home_second: home_second || null, dining: dining || null, coffee: coffee || null,
    version: version + 1,
  }).eq("id", 1).eq("version", version).select("version").maybeSingle();
  if (error || !data) return { error: "Les emplacements n’ont pas été enregistrés. Rechargez la liste." };
  changed(true);
  return { message: "Emplacements enregistrés.", version: data.version };
}
