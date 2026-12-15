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
} from "./domain";
import type { InquirySnapshot } from "./database";
import { hash, seal, unseal, quota } from "./http";
import { orderConditions } from "./order-content-data";
import { words } from "./words";
import { startingOfferDelivery } from "./starting-offer";
import { phase } from "./flow-trace";
export async function quote(input: unknown, language?: "fr" | "en" | "ar") {
  const s = phase("estimate.validate", () => selectionSchema.parse(input));
  const { data: m, error } = await phase("estimate.model", () => db()
    .from("models")
    .select("*")
    .eq("id", s.id)
    .eq("status", "publie")
    .maybeSingle());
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
  const snapshot = phase("estimate.calculate", () => estimate(m, s, live, duo));
  const deliveryLabels = snapshot.baseMaterial
    ? snapshot.startingPriceCents == null ? undefined : {
      fr: startingOfferDelivery("fr", snapshot.deliveryDestination),
      en: startingOfferDelivery("en", snapshot.deliveryDestination),
      ar: startingOfferDelivery("ar", snapshot.deliveryDestination),
    }
    : (await orderConditions()).estimateLabel;
  return {
    snapshot,
    deliveryLabels,
    ...(language && language !== "fr"
      ? {
          labels: {
            wood: m.config.translations?.[language]?.wood,
            finish: m.config.translations?.[language]?.finishes?.[s.finish],
          },
        }
      : {}),
    token: phase("estimate.seal", () => seal({
      s,
      revision: m.version,
      snapshot: hash(JSON.stringify(snapshot)),
      deliveryLabels,
    })),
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
  await quota(req, "demandes");
  let snapshot: InquirySnapshot = { dimensions: p.measurements || null },
    model_id: string | null = null,
    version: number | null = null;
  if (p.channel === "catalogue") {
    if (!p.token) throw new Problem(400, "Relisez votre estimation.");
    const signed = unseal(p.token),
      current = await quote(signed.s, p.language);
    if (signed.revision !== current.snapshot.revision || signed.snapshot !== hash(JSON.stringify(current.snapshot)))
      throw new Problem(
        409,
        "L’estimation a changé. Vérifiez le nouveau montant et confirmez à nouveau.",
      );
    const language = p.language ?? "fr";
    const deliveryLabel = signed.deliveryLabels?.[language] ??
      (current.snapshot.baseMaterial ? undefined : words[language].excluded);
    snapshot = { ...current.snapshot, ...(current.labels ? { labels: current.labels } : {}),
      ...(deliveryLabel ? { deliveryLabel } : {}) };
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
