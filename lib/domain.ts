import { paths, languages, collectionId } from "./languages";
import { z } from "zod";

export const categories = {
  "tables-basses": "Tables basses",
  "tables-a-manger": "Tables à manger",
} as const;
export const dimensionGuides = {
  "tables-basses": "/guides/dimensions-table-basse/",
  "tables-a-manger": "/guides/dimensions-table-a-manger/",
} as const;
export const statuses = {
  nouvelle: "Nouvelle demande",
  devis: "Devis PDF envoyé",
  acompte: "Acompte / commande",
  sans_suite: "Sans suite",
} as const;
export const dimensions = {
  diametre: "Diamètre",
  longueur: "Longueur",
  largeur: "Largeur",
  cote: "Côté",
  hauteur: "Hauteur",
};
export const fields = {
  ronde: ["diametre", "hauteur"],
  rectangulaire: ["longueur", "largeur", "hauteur"],
  carree: ["cote", "hauteur"],
  libre: ["longueur", "largeur", "hauteur"],
} as const;
export const shapeSchema = z.enum([
  "ronde",
  "rectangulaire",
  "carree",
  "libre",
]);
export const categorySchema = z.enum(["tables-basses", "tables-a-manger"]);
export const dimsSchema = z.partialRecord(
  z.enum(["diametre", "longueur", "largeur", "cote", "hauteur"]),
  z.number().positive().max(1500).multipleOf(0.1),
);
export type Dims = z.infer<typeof dimsSchema>;
const text = z.string().trim().min(1);
const photo = z.object({
  path: z.string().regex(/^[a-zA-Z0-9-]+\.webp$/),
  alt: text.max(220),
  finish: text.max(80),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
const priceLimit = 1000000000;
export const baseMaterials = ["metal", "wood"] as const;
const baseMaterial = z.enum(baseMaterials);
export const deliveryDestinations = ["morocco", "abroad"] as const;
const deliveryDestination = z.enum(deliveryDestinations);
export type DeliveryDestination = z.infer<typeof deliveryDestination>;
const price = z
  .object({
    finish: text.max(80),
    dims: dimsSchema,
    min: z.number().int().positive().max(priceLimit),
    max: z.number().int().positive().max(priceLimit),
    demo: z.boolean(),
    sizeRule: z
      .object({
        from: dimsSchema,
        to: dimsSchema,
        variablePercent: z.number().int().min(1).max(100),
      })
      .nullish(),
  })
  .refine((p) => p.min <= p.max, "La fourchette est inversée.");
type Price = z.infer<typeof price>;
function surface(shape: z.infer<typeof shapeSchema>, d: Dims) {
  if (shape === "ronde") return (d.diametre ?? 0) ** 2;
  if (shape === "carree") return (d.cote ?? 0) ** 2;
  return (d.longueur ?? 0) * (d.largeur ?? 0);
}
function scaledPrice(shape: z.infer<typeof shapeSchema>, p: Price, dims: Dims) {
  const share = p.sizeRule!.variablePercent / 100;
  const factor =
    1 + share * (surface(shape, dims) / surface(shape, p.dims) - 1);
  return {
    min: Math.max(1, Math.round(p.min * factor)),
    max: Math.round(p.max * factor),
    demo: p.demo,
  };
}
export const configSchema = z
  .object({
    title: z.string().trim().max(150).optional(),
    translations: z
      .partialRecord(
        z.enum(["en", "ar"]),
        z.object({
          title: z.string().trim().max(150),
          description: z.string().trim().max(1800),
          wood: z.string().trim().max(100),
          alts: z.record(z.string(), z.string().trim().max(220)),
          finishes: z.record(z.string(), z.string().trim().max(100)),
        }),
      )
      .optional(),
    description: text.max(1800),
    wood: text.max(80),
    shape: shapeSchema,
    reference: dimsSchema,
    finish: text.max(80),
    finishes: z.array(text.max(80)).min(1).max(20),
    images: z.array(photo).max(15),
    prices: z.array(price).max(120),
    startingOffer: z.object({
      amountCents: z.number().int().positive().max(priceLimit),
      baseMaterial,
      fixedBase: z.boolean().optional(),
      deliveryScope: z.literal("morocco").optional(),
    }).optional(),
    related: z.array(z.uuid()).max(8),
    duo: z.uuid().nullable(),
  })
  .superRefine((v, c) => {
    const issue = (message: string) => c.addIssue({ code: "custom", message });
    const valid = (d: Dims) =>
      fields[v.shape].every((k) => d[k] !== undefined) &&
      Object.keys(d).length === fields[v.shape].length;
    if (((Object.keys(v.reference).length > 0 || v.prices.length > 0 || v.startingOffer) && !valid(v.reference)) ||
        v.prices.some((p) => !valid(p.dims)))
      issue("Renseignez les mesures correspondant à la forme.");
    if (v.startingOffer && (v.prices.length || v.duo))
      issue("Le tarif de départ livraison comprise s’applique à la table seule et remplace les autres tarifs du modèle.");
    const rules = v.prices.filter((p) => p.sizeRule);
    if (new Set(rules.map((p) => p.finish)).size !== rules.length)
      issue("Définissez une seule plage tarifaire par finition.");
    for (const p of rules) {
      const rule = p.sizeRule!;
      if (
        !valid(rule.from) ||
        !valid(rule.to) ||
        !fields[v.shape].every(
          (k) => rule.from[k]! <= p.dims[k]! && p.dims[k]! <= rule.to[k]!,
        )
      ) {
        issue(
          "La plage tarifaire doit contenir toutes les dimensions du tarif de référence.",
        );
      } else if (
        scaledPrice(v.shape, p, rule.from).max < 1 ||
        scaledPrice(v.shape, p, rule.to).max > priceLimit
      ) {
        issue(
          "La fourchette calculée dépasse les montants autorisés dans cette plage.",
        );
      }
    }
    if (
      !v.finishes.includes(v.finish) ||
      v.prices.some((p) => !v.finishes.includes(p.finish)) ||
      v.images.some((i) => !v.finishes.includes(i.finish))
    )
      issue("Vérifiez la finition des photos et des tarifs.");
    if (
      new Set(v.finishes).size !== v.finishes.length ||
      new Set(v.prices.map((p) => p.finish + dimKey(p.dims))).size !==
        v.prices.length
    )
      issue("Une finition ou un tarif apparaît deux fois.");
  });
export const modelSchema = z
  .object({
    id: z.uuid(),
    category: categorySchema,
    slug: z
      .string()
      .max(90)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    name: text.min(2).max(100),
    status: z.enum(["brouillon", "publie", "retire"]),
    version: z.number().int().nonnegative(),
    config: configSchema,
  })
  .superRefine((m, c) => {
    if (m.status === "publie" && fields[m.config.shape].some((key) => m.config.reference[key] === undefined))
      c.addIssue({
        code: "custom",
        path: ["config", "reference"],
        message: "La publication exige les dimensions de référence.",
      });
    if (
      m.status === "publie" &&
      !m.config.images.some((i) => i.finish === m.config.finish)
    )
      c.addIssue({
        code: "custom",
        message: "La publication exige une photo de la finition de référence.",
      });
    if (m.config.duo === m.id || m.config.related.includes(m.id))
      c.addIssue({
        code: "custom",
        message: "Une pièce associée doit être différente.",
      });
  });
export type Model = z.infer<typeof modelSchema>;
export type Config = Model["config"];
export type Photo = Config["images"][number];
export const phoneSchema = z
  .string()
  .max(35)
  .transform((v) =>
    v
      .trim()
      .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
      .replace(/[\s().-]/g, "")
      .replace(/^00/, "+")
      .replace(/^\+2120(?=[5-7]\d{8}$)/, "+212")
      .replace(/^0(?=[5-7]\d{8}$)/, "+212"),
  )
  .pipe(
    z
      .string()
      .regex(
        /^\+[1-9]\d{7,14}$/,
        "Indiquez un numéro WhatsApp avec son indicatif.",
      ),
  );
export const sourceSchema = z.enum([
  "instagram",
  "google",
  "direct",
  "autre",
  "inconnue",
]);
export const allowedPath = (s: string) =>
  languages.some((l) =>
    (["tables-basses", "tables-a-manger"] as const).some(
      (c) =>
        s.startsWith(paths[l][collectionId(c)]) &&
        /^[a-z0-9-]+\/$/.test(s.slice(paths[l][collectionId(c)].length)),
    ),
  ) || languages.some((l) => Object.values(paths[l]).some((p) => p === s));
export const selectionSchema = z.object({
  id: z.uuid(),
  dims: dimsSchema,
  finish: text.max(80),
  duo: z.boolean(),
  baseMaterial: baseMaterial.optional(),
  deliveryDestination: deliveryDestination.optional(),
});
export type Selection = z.infer<typeof selectionSchema>;
export function dimKey(d: Dims) {
  return Object.keys(d)
    .sort()
    .map((k) => k + "=" + d[k as keyof Dims])
    .join("|");
}
export function dimText(d: Dims) {
  return (
    (["diametre", "longueur", "largeur", "cote", "hauteur"] as const)
      .filter((k) => d[k])
      .map(
        (k) => (k === "diametre" ? "Ø " : k === "hauteur" ? "H " : "") + d[k],
      )
      .join(" × ") + " cm"
  );
}
const madFormatter = new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 2 });
export function money(n: number) {
  return madFormatter.format(
    n / 100,
  );
}
export function range(p: { min: number; max: number } | null) {
  return p ? money(p.min) + " à " + money(p.max) + " MAD" : "Prix sur devis";
}
export const modelPath = (m: Pick<Model, "category" | "slug">) =>
  "/" + m.category + "/" + m.slug + "/";
