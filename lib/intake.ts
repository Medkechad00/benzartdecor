import "server-only";
import { publicModel } from "./publication";
import { z } from "zod";
import { cookies } from "next/headers";
import { db, internal, live, review, Problem } from "./db";
import {
  estimate,
  selectionSchema,
  phoneSchema,
  allowedPath,
  sourceSchema,
  type Model,
} from "./domain";
import { hash, seal, unseal, quota } from "./http";
export async function quote(input: unknown, language?: "fr" | "en" | "ar") {
  const s = selectionSchema.parse(input);
  const { data: m, error } = await db()
    .from("models")
    .select("*")
    .eq("id", s.id)
    .eq("status", "publie")
    .maybeSingle();
  if (error) throw error;
  if (!m || !publicModel(m, review))
    throw new Problem(409, "Ce modèle n’est plus disponible.");
  let duo = null;
  if (s.duo && m.config.duo) {
    const r = await db()
      .from("models")
      .select("*")
      .eq("id", m.config.duo)
      .eq("status", "publie")
      .maybeSingle();
    if (r.error) throw r.error;
    duo = r.data && publicModel(r.data, review) ? r.data : null;
  }
  const snapshot = estimate(m as Model, s, live, duo);
  return {
    snapshot,
    ...(language && language !== "fr"
      ? {
          labels: {
            wood: m.config.translations?.[language]?.wood,
            finish: m.config.translations?.[language]?.finishes?.[s.finish],
          },
        }
      : {}),
    token: seal({
      s,
      revision: m.version,
      snapshot: hash(JSON.stringify(snapshot)),
    }),
  };
}
const schema = z.object({
  key: z.uuid(),
  channel: z.enum(["inspiration", "catalogue", "whatsapp"]),
  phone: phoneSchema,
  note: z.string().trim().max(1500),
  token: z.string().max(3000).optional(),
  image: z.uuid().optional(),
  language: z.enum(["fr", "ar", "en"]).optional(),
  measurements: z.string().trim().max(200).optional(),
  source: sourceSchema.default("inconnue"),
  landing: z.string().max(180).refine(allowedPath).default("/"),
});
export async function submit(req: Request, input: unknown, actor?: string) {
  const p = schema.parse(input);
  if ((p.channel === "whatsapp") !== !!actor)
    throw new Problem(403, "Canal non autorisé.");
  const digest = hash(JSON.stringify({ ...p, actor }));
  const client = internal("intake");
  const previous = await client.rpc("submission_result", {
    p_key: p.key,
    p_digest: digest,
  });
  if (previous.error) throw previous.error;
  if (previous.data) return { reference: previous.data, created: false };
  await quota(req, "demandes", 25, 600);
  let snapshot: unknown = { dimensions: p.measurements || null },
    model_id = null,
    version = null;
  if (p.channel === "catalogue") {
    if (!p.token) throw new Problem(400, "Relisez votre estimation.");
    const signed = unseal(p.token),
      current = await quote(signed.s, p.language);
    if (current.token !== p.token)
      throw new Problem(
        409,
        "L’estimation a changé. Vérifiez le nouveau montant et confirmez à nouveau.",
      );
    snapshot = current.labels
      ? { ...current.snapshot, labels: current.labels }
      : current.snapshot;
    model_id = signed.s.id;
    version = signed.revision;
  }
  const owner = (await cookies()).get("bd-photo")?.value;
  const { data, error } = await client.rpc("submit_inquiry", {
    p_key: p.key,
    p_digest: digest,
    p_data: {
      channel: p.channel,
      language: p.language || "fr",
      phone: p.phone,
      note: p.note,
      source: p.source,
      landing_path: p.landing,
      model_id,
      version,
      snapshot,
      actor,
    },
    p_image: p.channel !== "whatsapp" ? p.image || null : null,
    p_owner: owner ? hash(owner) : null,
  });
  if (error) throw error;
  return { reference: data, created: true };
}
