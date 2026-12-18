import type { Language } from "./languages";

type ProjectCopy = {
  title: string;
  meta: string;
  intro: string;
  formTitle: string;
  formIntro: string;
  prepareTitle: string;
  prepare: { title: string; text: string }[];
  modelTitle: string;
  modelText: string;
  processTitle: string;
  processText: string;
  workshopAction: string;
  chatAction: string;
  chatMessage: string;
  photoAlt: string;
};

export const projectCopy = {
  fr: {
    title: "Une table sur mesure pour votre pièce",
    meta: "Présentez votre projet de table en noyer à notre atelier de Marrakech. Une idée, un croquis ou des dimensions approximatives suffisent pour commencer.",
    intro: "Vous avez une idée de plateau, des chaises à garder ou un coin de salon à aménager ? Montrez-nous la pièce ou envoyez un croquis. Nous pourrons discuter du format, de la finition et du piètement.",
    formTitle: "Présentez votre projet",
    formIntro: "Préparez votre message, puis ouvrez WhatsApp. Vous pourrez y joindre une photo et échanger avec l’atelier avant de confirmer un devis.",
    prepareTitle: "Ce que vous pouvez déjà nous dire",
    prepare: [
      { title: "Le type de table et son usage", text: "Table à manger ou table basse, nombre de convives ou place devant le canapé." },
      { title: "La place disponible", text: "La longueur, la largeur ou le diamètre approximatifs nous aident à comprendre le format. Vous pouvez aussi indiquer l’espace autour de la table." },
      { title: "La destination", text: "Si vous connaissez déjà la ville et le pays de livraison, indiquez-les dans votre message." },
    ],
    modelTitle: "Vous avez choisi un modèle ?",
    modelText: "Essayez vos dimensions sur sa fiche et regardez les options proposées. La demande reprend vos choix et le prix indicatif disponible.",
    processTitle: "De votre idée au devis",
    processText: "Nous précisons la table avec vous. Le devis PDF confirme la finition, le prix et la livraison. La fabrication commence après acceptation du devis et réception de l’acompte.",
    workshopAction: "Voir les étapes de commande",
    chatAction: "Présenter mon idée sur WhatsApp",
    chatMessage: "Bonjour, je souhaite discuter d’un projet de table sur mesure.",
    photoAlt: "Table en noyer fabriquée par Benzart Decor",
  },
  en: {
    title: "A custom walnut table for your room",
    meta: "Tell our Marrakech workshop about your custom walnut table. A rough idea, a sketch or approximate measurements is enough to get started.",
    intro: "Have a tabletop in mind, chairs you want to keep or a spot to fill by the sofa? Show us the room or send a sketch so we can talk through the size, finish and legs.",
    formTitle: "Tell us about your project",
    formIntro: "Prepare your message, then open WhatsApp. You can attach a photo there and discuss the project with the workshop before confirming a quote.",
    prepareTitle: "What to tell us now",
    prepare: [
      { title: "The table and how you’ll use it", text: "A dining table and how many people it should seat, or a coffee table and where it will sit by the sofa." },
      { title: "The space you have", text: "An approximate length, width or diameter helps us picture the size. You can also tell us how much room there is around the table." },
      { title: "The destination", text: "If you know the delivery city and country, include them in your message." },
    ],
    modelTitle: "Already picked a model?",
    modelText: "Try your measurements on the model page and check which options are available. Your request carries over your choices and any price shown for them.",
    processTitle: "From your idea to a quote",
    processText: "We’ll work out the table details with you. Your PDF quote confirms the finish, price and delivery arrangements. We start making your table once you accept the quote and we receive the deposit.",
    workshopAction: "See how ordering works",
    chatAction: "Tell us about your idea on WhatsApp",
    chatMessage: "Hello, I’d like to discuss a custom table with your workshop.",
    photoAlt: "Walnut table made by Benzart Decor",
  },
  ar: {
    title: "طاولة من خشب الجوز على مقاس غرفتك",
    meta: "أرسل فكرة طاولتك من خشب الجوز إلى ورشتنا في مراكش. يمكنك البدء بفكرة أو رسم أو مقاسات تقريبية.",
    intro: "هل اخترت شكل السطح، أم لديك كراسٍ تودّ الاحتفاظ بها أو مساحة أمام الأريكة؟ أرسل صورة للمكان أو رسماً لنناقش معك المقاسات والتشطيب والأرجل.",
    formTitle: "أرسل فكرة مشروعك",
    formIntro: "حضّر رسالتك ثم افتح واتساب. يمكنك إرفاق صورة هناك ومناقشة المشروع مع الورشة قبل تأكيد عرض السعر.",
    prepareTitle: "ما الذي يمكنك إرساله الآن؟",
    prepare: [
      { title: "نوع الطاولة واستخدامها", text: "هل تريد طاولة طعام وكم شخصاً ستستقبل؟ أم تبحث عن طاولة منخفضة أمام الأريكة؟" },
      { title: "المساحة المتاحة", text: "ذكر الطول أو العرض أو القطر التقريبي يساعدنا على تصوّر الحجم. ويمكنك أيضاً تحديد المساحة حول الطاولة." },
      { title: "الوجهة", text: "إذا كنت تعرف مدينة التوصيل وبلدها، اذكرهما في رسالتك." },
    ],
    modelTitle: "هل اخترت تصميماً؟",
    modelText: "جرّب مقاساتك في صفحة الطاولة واطّلع على الخيارات المتاحة. يصلنا الطلب باختياراتك وبالسعر التقديري إذا ظهر لها سعر.",
    processTitle: "من الفكرة إلى عرض السعر",
    processText: "نتفق معك على تفاصيل الطاولة. يؤكد عرض السعر التشطيب والثمن وترتيبات التوصيل. نبدأ التصنيع بعد موافقتك على العرض واستلام العربون.",
    workshopAction: "اطّلع على خطوات الطلب",
    chatAction: "أرسل فكرتك عبر واتساب",
    chatMessage: "مرحباً، أودّ التحدث معكم عن مشروع طاولة حسب المقاس.",
    photoAlt: "طاولة من خشب الجوز من صنع بنزرت ديكور",
  },
} satisfies Record<Language, ProjectCopy>;

