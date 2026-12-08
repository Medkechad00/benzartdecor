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
    intro: "Une photo, un croquis ou quelques mesures suffisent pour commencer. Décrivez la table en noyer que vous imaginez et nous vous recontacterons pour préciser le plateau, la finition et le piètement.",
    formTitle: "Présentez votre projet",
    formIntro: "Laissez-nous un numéro où vous joindre et partagez les éléments que vous avez déjà.",
    prepareTitle: "Ce que vous pouvez déjà nous dire",
    prepare: [
      { title: "Le type de table et son usage", text: "Table à manger ou table basse, nombre de convives ou place devant le canapé." },
      { title: "La place disponible", text: "La longueur, la largeur ou le diamètre approximatifs nous aident à comprendre le format. Vous pouvez aussi indiquer l’espace autour de la table." },
      { title: "La destination", text: "Si vous connaissez déjà la ville et le pays de livraison, indiquez-les dans votre message." },
    ],
    modelTitle: "Vous avez choisi un modèle ?",
    modelText: "Ouvrez sa fiche pour ajuster les dimensions et choisir la finition. Votre demande reprend ces choix et l’estimation, si elle est disponible.",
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
    intro: "Start with a photo, a sketch or a few measurements. Tell us what you have in mind for your walnut table, and we’ll get in touch to discuss the top, finish and base.",
    formTitle: "Tell us about your project",
    formIntro: "Leave a number we can reach you on and share whatever details you have so far.",
    prepareTitle: "What to tell us now",
    prepare: [
      { title: "The table and how you’ll use it", text: "A dining table and how many people it should seat, or a coffee table and where it will sit by the sofa." },
      { title: "The space you have", text: "An approximate length, width or diameter helps us picture the size. You can also tell us how much room there is around the table." },
      { title: "The destination", text: "If you know the delivery city and country, include them in your message." },
    ],
    modelTitle: "Already picked a model?",
    modelText: "Open its page to adjust the dimensions and choose a finish. Your request includes those choices and the estimate, if one is available.",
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
    intro: "يمكنك البدء بصورة أو رسم أو بعض المقاسات التقريبية. صِف طاولة الجوز التي ترغب فيها وسنتواصل معك للاتفاق على السطح والتشطيب والقاعدة.",
    formTitle: "أرسل فكرة مشروعك",
    formIntro: "اترك رقماً يمكننا التواصل معك عبره، وأرسل ما لديك من تفاصيل.",
    prepareTitle: "ما الذي يمكنك إرساله الآن؟",
    prepare: [
      { title: "نوع الطاولة واستخدامها", text: "هل تريد طاولة طعام وكم شخصاً ستستقبل؟ أم تبحث عن طاولة منخفضة أمام الأريكة؟" },
      { title: "المساحة المتاحة", text: "ذكر الطول أو العرض أو القطر التقريبي يساعدنا على تصوّر الحجم. ويمكنك أيضاً تحديد المساحة حول الطاولة." },
      { title: "الوجهة", text: "إذا كنت تعرف مدينة التوصيل وبلدها، اذكرهما في رسالتك." },
    ],
    modelTitle: "هل اخترت تصميماً؟",
    modelText: "افتح صفحة التصميم لتعديل المقاسات واختيار التشطيب. يصلنا طلبك بهذه الاختيارات وبالسعر التقديري عند توفره.",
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
    phone: "Votre numéro de téléphone",
    phoneHint: "Ajoutez l’indicatif du pays pour que l’atelier puisse vous joindre.",
    projectNote: "Votre idée de table (facultatif)",
    projectNoteHint: "Indiquez l’usage, la forme souhaitée et, si vous la connaissez, la ville de livraison.",
    modelNote: "Précisions sur la demande (facultatif)",
    modelNoteHint: "Vous pouvez ajouter la ville de livraison ou un détail à discuter avec l’atelier.",
    photo: "Photo d’inspiration (facultatif)",
    photoHint: "Ajoutez une photo de la pièce, de la table qui vous inspire ou de votre croquis.",
    dimensions: "Dimensions approximatives (facultatif)",
    dimensionsHint: "Indiquez les mesures déjà connues, en centimètres.",
    failed: "Votre demande n’a pas pu être envoyée. Réessayez.",
    failedWithWhatsApp: "Votre demande n’a pas pu être envoyée. Réessayez ou contactez l’atelier sur WhatsApp.",
    contactAction: "Contacter l’atelier",
    deliveryAction: "Préparer la livraison",
  },
  en: {
    phone: "Your phone number",
    phoneHint: "Include your country calling code so we can reach you.",
    projectNote: "Your table idea (optional)",
    projectNoteHint: "Tell us how you’ll use it, which shape you like and the delivery city if you know it.",
    modelNote: "Details for the workshop (optional)",
    modelNoteHint: "You can include the delivery city or anything you’d like us to check.",
    photo: "Inspiration photo (optional)",
    photoHint: "Add a photo of the room, a table you like or a picture of your sketch.",
    dimensions: "Approximate dimensions (optional)",
    dimensionsHint: "Include any measurements you have, in centimetres.",
    failed: "Your request could not be sent. Please try again.",
    failedWithWhatsApp: "Your request could not be sent. Please try again or contact the workshop on WhatsApp.",
    contactAction: "Contact the workshop",
    deliveryAction: "Prepare for delivery",
  },
  ar: {
    phone: "رقم هاتفك",
    phoneHint: "أضف رمز الاتصال الدولي حتى تتمكن الورشة من التواصل معك.",
    projectNote: "فكرتك عن الطاولة (اختياري)",
    projectNoteHint: "اذكر استخدام الطاولة والشكل الذي تفضّله ومدينة التوصيل إذا كنت تعرفها.",
    modelNote: "تفاصيل للورشة (اختياري)",
    modelNoteHint: "يمكنك ذكر مدينة التوصيل أو أيّ تفصيل ترغب في مراجعته معنا.",
    photo: "صورة توضّح فكرتك (اختياري)",
    photoHint: "أضف صورة للغرفة أو لطاولة تعجبك أو لرسمك.",
    dimensions: "المقاسات التقريبية (اختياري)",
    dimensionsHint: "اكتب ما لديك من مقاسات بالسنتيمتر.",
    failed: "تعذّر إرسال الطلب. حاول مرة أخرى.",
    failedWithWhatsApp: "تعذّر إرسال الطلب. حاول مرة أخرى أو راسل الورشة عبر واتساب.",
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
    formIntro: "Votre demande reprend le modèle, les dimensions et la finition sélectionnés. L’atelier vous recontactera pour préciser le devis.",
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
    formIntro: "Your request includes the model, dimensions and finish you’ve selected. We’ll get in touch to work out the quote.",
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
    formIntro: "يصلنا طلبك بالتصميم والمقاسات والتشطيب الذي اخترته. سنتواصل معك لتحديد تفاصيل عرض السعر.",
    deliveryAction: "اطّلع على تفاصيل التوصيل",
    relatedTitle: "طاولات أخرى للمقارنة",
    backAction: "عُد إلى المجموعة",
  },
} satisfies Record<Language, ProductCopy>;
