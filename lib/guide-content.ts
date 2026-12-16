import { z } from "zod";
import { paths, type Language } from "./languages";
import type { GuidePageCopy } from "./editorial-pages-copy";

export const legacyGuideIds = ["budget", "guide", "material", "coffeeGuide", "abroad"] as const;
export type GuideKind = (typeof legacyGuideIds)[number];
export function isLegacyGuide(kind: unknown): kind is GuideKind {
  return legacyGuideIds.some((id) => id === kind);
}
export const photoAssets = ["natural", "clear", "edge", "dining", "coffee"] as const;
export type GuideAsset = (typeof photoAssets)[number];
export const guideSlug = z.string().trim().max(90).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Utilisez des lettres a–z, des chiffres et des tirets.");
export const guideUrl = (lang: Language, slug: string) => paths[lang].guides + slug + "/";
export const safeGuideHref = z.string().trim().max(300).regex(
  /^(?:\/[a-z0-9/-]*\/?(?:#[\w-]+)?|#[\w-]+)$/i,
  "Indiquez un chemin interne, par exemple /guides/ ou /guides/mon-guide/#mesures.",
).refine((path) => !path.includes("//"), "Le lien doit rester sur le site.");
const short = z.string().trim().max(220);
const long = z.string().trim().max(6000);
const guidePhoto = z.object({
  path: z.union([z.enum(photoAssets), z.string().regex(/^[a-f0-9-]{36}\.webp$/)]),
  alt: short,
  focus: z.string().regex(/^(?:\d{1,2}|100)% (?:\d{1,2}|100)%$/),
});
const comparisonColumn = z.object({ title: short, body: long, caption: short });

export const guideContentSchema = z.object({
  label: short,
  title: short,
  summary: z.string().trim().max(500),
  intro: long,
  meta: z.string().trim().max(500),
  seoTitle: short,
  photo: guidePhoto.nullable(),
  photoSectionId: short.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  cardPhoto: guidePhoto.nullable(),
  exampleModelId: z.uuid().optional(),
  sections: z.array(z.object({
    id: short.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: short,
    paragraphs: z.array(long).max(20),
    items: z.array(z.object({ title: short, text: long })).max(20).optional(),
    links: z.array(z.object({ label: short.min(1), href: safeGuideHref })).max(8).optional(),
  })).max(30).refine(
    (sections) => new Set(sections.map((section) => section.id)).size === sections.length,
    "Chaque section doit avoir une ancre différente.",
  ),
  comparison: z.object({ title: short, intro: long, columns: z.tuple([comparisonColumn, comparisonColumn]), note: long }).optional(),
  next: z.object({ title: short, text: long, action: short }),
  ctaHref: z.union([z.literal(""), safeGuideHref]),
  invitation: z.object({ intro: long, action: short }).optional(),
});

export type GuideContent = z.infer<typeof guideContentSchema> & GuidePageCopy;
export type GuidePhoto = NonNullable<GuideContent["photo"]>;
export const blankGuide: GuideContent = {
  label: "", title: "", summary: "", intro: "", meta: "", seoTitle: "",
  photo: null, cardPhoto: null, sections: [],
  next: { title: "", text: "", action: "" }, ctaHref: "",
};

export function publicationIssue(guide: GuideContent) {
  if (!guide.title || !guide.summary || !guide.intro || !guide.meta)
    return "Renseignez le titre, le résumé de carte, l’introduction et la description SEO.";
  if (!guide.sections.length || guide.sections.some((section) =>
    !section.title || (!section.paragraphs.some(Boolean) && !section.items?.some((item) => item.title && item.text))))
    return "Ajoutez au moins une section avec un titre et du contenu.";
  if (!guide.next.action || !guide.ctaHref) return "Renseignez le libellé et la destination du CTA.";
  if ([guide.photo, guide.cardPhoto].some((photo) => photo && !photo.alt))
    return "Renseignez le texte alternatif de chaque photo utilisée.";
  if (guide.photo && guide.photoSectionId && !guide.sections.some(({ id }) => id === guide.photoSectionId))
    return "Choisissez une section existante pour placer la photo de l’article.";
  return null;
}