export function isDuoPartner(m: Model, partner: Model | null) {
  return (
    m.status === "publie" &&
    partner?.status === "publie" &&
    partner.id !== m.id &&
    m.config.duo === partner.id &&
    partner.config.duo === m.id
  );
}
export function estimate(
  m: Model,
  s: Selection,
  live: boolean,
  duo: Model | null = null,
) {
  const c = m.config;
  const offer = c.startingOffer;
  const destination = offer?.deliveryScope ? s.deliveryDestination ?? "morocco" : undefined;
  if (
    !c.finishes.includes(s.finish) ||
    (offer?.fixedBase && s.baseMaterial && s.baseMaterial !== offer.baseMaterial) ||
    Object.keys(s.dims).some((k) => !fields[c.shape].some((x) => x === k)) ||
    (s.duo && !isDuoPartner(m, duo))
  )
    throw new Error("selection_changed");
  const find = (d: Dims, f: string) => {
    const eligible = c.prices.filter(
      (p) => p.finish === f && (!live || !p.demo),
    );
    const key = dimKey(d);
    const exact = eligible.find((p) => dimKey(p.dims) === key);
    if (exact) return { min: exact.min, max: exact.max, demo: exact.demo };
    const rule = eligible.find(
      (p) =>
        p.sizeRule &&
        fields[c.shape].every(
          (k) =>
            d[k] !== undefined &&
            p.sizeRule!.from[k]! <= d[k]! &&
            d[k]! <= p.sizeRule!.to[k]!,
        ),
    );
    return rule ? scaledPrice(c.shape, rule, d) : null;
  };
  const price = s.duo ? null : find(s.dims, s.finish);
  const selectedBase = offer ? s.baseMaterial ?? offer.baseMaterial : undefined;
  const startingPriceCents = offer && !s.duo && selectedBase === offer.baseMaterial &&
    destination !== "abroad" && s.finish === c.finish && dimKey(s.dims) === dimKey(c.reference) ? offer.amountCents : null;
  return {
    model: m.name,
    wood: c.wood,
    shape: c.shape,
    dims: s.dims,
    finish: s.finish,
    price,
    reference: {
      dims: c.reference,
      finish: c.finish,
      price: find(c.reference, c.finish),
    },
    currency: "MAD",
    deliveryIncluded: startingPriceCents !== null,
    ...(selectedBase ? { baseMaterial: selectedBase, startingPriceCents } : {}),
    ...(destination ? { deliveryDestination: destination } : {}),
    revision: m.version,
    duoId: s.duo ? duo!.id : null,
    duoName: s.duo ? duo!.name : null,
  };
}
export type Snapshot = ReturnType<typeof estimate>;
