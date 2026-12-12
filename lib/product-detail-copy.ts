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
