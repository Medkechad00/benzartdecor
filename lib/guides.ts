import type { Model } from "./domain";
import { translationReady, type Language } from "./languages";
import { photoAlt } from "./words";
import copy from "./component-review-copy.json";
import { guideUrl } from "./guide-content";
import type { PublishedGuide } from "./guide-data";

export const featuredGuideIds = ["budget", "guide"] as const;
export const guideIds = [
  ...featuredGuideIds,
  "material",
  "coffeeGuide",
  "abroad",
] as const;
export type GuideId = (typeof guideIds)[number];

const media = {
  budget: {
    path: "rive-detail.webp",
    category: "tables-a-manger",
    focus: "50% 51%",
    alt: {
      fr: "Détail du veinage du noyer et du chant en résine transparente",
      en: "Detail of the walnut grain and the clear resin edge",
      ar: "تفاصيل عروق خشب الجوز وحافة السطح المصنوعة من الراتنج الشفاف",
    },
  },
  guide: {
    path: "rive-face.webp",
    category: "tables-a-manger",
    focus: "50% 62%",
    alt: {
      fr: "Chaises autour du plateau en noyer, avec le piètement visible sous la table",
      en: "Chairs around the walnut tabletop, with the table legs visible beneath",
      ar: "كراسٍ حول سطح طاولة من خشب الجوز مع ظهور أرجل الطاولة من الأسفل",
    },
  },
  material: {
    path: "bords-naturels.webp",
    category: "tables-a-manger",
    focus: "50% 59%",
    alt: {
      fr: "Veinage sombre du noyer qui se prolonge jusqu’au bord naturel du plateau",
      en: "Dark walnut grain running to the natural edge of the tabletop",
      ar: "عروق داكنة في خشب الجوز تمتد إلى الحافة الطبيعية لسطح الطاولة",
    },
  },
  coffeeGuide: {
    path: "ronde-fumee.webp",
    category: "tables-basses",
    focus: "50% 55%",
    alt: {
      fr: "Table basse ronde en noyer devant un canapé, avec le bord du plateau à portée d’assise",
      en: "Round walnut coffee table next to the sofa, with the tabletop within reach of the seat",
      ar: "طاولة قهوة مستديرة من خشب الجوز أمام أريكة، وسطحها قريب من المقعد",
    },
  },
  abroad: {
    path: "rive-face.webp",
    category: "tables-a-manger",
    focus: "50% 62%",
    alt: {
      fr: "Table en noyer Rive transparente installée avec ses chaises",
      en: "Rive transparente walnut table in a room with its chairs",
      ar: "طاولة Rive transparente من خشب الجوز مع كراسيها في الغرفة",
    },
  },
} as const;

export function guideVisual(
  models: Model[],
  lang: Language,
  id: GuideId,
  featured = false,
) {
  const { path, category, focus, alt } = media[id];
  const candidates = models.filter(
    (model) => model.category === category && translationReady(model, lang),
  );
  const exact = candidates.find((model) =>
    model.config.images.some((image) => image.path === path),
  );
  const model =
    exact ??
    (featured
      ? undefined
      : candidates.find((item) => item.config.images.length > 0));
  if (!model) return undefined;
  const index = exact
    ? model.config.images.findIndex((image) => image.path === path)
    : 0;
  const photo = model.config.images[index];
  return {
    photo: {
      ...photo,
      alt: featured || !exact ? photoAlt(model, index, lang) : alt[lang],
    },
    focus: exact ? focus : undefined,
  };
}

export function guideCardData(guide: PublishedGuide) {
  const { language, slug, content } = guide;
  return { title: content.title, summary: content.summary, href: guideUrl(language, slug), action: copy[language].homeRevision.guides.read, cardPhoto: content.cardPhoto };
}