type RequestCopy = {
  phone: string;
  phoneHint: string;
  projectNote: string;
  projectNoteHint: string;
  modelNote: string;
  modelNoteHint: string;
  photo: string;
  photoHint: string;
  dimensions: string;
  dimensionsHint: string;
  failed: string;
  failedWithWhatsApp: string;
  contactAction: string;
  deliveryAction: string;
};

export const requestCopy = {
  fr: {
    phone: "Votre numéro WhatsApp",
    phoneHint: "Indiquez le numéro sur lequel l’atelier peut vous écrire, avec l’indicatif du pays.",
    projectNote: "Votre idée de table (facultatif)",
    projectNoteHint: "Indiquez l’usage, la forme souhaitée et, si vous la connaissez, la ville de livraison.",
    modelNote: "Précisions sur la demande (facultatif)",
    modelNoteHint: "Ajoutez la ville de livraison et, hors Maroc, le pays. Vous pouvez aussi signaler un détail à vérifier.",
    photo: "Photo d’inspiration (facultatif)",
    photoHint: "Ajoutez une photo de la pièce, de la table qui vous inspire ou de votre croquis.",
    dimensions: "Dimensions approximatives (facultatif)",
    dimensionsHint: "Indiquez les mesures déjà connues, en centimètres.",
    failed: "L’envoi a échoué. Réessayez avec les mêmes informations.",
    failedWithWhatsApp: "L’envoi a échoué. Réessayez avec les mêmes informations ou écrivez à l’atelier.",
    contactAction: "Contacter l’atelier",
    deliveryAction: "Préparer la livraison",
  },
  en: {
    phone: "Your WhatsApp number",
    phoneHint: "Use the number the workshop can message, including its country code.",
    projectNote: "Your table idea (optional)",
    projectNoteHint: "Tell us how you’ll use it, which shape you like and the delivery city if you know it.",
    modelNote: "Details for the workshop (optional)",
    modelNoteHint: "Add the delivery city and, for international deliveries, the country. You can also tell us what you’d like to check.",
    photo: "Inspiration photo (optional)",
    photoHint: "Add a photo of the room, a table you like or a picture of your sketch.",
    dimensions: "Approximate dimensions (optional)",
    dimensionsHint: "Include any measurements you have, in centimetres.",
    failed: "Your request could not be sent. Try again with the same details.",
    failedWithWhatsApp: "Your request could not be sent. Try again with the same details or message the workshop.",
    contactAction: "Contact the workshop",
    deliveryAction: "Prepare for delivery",
  },
  ar: {
    phone: "رقم واتساب",
    phoneHint: "أدخل الرقم الذي يمكن للورشة مراسلتك عليه مع رمز البلد.",
    projectNote: "فكرتك عن الطاولة (اختياري)",
    projectNoteHint: "اذكر استخدام الطاولة والشكل الذي تفضّله ومدينة التوصيل إذا كنت تعرفها.",
    modelNote: "تفاصيل للورشة (اختياري)",
    modelNoteHint: "اذكر مدينة التوصيل والبلد إذا كان التوصيل خارج المغرب. يمكنك أيضاً إضافة أي تفصيل تريد مراجعته معنا.",
    photo: "صورة توضّح فكرتك (اختياري)",
    photoHint: "أضف صورة للغرفة أو لطاولة تعجبك أو لرسمك.",
    dimensions: "المقاسات التقريبية (اختياري)",
    dimensionsHint: "اكتب ما لديك من مقاسات بالسنتيمتر.",
    failed: "تعذّر إرسال الطلب. أعد المحاولة بالمعلومات نفسها.",
    failedWithWhatsApp: "تعذّر إرسال الطلب. أعد المحاولة بالمعلومات نفسها أو راسل الورشة.",
    contactAction: "تواصل مع الورشة",
    deliveryAction: "جهّز معلومات التوصيل",
  },
} satisfies Record<Language, RequestCopy>;

