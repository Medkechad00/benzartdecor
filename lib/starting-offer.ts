import type { Config, DeliveryDestination, Snapshot } from "./domain";
import type { Language } from "./languages";

export const offerCopy = {
  fr: {
    base: "Piètement", metal: "Métal", wood: "Bois", shape: "La forme des pieds est convenue avec l’atelier.",
    measure: "Indiquez vos dimensions et choisissez vos pieds pour demander un devis à l’atelier.",
    quoteAdvice: "Envoyez-nous ces dimensions et votre ville de livraison. L’atelier vous préparera un devis personnalisé.",
    included: "livraison comprise", includedMorocco: "livraison au Maroc comprise", confirm: "Indiquez-nous votre destination pour que l’atelier vous confirme le prix final.",
    destination: "Pays de livraison", morocco: "Maroc", abroad: "Hors Maroc",
    abroadAdvice: "Pour une livraison hors Maroc, indiquez-nous le pays et la ville de livraison. L’atelier vous préparera un devis.",
    scopedFaq: "Le prix de départ de la configuration photographiée inclut la livraison au Maroc. L’atelier confirme le prix final selon la destination. Les livraisons à l’étranger et les autres dimensions sont sur devis.",
    onQuote: "Sur devis", ask: "Demander un devis", from: "À partir de", reference: "Configuration photographiée",
    faq: "Le prix de départ de la configuration photographiée comprend la livraison. L’atelier confirme le prix final selon la destination. Les autres configurations sont sur devis.",
  },
  en: {
    base: "Leg material", metal: "Metal", wood: "Wood", shape: "Agree the shape of the legs with the workshop.",
    measure: "Enter your dimensions and choose a leg material to request a quote from the workshop.",
    quoteAdvice: "Send us these dimensions and your delivery city. The workshop will prepare a quote for your table.",
    included: "including delivery", includedMorocco: "including delivery within Morocco", confirm: "Tell us your delivery destination so the workshop can confirm the final price.",
    destination: "Delivery country", morocco: "Morocco", abroad: "Outside Morocco",
    abroadAdvice: "For delivery outside Morocco, tell us the country and city. The workshop will prepare a quote for your project.",
    scopedFaq: "The starting price for the configuration shown includes delivery within Morocco. The workshop confirms the final price based on the destination. International deliveries and other sizes are priced on request.",
    onQuote: "On request", ask: "Request a quote", from: "From", reference: "Configuration shown",
    faq: "The starting price for the configuration shown includes delivery. The workshop confirms the final price based on the destination. Other configurations are priced on request.",
  },
  ar: {
    base: "مادة الأرجل", metal: "معدن", wood: "خشب", shape: "نتفق معك في الورشة على شكل الأرجل.",
    measure: "أدخل المقاسات التي تريدها واختر مادة الأرجل لتطلب عرض سعر من الورشة.",
    quoteAdvice: "أرسل لنا هذه المقاسات ومدينة التوصيل. ستعدّ لك الورشة عرض سعر يناسب طلبك.",
    included: "شامل التوصيل", includedMorocco: "شامل التوصيل داخل المغرب", confirm: "أخبرنا بوجهة التوصيل لتؤكّد لك الورشة السعر النهائي.",
    destination: "بلد التوصيل", morocco: "المغرب", abroad: "خارج المغرب",
    abroadAdvice: "للتوصيل خارج المغرب، أخبرنا بالبلد والمدينة. ستعدّ لك الورشة عرض سعر يناسب طلبك.",
    scopedFaq: "يشمل السعر الابتدائي للمواصفات المصوّرة التوصيل داخل المغرب. تؤكّد الورشة السعر النهائي حسب الوجهة. ويُحدّد ثمن التوصيل خارج المغرب أو المقاسات الأخرى في عرض سعر.",
    onQuote: "السعر حسب عرض السعر", ask: "اطلب عرض سعر", from: "ابتداءً من", reference: "المواصفات المصوّرة",
    faq: "يشمل السعر الابتدائي للمواصفات المصوّرة التوصيل. تؤكّد الورشة السعر النهائي حسب الوجهة. أما المواصفات الأخرى فيُحدّد ثمنها في عرض السعر.",
  },
} as const;

export function startingOfferLabels(lang: Language, cents: number, destination?: DeliveryDestination) {
  const copy = offerCopy[lang];
  const formatted = new Intl.NumberFormat(lang).format(cents / 100);
  const amount = lang === "ar" ? `${formatted} درهم مغربي` : `${formatted} MAD`;
  return { amount: `${copy.from} ${amount}`, delivery: startingOfferDelivery(lang, destination), confirm: copy.confirm };
}

export function startingOfferDelivery(lang: Language, destination?: DeliveryDestination) {
  return destination === "morocco" ? offerCopy[lang].includedMorocco : offerCopy[lang].included;
}

function startingOfferHeadline(lang: Language, cents: number, destination?: DeliveryDestination) {
  const { amount, delivery } = startingOfferLabels(lang, cents, destination);
  return `${amount}${lang === "ar" ? "،" : ","} ${delivery}.`;
}

export function referenceOfferText(lang: Language, offer: Config["startingOffer"]) {
  return offer
    ? `${offerCopy[lang].reference} · ${startingOfferHeadline(lang, offer.amountCents, offer.deliveryScope)}`
    : null;
}

export function startingOfferText(lang: Language, cents: Snapshot["startingPriceCents"], destination?: DeliveryDestination) {
  if (cents == null) return offerCopy[lang].onQuote;
  return `${startingOfferHeadline(lang, cents, destination)} ${offerCopy[lang].confirm}`;
}
