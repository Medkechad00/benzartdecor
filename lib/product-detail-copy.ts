import type { Language } from "./languages";

export const productDetailCopy = {
  fr: {
    invalidDimensions: "Entrez une mesure de 0,1 à 1 500 cm, avec une décimale au maximum.",
    unavailablePrice: "Le prix de cette configuration n’a pas pu être calculé.",
    afterRequest: "L’atelier vous écrit sur WhatsApp pour vérifier vos choix et la destination. Vous pouvez relire les dimensions, le prix et la livraison dans le devis PDF avant de donner votre accord.",
    nextHeading: "Après votre demande",
    questionsHeading: "Questions sur cette table",
    internationalTiming: "Pour une livraison à l’étranger, le délai figure dans le devis.",
    coffeeGuideAction: "Vérifier la place devant mon canapé",
    diningGuideAction: "Vérifier la place pour ma table et mes chaises",
    resumeConfiguration: "Reprendre ma configuration",
  },
  en: {
    invalidDimensions: "Enter a measurement from 0.1 to 1,500 cm, with up to one decimal place.",
    unavailablePrice: "We couldn’t calculate the price for these options.",
    afterRequest: "The workshop will message you on WhatsApp to check your choices and delivery destination. You can review the dimensions, price and delivery arrangements in your PDF quote before accepting.",
    nextHeading: "After you request a quote",
    questionsHeading: "Questions about this table",
    internationalTiming: "For international delivery, the quote sets out the timeframe.",
    coffeeGuideAction: "Check the space in front of my sofa",
    diningGuideAction: "Check the space for my table and chairs",
    resumeConfiguration: "Resume my configuration",
  },
  ar: {
    invalidDimensions: "أدخل قياسًا بين ٠٫١ و١٬٥٠٠ سم، بمنزلة عشرية واحدة كحدّ أقصى.",
    unavailablePrice: "تعذّر حساب السعر للمواصفات التي اخترتها.",
    afterRequest: "تراسلك الورشة عبر واتساب لتتأكد من اختياراتك ووجهة التوصيل. يمكنك مراجعة المقاسات والثمن وترتيبات التوصيل في عرض السعر بصيغة PDF قبل الموافقة.",
    nextHeading: "بعد إرسال طلبك",
    questionsHeading: "أسئلة عن هذه الطاولة",
    internationalTiming: "للتوصيل خارج المغرب، يحدّد عرض السعر مدة التوصيل.",
    coffeeGuideAction: "تحقّق من المساحة أمام أريكتك",
    diningGuideAction: "تحقّق من مساحة الطاولة والكراسي",
    resumeConfiguration: "تابع من المقاسات التي اخترتها",
  },
} satisfies Record<Language, Record<string, string>>;

/** Approved narratives for the two published commercial models. */
export const productStoryCopy = {
  "fr": {
    "rive": {
      "title": "Rive transparente, le plateau en photos",
      "paragraphs": [
        "Suivez le bord du noyer sur la photo de détail. La résine claire prolonge le plateau autour du bois et laisse son contour irrégulier visible dans la surface. La vue d’ensemble permet ensuite de voir comment cette ligne traverse la table entre les chaises.",
        "L’exemplaire photographié mesure 220 × 85 × 75 cm et repose sur un piètement en métal. Si vous souhaitez une pièce dans le même esprit, indiquez la dimension qui convient à votre salle à manger et ce que vous voulez retrouver dans le dessin du plateau. Le veinage, les nuances et le contour varient avec le bois sélectionné."
      ],
      "action": "Voir les détails du plateau"
    },
    "ronde": {
      "title": "Ronde fumée, une table basse devant le canapé",
      "paragraphs": [
        "Sur la photo, une bande de résine fumée traverse le plateau rond entre deux pièces de noyer. Les pieds fins en métal noir laissent le bord du plateau bien visible. L’exemplaire photographié fait 70 cm de diamètre et 47 cm de haut.",
        "Pour savoir comment ce format se place chez vous, tracez au sol un cercle de 70 cm de diamètre avec du ruban de masquage. Vérifiez le passage autour et comparez les 47 cm avec la hauteur d’assise de votre canapé. Si vous préférez un autre diamètre ou une autre hauteur, indiquez-les dans votre demande."
      ],
      "action": "Essayer mes dimensions"
    }
  },
  "en": {
    "rive": {
      "title": "Rive transparente, a closer look at the tabletop",
      "paragraphs": [
        "Follow the walnut edge in the detail photo. Clear resin extends the tabletop around the wood and keeps its irregular outline visible in the surface. The wider photo shows how that line runs through the table between the chairs.",
        "The photographed table measures 220 × 85 × 75 cm and has a metal base. If you’d like something in the same style, tell us what size works in your dining room and what you like about the tabletop. The grain, tones and outline will vary with the wood selected."
      ],
      "action": "See the tabletop details"
    },
    "ronde": {
      "title": "Ronde fumée in front of the sofa",
      "paragraphs": [
        "In the photo, a band of smoked resin runs between two pieces of walnut across the round top. The slim black metal legs leave the edge of the top in view. The photographed table is 70 cm in diameter and 47 cm high.",
        "To see how this size fits your room, mark a 70 cm circle on the floor with masking tape. Check how much space you have to walk around it and compare the 47 cm height with your sofa seat. Include your preferred diameter or height in the request if you’d like a different size."
      ],
      "action": "Try my dimensions"
    }
  },
  "ar": {
    "rive": {
      "title": "سطح طاولة Rive transparente عن قرب",
      "paragraphs": [
        "تتبّع حافة خشب الجوز في الصورة المقرّبة. يمتدّ الراتنج الشفاف حول الخشب، فتظلّ حافته غير المنتظمة ظاهرة داخل سطح الطاولة. وفي الصورة الكاملة يمكنك رؤية امتداد هذا الخطّ بين الكراسي.",
        "يبلغ مقاس الطاولة في الصورة 220 × 85 × 75 سم، وهي تستند إلى قاعدة معدنية. إذا أردت طاولة بهذا الطابع، أخبرنا بالمقاس المناسب لغرفة الطعام وما يعجبك في تصميم السطح. وتختلف العروق والدرجات اللونية وشكل الحواف باختلاف قطعة الخشب."
      ],
      "action": "شاهد تفاصيل السطح"
    },
    "ronde": {
      "title": "Ronde fumée، طاولة منخفضة أمام الأريكة",
      "paragraphs": [
        "في الصورة، يعبر شريط من الراتنج الدخاني السطح المستدير بين قطعتين من خشب الجوز. وتترك الأرجل الرفيعة من المعدن الأسود حافة السطح واضحة. قطر الطاولة المصوّرة 70 سم وارتفاعها 47 سم.",
        "لتتخيّل هذا المقاس في غرفتك، حدّد على الأرض بشريط لاصق دائرة قطرها 70 سم. تحقّق من مساحة المرور حولها، وقارن ارتفاع الطاولة البالغ 47 سم بارتفاع مقعد الأريكة. إذا أردت قطراً أو ارتفاعاً مختلفاً، أضف المقاس المفضّل إلى طلبك."
      ],
      "action": "جرّب مقاساتك"
    }
  }
} satisfies Record<Language, Record<"rive" | "ronde", {title: string; paragraphs: string[]; action: string}>>;
