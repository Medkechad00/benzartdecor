import type { Language } from "./languages";

// Editorial selection of existing fictional fixtures. Never used for publication.
export const homeTestimonialsCopy = {
  fr: { title: "Nos tables, chez vous", modelAction: "Voir cette table", exampleAttribution: "Client fictif", previous: "Témoignage précédent", next: "Témoignage suivant", navigation: "Parcourir les témoignages", original: "Lire le texte original" },
  en: { title: "Our tables in your home", modelAction: "View this table", exampleAttribution: "Fictional customer", previous: "Previous testimonial", next: "Next testimonial", navigation: "Browse testimonials", original: "Read the original" },
  ar: { title: "طاولاتنا في بيوتكم", modelAction: "شاهد هذه الطاولة", exampleAttribution: "عميل افتراضي", previous: "الشهادة السابقة", next: "الشهادة التالية", navigation: "تصفّح شهادات العملاء", original: "اقرأ النص الأصلي" },
} satisfies Record<Language, Record<string, string>>;

export const homeTestimonialExamples = [
  { slug: "bords-naturels", quotes: {
    fr: "On tenait à garder nos chaises avec accoudoirs. […] Maintenant, elles passent toutes sous la table et on peut encore circuler derrière.",
    en: "We really wanted to keep our chairs with armrests. […] Now they all fit under the table, and there’s still room to walk behind them.",
    ar: "أردنا أن نحتفظ بكراسينا ذات المساند. […] الآن تدخل الكراسي كلّها تحت الطاولة، وما زال هناك متّسع للمرور خلفها.",
  } },
  { slug: "ronde-fumee", quotes: {
    fr: "Maintenant, même quand j’ouvre la porte du balcon, j’ai encore la place de passer.",
    en: "Now even when I open the balcony door, I still have room to get past.",
    ar: "الآن، حتى عندما أفتح باب الشرفة، يبقى لديّ متّسع للمرور.",
  } },
  { slug: "rive-transparente", quotes: {
    fr: "Chez nous, ce que je préfère, c’est qu’on voit le bord du bois à travers la résine, surtout du côté de la fenêtre.",
    en: "My favourite thing is being able to see the edge of the wood through the resin, especially on the side by the window.",
    ar: "أكثر ما أحبّه هو أنني أرى حافة الخشب من خلال الراتنج، خصوصًا من جهة النافذة.",
  } },
];
