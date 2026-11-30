import "server-only";
import type { Language } from "@/lib/languages";

export type DemoTestimonial = {
  slug: string;
  language: "fr" | "ary";
  original: string;
  translations: Partial<Record<Language, string>>;
  maxPhotos: number;
};

export const demoLabel = {
  fr: "Témoignages de démonstration",
  en: "Demo testimonials",
  ar: "آراء تجريبية",
};

export const demoTestimonials: DemoTestimonial[] = [
  {
    slug: "rive-transparente",
    language: "fr",
    original:
      "Sur la photo, je n’arrivais pas bien à imaginer la partie transparente. Chez nous, ce que je préfère, c’est qu’on voit le bord du bois à travers la résine, surtout du côté de la fenêtre.",
    translations: {
      en: "I couldn’t quite picture the clear part from the photo. Now that the table’s here, my favourite thing is being able to see the edge of the wood through the resin, especially on the side by the window.",
      ar: "من الصورة، لم أستطع أن أتخيّل الجزء الشفاف جيدًا. الآن والطاولة في بيتنا، أكثر ما أحبّه هو أنني أرى حافة الخشب من خلال الراتنج، خصوصًا من جهة النافذة.",
    },
    maxPhotos: 3,
  },
  {
    slug: "bords-naturels",
    language: "fr",
    original:
      "On tenait à garder nos chaises avec accoudoirs. On a pris leurs mesures avant de choisir la longueur du plateau. Maintenant, elles passent toutes sous la table et on peut encore circuler derrière.",
    translations: {
      en: "We really wanted to keep our chairs with armrests. We measured them before choosing the length of the tabletop. Now they all fit under the table, and there’s still room to walk behind them.",
      ar: "أردنا أن نحتفظ بكراسينا ذات المساند. أخذنا مقاساتها قبل أن نختار طول سطح الطاولة. الآن تدخل الكراسي كلّها تحت الطاولة، وما زال لدينا مكان نمرّ منه خلفها.",
    },
    maxPhotos: 2,
  },
  {
    slug: "ronde-fumee",
    language: "ary",
    original:
      "الصالون عندنا شوية ضيق، وكنت محتارة فالقطر. قست البلاصة قدّام الكنبة، ودابا حتى ملي كنحلّ البالكون كيبقى ليا فين ندوز.",
    translations: {
      fr: "Notre salon est un peu étroit et j’hésitais sur le diamètre. J’ai mesuré la place devant le canapé. Maintenant, même quand j’ouvre la porte du balcon, j’ai encore la place de passer.",
      en: "Our living room’s a bit narrow, and I wasn’t sure how wide the table should be. I measured the space in front of the sofa. Now even when I open the balcony door, I still have room to get past.",
    },
    maxPhotos: 1,
  },
];
