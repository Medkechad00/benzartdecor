import type { Language } from "./languages";
import type { Dims, Model } from "./domain";

const fr = {
  collection: "Tables à manger",
  models: "Les modèles",
  breadcrumbs: "Fil d’Ariane",
  home: "Accueil",
  delivery: "Livraison",
  guide: "Guide des dimensions · table à manger",
  guideLow: "Guide des dimensions · table basse",
  returnTo: "Revenir à",
  skip: "Aller au contenu",
  collectionTitle: "Tables à manger en noyer massif sur mesure",
  collectionIntro:
    "Commencez par la place que prennent vos chaises, même une fois reculées. Ouvrez un modèle pour voir le plateau et le piètement, puis saisissez les dimensions qui conviennent à votre pièce.",
  modelTitle: "Table à manger en noyer massif à bords naturels",
  modelIntro:
    "Les contours du plateau suivent ceux du bois. De près, les veines se prolongent jusqu’aux rives, dont le dessin change avec chaque pièce de noyer.",
  view: "Voir le modèle",
  dining: "Table à manger",
  coffee: "Table basse",
  walnut: "Noyer massif",
  photo: "Réalisation photographiée",
  views: "Vues de la réalisation",
  show: "Afficher la photo",
  modelAlt: "Bords naturels, plateau de noyer et chaises autour de la table",
  configure: "Votre configuration",
  measure: "Indiquez les dimensions souhaitées.",
  cm: "cm",
  finish: "Finition",
  dimensions: {
    longueur: "Longueur",
    largeur: "Largeur",
    hauteur: "Hauteur",
    diametre: "Diamètre",
    cote: "Côté",
  },
  estimate: "Estimation pour ces dimensions",
  excluded: "hors livraison",
  demo: "Tarif et dimensions de démonstration",
  pending: "Calcul en cours…",
  noPrice: "Nous pouvons chiffrer cette configuration sur devis.",
  ref: "Repère photographié",
  pdf: "Le devis PDF confirme le prix de votre table et les frais de livraison.",
  ask: "Demander un devis pour ces dimensions",
  dimsMissing: "Dimensions à préciser",
  retry: "Réessayer",
  estimateError: "L’estimation est indisponible. Réessayez.",
  duo: "Demander le prix du duo",
  partner: "Voir la pièce assortie",
  chat: "Discuter sur WhatsApp",
  discuss: "Bonjour, je souhaite discuter du modèle",
  phone: "À quel numéro pouvons-nous vous joindre pour votre projet ?",
  note: "Une précision à ajouter ? (facultatif)",
  addPhoto: "Ajouter une photo d’inspiration (facultatif)",
  formats: "JPEG, PNG ou WebP · 8 Mio et 25 mégapixels maximum.",
  optionalDims: "Dimensions souhaitées (facultatif)",
  privacy: "Utilisation de vos données",
  recipients: "Mohamed et Mehdi recevront votre demande.",
  send: "Envoyer ma demande",
  sending: "Envoi en cours…",
  received: "Demande reçue",
  success:
    "Votre demande a bien été reçue. L’atelier vous recontactera sur WhatsApp. Gardez cette référence si vous nous écrivez entre-temps.",
  reference: "Votre référence",
  failed:
    "Votre demande n’a pas pu être envoyée. Réessayez ou contactez-nous sur WhatsApp.",
  invalidPhone: "Saisissez votre numéro WhatsApp avec son indicatif international, par exemple +212 pour le Maroc.",
  invalidFile: "Choisissez une image JPEG, PNG ou WebP de 8 Mio et 25 mégapixels maximum.",
  changed: "L’estimation a changé. Relisez-la et confirmez votre demande.",
  limited: "Trop de tentatives. Réessayez dans quelques minutes.",
  deliveryTitle: "Où souhaitez-vous recevoir votre table ?",
  nationalTitle: "Recevoir votre table au Maroc",
  national:
    "Nous livrons partout au Maroc. {{moroccoTiming}} À Marrakech, nous pouvons assurer le montage. Dans les autres villes, nous pouvons vous accompagner à distance ou vous pouvez confier le montage à un artisan de votre choix.",
  remoteTitle: "Commander depuis l’étranger pour une adresse au Maroc",
  remote:
    "Vous choisissez votre modèle à distance et recevez votre devis en PDF. Pendant nos échanges, nous convenons de l’adresse et de la personne qui réceptionnera la table au Maroc.",
  intlTitle: "Recevoir votre table à l’étranger",
  intl: "Nous expédions aussi à l’international. Après votre demande, indiquez-nous le pays et la ville de destination. Quel que soit le pays, nous confirmons le coût du transport, le délai et les prestations incluses dans votre devis avant votre engagement.",
  guideTitle: "Quelle dimension choisir pour sa table à manger ?",
  chair:
    "Vérifiez la largeur de vos chaises, accoudoirs compris, et l’espace entre les pieds.",
  guideText:
    "Tracez le plateau au sol et installez vos chaises. Asseyez-vous en bout de table, puis reculez votre chaise pour vérifier le passage.",
  after: "Après la livraison",
  care: "Une question sur l’entretien ou un détail à nous montrer ? Écrivez-nous avec une photo de votre table.",
  about: "À propos du plateau",
  grain:
    "La table photographiée vous montre le modèle et sa finition. Le dessin des veines et le contour du bois varient avec le plateau choisi.",
  consentTitle: "Mesure d’audience",
  consent: "La mesure d’audience facultative aide Benzart Decor à comprendre les pages consultées et à améliorer le site.",
  acceptMeasurement: "Accepter la mesure d’audience",
  refuseMeasurement: "Refuser la mesure d’audience",
  accept: "Accepter",
  refuse: "Refuser",
  choices: "Préférences de mesure d’audience",
};
type Words = typeof fr;
const en: Words = {
  collection: "Dining tables",
  models: "Models",
  breadcrumbs: "Breadcrumb",
  home: "Home",
  delivery: "Delivery",
  guide: "Dining table size guide",
  guideLow: "Coffee table size guide",
  returnTo: "Back to",
  skip: "Skip to content",
  collectionTitle: "Custom walnut dining tables made in Marrakech",
  collectionIntro:
    "Start with the room your chairs need when pulled out. Open a model to see the tabletop and legs, then enter the dimensions that work in your room.",
  modelTitle: "Live-edge walnut dining table",
  modelIntro:
    "The edge follows the outline of the wood. The grain and contours vary from one piece to the next.",
  view: "View model",
  dining: "Dining table",
  coffee: "Coffee table",
  walnut: "Solid walnut",
  photo: "Photographed finish",
  views: "Table photographs",
  show: "Show photo",
  modelAlt:
    "Bords naturels walnut dining table with chairs around the live-edge top",
  configure: "Your configuration",
  measure: "Enter your preferred dimensions.",
  cm: "cm",
  finish: "Finish",
  dimensions: {
    longueur: "Length",
    largeur: "Width",
    hauteur: "Height",
    diametre: "Diameter",
    cote: "Side",
  },
  estimate: "Estimated price for these dimensions",
  excluded: "excluding delivery",
  demo: "Demonstration price and dimensions",
  pending: "Calculating…",
  noPrice: "We can price this configuration in your quote.",
  ref: "Photographed configuration",
  pdf: "We confirm the table price and delivery cost in your PDF quote.",
  ask: "Request a quote for these dimensions",
  dimsMissing: "Dimensions to be confirmed",
  retry: "Try again",
  estimateError: "The estimate is unavailable. Please try again.",
  duo: "Request a quote for the pair",
  partner: "View matching table",
  chat: "Discuss on WhatsApp",
  discuss: "Hello, I would like to discuss",
  phone: "Phone number",
  note: "Anything to add? (optional)",
  addPhoto: "Add an inspiration photo (optional)",
  formats: "JPEG, PNG or WebP · up to 8 MiB and 25 megapixels.",
  optionalDims: "Preferred dimensions (optional)",
  privacy: "Privacy notice",
  recipients: "Mohamed and Mehdi will receive your request.",
  send: "Send request",
  sending: "Sending…",
  received: "Request received",
  success:
    "We’ve received your request. The workshop will message you on WhatsApp. Keep this reference if you need to get in touch first.",
  reference: "Your reference",
  failed:
    "Your request could not be sent. Please try again or contact us on WhatsApp.",
  invalidPhone: "Enter your WhatsApp number with its international calling code, such as +212 for Morocco.",
  invalidFile: "Choose a JPEG, PNG or WebP image up to 8 MiB and 25 megapixels.",
  changed: "Your estimate has changed. Review it and confirm your request.",
  limited: "Too many attempts. Please try again in a few minutes.",
  deliveryTitle: "Where would you like your table delivered?",
  nationalTitle: "Delivery within Morocco",
  national:
    "We deliver across Morocco. {{moroccoTiming}} We offer assembly in Marrakech and remote guidance elsewhere in Morocco.",
  remoteTitle: "Order from abroad for delivery in Morocco",
  remote:
    "Ordering from abroad for a home in Morocco? We can arrange delivery with you and the person receiving the table.",
  intlTitle: "International shipping",
  intl: "We ship internationally. Tell us the destination when we contact you. For every destination outside Morocco, we confirm the shipping cost and delivery timeframe in your quote.",
  guideTitle: "What size dining table fits your room?",
  chair:
    "Measure the widest part of each chair, including the arms, and the space between the table legs.",
  guideText:
    "Mark out the tabletop on the floor. Set out your chairs, try a seat at the end and pull a chair back to check the walkway.",
  after: "After delivery",
  care: "For care questions, send us a photograph of your table.",
  about: "About the top",
  grain:
    "The photographs show the model and its finish. Grain and edges vary from one walnut board to the next.",
  consentTitle: "Audience measurement",
  consent: "Optional audience measurement helps Benzart Decor understand which pages visitors use and improve the site.",
  acceptMeasurement: "Accept audience measurement",
  refuseMeasurement: "Decline audience measurement",
  accept: "Accept",
  refuse: "Decline",
  choices: "Audience measurement preferences",
};
const ar: Words = {
  collection: "طاولات الطعام",
  models: "التصاميم",
  breadcrumbs: "مسار التنقل",
  home: "الرئيسية",
  delivery: "التوصيل",
  guide: "دليل مقاسات طاولة الطعام",
  guideLow: "دليل مقاسات طاولة الصالون",
  returnTo: "العودة إلى",
  skip: "انتقل إلى المحتوى",
  collectionTitle: "طاولات طعام من الجوز الصلب حسب الطلب",
  collectionIntro:
    "ابدأ بالمساحة التي تحتاجها كراسيك بعد سحبها. افتح صفحة الطاولة لتشاهد السطح والأرجل، ثم أدخل المقاسات التي تناسب غرفتك.",
  modelTitle: "طاولة طعام من خشب الجوز بحواف طبيعية",
  modelIntro:
    "تتبع الحافة شكل الخشب، وتختلف العروق والانحناءات من قطعة إلى أخرى.",
  view: "عرض الطاولة",
  dining: "طاولة طعام",
  coffee: "طاولة صالون",
  walnut: "خشب الجوز الصلب",
  photo: "تشطيب الطاولة المصوّرة",
  views: "صور الطاولة",
  show: "عرض الصورة",
  modelAlt: "طاولة Bords naturels من خشب الجوز بحواف طبيعية تحيط بها الكراسي",
  configure: "مواصفات طاولتك",
  measure: "أدخل المقاسات المطلوبة.",
  cm: "سم",
  finish: "التشطيب",
  dimensions: {
    longueur: "الطول",
    largeur: "العرض",
    hauteur: "الارتفاع",
    diametre: "القطر",
    cote: "الضلع",
  },
  estimate: "السعر التقديري لهذه المقاسات",
  excluded: "دون مصاريف التوصيل",
  demo: "سعر ومقاسات للتجربة",
  pending: "جارٍ الحساب…",
  noPrice: "نحدد ثمن هذه المواصفات في عرض السعر.",
  ref: "مقاسات الطاولة المصوّرة",
  pdf: "نؤكد ثمن الطاولة وتكلفة التوصيل في عرض سعر بصيغة PDF.",
  ask: "اطلب عرض سعر لهذه المقاسات",
  dimsMissing: "المقاسات تُحدّد لاحقاً",
  retry: "حاول مرة أخرى",
  estimateError: "تعذّر حساب السعر التقديري. حاول مرة أخرى.",
  duo: "طلب سعر الطاولتين",
  partner: "عرض الطاولة المتناسقة",
  chat: "تواصل عبر واتساب",
  discuss: "مرحباً، أود الاستفسار عن طاولة",
  phone: "رقم الهاتف",
  note: "تفاصيل إضافية (اختياري)",
  addPhoto: "أضف صورة للتصميم الذي تفضله (اختياري)",
  formats: "JPEG أو PNG أو WebP · حتى ٨ ميبيبايت و٢٥ ميغابكسل.",
  optionalDims: "المقاسات المطلوبة (اختياري)",
  privacy: "سياسة الخصوصية",
  recipients: "سيستلم محمد ومهدي طلبك.",
  send: "إرسال الطلب",
  sending: "جارٍ الإرسال…",
  received: "تم استلام الطلب",
  success: "توصلنا بطلبك. ستتواصل معك الورشة عبر واتساب. احتفظ بهذا المرجع إذا أردت مراسلتنا قبل ذلك.",
  reference: "مرجع طلبك",
  failed: "تعذّر إرسال الطلب. حاول مرة أخرى أو تواصل معنا عبر واتساب.",
  invalidPhone: "أدخل رقم واتساب مع رمز الاتصال الدولي، مثل ‎+212‎ للمغرب.",
  invalidFile: "اختر صورة بصيغة JPEG أو PNG أو WebP لا تتجاوز ٨ ميبيبايت و٢٥ ميغابكسل.",
  changed: "تغيّر السعر التقديري. راجعه وأكد طلبك.",
  limited: "محاولات كثيرة. حاول مجدداً بعد بضع دقائق.",
  deliveryTitle: "أين تودّ استلام طاولتك؟",
  nationalTitle: "التوصيل داخل المغرب",
  national:
    "نوصّل إلى جميع أنحاء المغرب. {{moroccoTiming}} نوفر التركيب في مراكش والمساعدة عن بُعد في باقي المدن المغربية.",
  remoteTitle: "الطلب من الخارج للاستلام داخل المغرب",
  remote:
    "هل تطلب من الخارج لمنزل داخل المغرب؟ ننسّق معك ومع الشخص الذي سيستلم الطاولة.",
  intlTitle: "الشحن الدولي",
  intl: "نشحن إلى خارج المغرب. أخبرنا بوجهة الشحن عند تواصلنا معك. نحدّد تكلفة النقل ومدة التوصيل في عرض السعر لكل وجهة خارج المغرب.",
  guideTitle: "كيف تختار مقاسات طاولة الطعام؟",
  chair: "قِس عرض الكراسي مع مساند الذراعين والمسافة المتاحة بين أرجل الطاولة.",
  guideText:
    "حدّد مكان سطح الطاولة على الأرض. ضع الكراسي وجرّب الجلوس عند الطرف ثم اسحب الكرسي لتتأكد من سهولة المرور.",
  after: "بعد التسليم",
  care: "لأي سؤال عن العناية بطاولتك، أرسل لنا صورة لها.",
  about: "عن سطح الطاولة",
  grain:
    "تعرض الصور الطاولة وتشطيبها. تختلف عروق خشب الجوز وحوافه من لوح إلى آخر.",
  consentTitle: "قياس زيارات الموقع",
  consent: "يساعد قياس الزيارات الاختياري Benzart Decor على معرفة الصفحات التي يزورها المستخدمون وتحسين الموقع.",
  acceptMeasurement: "الموافقة على قياس الزيارات",
  refuseMeasurement: "رفض قياس الزيارات",
  accept: "أوافق",
  refuse: "أرفض",
  choices: "تفضيلات قياس الزيارات",
};
export const words = { fr, ar, en };
const finishes: Record<string, [string, string]> = {
  "Noyer seul": ["Natural walnut", "جوز طبيعي"],
  "Résine transparente": ["Clear resin", "راتنج شفاف"],
  "Résine fumée": ["Smoked resin", "راتنج داكن"],
  "Résine verte": ["Green resin", "راتنج أخضر"],
};
export function finishName(value: string, lang: Language, m?: Model) {
  return lang === "fr"
    ? value
    : m?.config.translations?.[lang]?.finishes[value] ||
        finishes[value]?.[lang === "en" ? 0 : 1] ||
        value;
}
export function photoAlt(m: Model, index: number, lang: Language) {
  if (lang === "fr") return m.config.images[index].alt;
  return (
    m.config.translations?.[lang]?.alts[m.config.images[index].path] || m.name
  );
}
export function priceText(
  p: { min: number; max: number } | null,
  lang: Language,
) {
  if (!p) return words[lang].noPrice;
  const n = new Intl.NumberFormat(lang === "ar" ? "ar" : lang);
  return (
    n.format(p.min / 100) +
    (lang === "fr" ? " à " : " – ") +
    n.format(p.max / 100) +
    (lang === "ar" ? " درهم مغربي (MAD)" : " MAD")
  );
}
export function measurements(d: Dims, lang: Language) {
  return (
    (["diametre", "longueur", "largeur", "cote", "hauteur"] as const)
      .filter((k) => d[k])
      .map(
        (k) =>
          (k === "diametre" ? "Ø " : "") +
          new Intl.NumberFormat(lang).format(d[k]!),
      )
      .join(" × ") +
    " " +
    words[lang].cm
  );
}

export function dimensionLabel(key: keyof Dims, lang: Language) {
  return `${words[lang].dimensions[key]} (${words[lang].cm})`;
}

export function namedRoundMeasurements(d: Dims, lang: Language) {
  const number = new Intl.NumberFormat(lang);
  return (["diametre", "hauteur"] as const).flatMap((key) => {
    const value = d[key];
    return value == null ? [] : [`${dimensionLabel(key, lang)} : ${number.format(value)}`];
  }).join(" · ");
}