type ProductCopy = {
  measure: string;
  diningGuide: string;
  coffeeGuide: string;
  guideAction: string;
  formTitle: string;
  formIntro: string;
  deliveryAction: string;
  relatedTitle: string;
  backAction: string;
};

export const productCopy = {
  fr: {
    measure: "Renseignez les dimensions en centimètres et choisissez une finition pour consulter l’estimation disponible.",
    diningGuide: "Pour choisir la longueur et la largeur, mesurez vos chaises et le passage quand elles sont reculées.",
    coffeeGuide: "Mesurez la place devant le canapé, la hauteur de son assise et l’espace nécessaire pour circuler.",
    guideAction: "Choisir mes dimensions",
    formTitle: "Votre demande de devis",
    formIntro: "Vous envoyez vos choix tels qu’ils sont affichés. Ajoutez votre ville de livraison pour que l’atelier puisse préciser le devis avec vous.",
    deliveryAction: "Voir les modalités de livraison",
    relatedTitle: "D’autres tables à comparer",
    backAction: "Revenir à la collection",
  },
  en: {
    measure: "Enter the dimensions in centimetres and choose a finish to see the estimate where available.",
    diningGuide: "To choose a length and width, measure your chairs and check how much room you have with them pulled out.",
    coffeeGuide: "Measure the space in front of the sofa, the seat height and the room you need to walk around the table.",
    guideAction: "Choose my table size",
    formTitle: "Your quote request",
    formIntro: "Your request includes the choices shown here. Add the delivery city so the workshop can discuss the quote with you.",
    deliveryAction: "See delivery details",
    relatedTitle: "Other tables to compare",
    backAction: "Back to the collection",
  },
  ar: {
    measure: "أدخل المقاسات بالسنتيمتر واختر التشطيب للاطّلاع على السعر التقديري عند توفره.",
    diningGuide: "لاختيار الطول والعرض، قِس كراسيك والمساحة التي تبقى للمرور بعد سحبها.",
    coffeeGuide: "قِس المساحة أمام الأريكة وارتفاع مقعدها والفراغ الذي تحتاجه للمرور حول الطاولة.",
    guideAction: "اختر مقاسات طاولتك",
    formTitle: "طلب عرض السعر",
    formIntro: "يصلنا الطلب بالاختيارات المعروضة هنا. أضف مدينة التوصيل كي تناقش معك الورشة تفاصيل عرض السعر.",
    deliveryAction: "اطّلع على تفاصيل التوصيل",
    relatedTitle: "طاولات أخرى للمقارنة",
    backAction: "عُد إلى المجموعة",
  },
} satisfies Record<Language, ProductCopy>;
