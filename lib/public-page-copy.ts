import type { Language } from "./languages";

type Item = { title: string; text: string };
type ActionItem = Item & { action: string };

type PublicPageCopy = {
  delivery: {
    title: string;
    meta: string;
    intro: string;
    jump: string;
    jumps: [string, string, string];
    photoAlt: string;
    destinationsTitle: string;
    destinations: [Item, Item, Item];
    prepareTitle: string;
    prepareIntro: string;
    prepare: Item[];
    priceTitle: string;
    priceText: string;
    nextTitle: string;
    nextText: string;
    nextAction: string;
    secondaryAction: string;
  };
  contact: {
    title: string;
    meta: string;
    intro: string;
    methods: [ActionItem, ActionItem, ActionItem];
    message: string;
    prepareTitle: string;
    prepare: Item[];
    nextTitle: string;
    nextText: string;
    nextAction: string;
    secondaryAction: string;
  };
  projects: {
    title: string;
    meta: string;
    intro: string;
    view: string;
    quoteTitle: string;
    originalAction: string;
    modelAction: string;
    nextTitle: string;
    nextText: string;
    nextAction: string;
    all: string;
  };
  missing: { title: string; intro: string; home: string; collections: string; contact: string };
};

export const publicPageCopy = {
  fr: {
    delivery: {
      title: "Livraison de votre table au Maroc et à l’international",
      meta: "Préparez la livraison de votre table en noyer. Délais au Maroc, montage à Marrakech et informations à transmettre pour une expédition à l’étranger.",
      intro: "Indiquez-nous où votre table doit arriver. Avec la destination, les dimensions envisagées et les contraintes d’accès, l’atelier peut préciser la livraison dans votre devis PDF.",
      jump: "Préparer ma livraison",
      jumps: ["Au Maroc", "À l’international", "Informations à transmettre"],
      photoAlt: "Vue de dessus du plateau allongé en noyer de Rive transparente, entouré de chaises",
      destinationsTitle: "Où recevrez-vous votre table ?",
      destinations: [
        { title: "Recevoir votre table au Maroc", text: "Nous livrons partout au Maroc. {{moroccoTiming}} À Marrakech, l’atelier peut assurer le montage. Dans les autres villes, nous pouvons vous guider à distance ou vous pouvez faire appel à un artisan de votre choix." },
        { title: "Commande depuis l’étranger, réception au Maroc", text: "Vous pouvez choisir votre table à distance et recevoir votre devis en PDF. Nous convenons avec vous de l’adresse au Maroc et des coordonnées de la personne qui réceptionnera la table." },
        { title: "Expédition internationale", text: "Communiquez le pays et la ville de destination. Nous étudions le transport selon le format de la table, puis nous précisons son coût, le délai et les prestations incluses dans le devis. Vérifiez avec l’atelier les frais à destination et les modalités de réception avant de valider." },
      ],
      prepareTitle: "Ce qu’il faut indiquer à l’atelier",
      prepareIntro: "Vous pouvez commencer avec des mesures approximatives. Signalez les points d’accès à vérifier avant la livraison.",
      prepare: [
        { title: "Destination et réception", text: "Indiquez la ville et le pays. Si une autre personne doit recevoir la table, signalez-le lors de l’échange." },
        { title: "Modèle et dimensions", text: "Donnez le nom du modèle ou décrivez le plateau envisagé, avec ses dimensions approximatives." },
        { title: "Accès à la pièce", text: "Précisez l’étage, la présence d’un ascenseur, les portes étroites et les escaliers avec un virage. Des mesures ou une photo peuvent aider." },
      ],
      priceTitle: "Où figure le coût de livraison ?",
      priceText: "L’estimation en MAD sur une fiche concerne la table aux dimensions choisies, {{estimateLabel}}. Le devis PDF confirme la finition. {{quoteFees}}",
      nextTitle: "Transmettez votre destination",
      nextText: "Si vous avez un modèle en tête, ouvrez sa fiche pour joindre vos choix à la demande. Vous pouvez aussi présenter votre projet avec la ville et le pays de réception.",
      nextAction: "Présenter mon projet",
      secondaryAction: "Poser une question à l’atelier",
    },
    contact: {
      title: "Contacter l’atelier Benzart Decor",
      meta: "Joignez l’atelier Benzart Decor pour parler d’une table sur mesure, poser une question de livraison ou suivre un devis.",
      intro: "Vous avez une question sur une table, une livraison ou un devis en cours ? Choisissez le moyen qui vous convient pour joindre l’atelier à Marrakech.",
      methods: [
        { title: "WhatsApp", text: "Écrivez-nous si vous voulez partager une photo, un croquis ou un détail de votre pièce.", action: "Écrire sur WhatsApp" },
        { title: "Téléphone", text: "Appelez-nous pour parler directement de votre table ou de sa réception.", action: "Appeler l’atelier" },
        { title: "E-mail", text: "Envoyez-nous votre question ou reprenez un échange en ajoutant votre référence.", action: "Écrire par e-mail" },
      ],
      message: "Bonjour, je souhaite poser une question à l’atelier Benzart Decor.",
      prepareTitle: "Que mettre dans votre premier message ?",
      prepare: [
        { title: "Vous choisissez une table", text: "Indiquez le modèle ou la forme qui vous plaît, les dimensions même approximatives et la ville de livraison. Une photo de la pièce ou d’inspiration peut aider." },
        { title: "Vous avez déjà un devis", text: "Indiquez la référence de votre devis et le point à vérifier. Pour une réception en cours, précisez le lieu de livraison." },
        { title: "Vous souhaitez voir l’atelier", text: "Les visites à Marrakech se font sur rendez-vous. Contactez-nous pour convenir d’une date." },
      ],
      nextTitle: "Vous avez déjà une idée de table ?",
      nextText: "Le formulaire de projet permet de regrouper vos mesures et une photo. Si vous avez choisi un modèle, partez plutôt de sa fiche pour transmettre ses dimensions et sa finition.",
      nextAction: "Présenter mon projet",
      secondaryAction: "Voir les tables à manger",
    },
    projects: {
      title: "Des tables Benzart Decor chez leurs propriétaires",
      meta: "Découvrez des tables en noyer Benzart Decor dans leur pièce et retrouvez les modèles qui ont servi de point de départ.",
      intro: "Regardez les tables dans leur pièce et retrouvez, lorsqu’ils sont renseignés, les dimensions et les mots de leurs propriétaires.",
      view: "Voir cette réalisation",
      quoteTitle: "Les mots du client",
      originalAction: "Lire le témoignage original",
      modelAction: "Voir le modèle",
      nextTitle: "Une table pour votre pièce",
      nextText: "Indiquez le modèle ou le détail qui vous intéresse et les dimensions que vous avez en tête. L’atelier vous aidera à préciser votre projet.",
      nextAction: "Présenter mon projet",
      all: "Toutes les réalisations",
    },
    missing: {
      title: "Cette page est introuvable",
      intro: "Vous pouvez revenir à l’accueil ou retrouver une table dans les collections.",
      home: "Revenir à l’accueil",
      collections: "Voir les tables à manger",
      contact: "Contacter l’atelier",
    },
  },
  en: {
    delivery: {
      title: "Table delivery across Morocco and abroad",
      meta: "Plan delivery for your Benzart Decor walnut table. Find out about timing in Morocco, assembly in Marrakech and the details needed for international shipping.",
      intro: "Tell us where your table needs to go. The destination, approximate table size and access to the room help us work out the delivery arrangements for your PDF quote.",
      jump: "Prepare for delivery",
      jumps: ["Within Morocco", "International shipping", "Details to share"],
      photoAlt: "Overhead view of the long Rive transparente walnut top with chairs around it",
      destinationsTitle: "Where will you receive your table?",
      destinations: [
        { title: "Delivery within Morocco", text: "We deliver across Morocco. {{moroccoTiming}} We can arrange assembly in Marrakech. Elsewhere in Morocco, we can guide you remotely, or you can work with an installer of your choice." },
        { title: "Ordering from abroad for delivery in Morocco", text: "Choose your table remotely and receive your PDF quote. We’ll agree on the Moroccan delivery address and the contact details of the person who will receive it." },
        { title: "International shipping", text: "Send us the destination country and city. We’ll look at shipping options for the table size and confirm the shipping cost and delivery timeframe in your quote, along with the services included. Check any charges at the destination and the handover arrangements with us before accepting." },
      ],
      prepareTitle: "Details to share with the workshop",
      prepareIntro: "Approximate measurements are enough to start. Flag anything about the route into the room that needs checking before delivery.",
      prepare: [
        { title: "Destination and handover", text: "Give us the city and country. Let us know if someone else will receive the table." },
        { title: "Table design and size", text: "Name the model or describe the tabletop you have in mind and give us its approximate dimensions." },
        { title: "Access to the room", text: "Tell us which floor it’s on and mention a lift, narrow doorways or turns on the stairs. Measurements or a photo can help." },
      ],
      priceTitle: "Where to find the delivery cost",
      priceText: "A model page shows the estimate in MAD for the table in your selected size, {{estimateLabel}}. The PDF quote confirms the finish. {{quoteFees}}",
      nextTitle: "Share your delivery destination",
      nextText: "If you’ve chosen a table, open its model page to send your choices with the request. You can also send us your project with the delivery city and country.",
      nextAction: "Tell us about your project",
      secondaryAction: "Ask the workshop",
    },
    contact: {
      title: "Contact the Benzart Decor workshop",
      meta: "Contact the Benzart Decor workshop in Marrakech about a custom walnut table, delivery arrangements or an existing quote.",
      intro: "For questions about a table, delivery or an existing quote, choose how you’d like to reach the workshop in Marrakech.",
      methods: [
        { title: "WhatsApp", text: "Message us here if you’d like to share a photo, a sketch or a detail about your room.", action: "Message us on WhatsApp" },
        { title: "Phone", text: "Call to speak to us about your table or its delivery.", action: "Call the workshop" },
        { title: "Email", text: "Send us a question or include your reference to follow up on an earlier conversation.", action: "Email the workshop" },
      ],
      message: "Hello, I have a question for the Benzart Decor workshop.",
      prepareTitle: "What to put in your first message",
      prepare: [
        { title: "You’re choosing a table", text: "Share the design or shape you like, the approximate dimensions and the delivery city. A photo of the room or an inspiration image can help." },
        { title: "You already have a quote", text: "Include your quote reference and the detail you want us to check. If delivery is underway, tell us where the table is going." },
        { title: "You’d like to visit the workshop", text: "Visits in Marrakech are by appointment. Contact us to arrange a date." },
      ],
      nextTitle: "Have a table in mind?",
      nextText: "Use the project form to share measurements and a photo together. If you’ve picked a model, start from its page to send the size and finish you’ve selected.",
      nextAction: "Tell us about your project",
      secondaryAction: "Browse dining tables",
    },
    projects: {
      title: "Benzart Decor tables in their owners’ homes",
      meta: "See Benzart Decor walnut tables in their rooms and find the models that were the starting point for each project.",
      intro: "See the tables in their rooms, with dimensions and comments from their owners where available.",
      view: "View this project",
      quoteTitle: "What the owner said",
      originalAction: "Read the original testimonial",
      modelAction: "View the model",
      nextTitle: "A table for your room",
      nextText: "Tell us which model or detail caught your eye and give us an idea of the size. We’ll help you work out the details.",
      nextAction: "Tell us about your project",
      all: "All completed projects",
    },
    missing: {
      title: "Page not found",
      intro: "Return to the homepage or browse the collections to find a table.",
      home: "Back to the homepage",
      collections: "Browse dining tables",
      contact: "Contact the workshop",
    },
  },
  ar: {
    delivery: {
      title: "توصيل طاولتك داخل المغرب وإلى الخارج",
      meta: "تعرّف على مدة التوصيل داخل المغرب وخيارات التركيب في مراكش والمعلومات اللازمة لتحديد تكلفة شحن طاولتك إلى الخارج.",
      intro: "أخبرنا أين تريد استلام الطاولة. تساعدنا الوجهة والمقاسات التقريبية وطريقة الوصول إلى الغرفة على تحديد ترتيبات التوصيل في عرض السعر.",
      jump: "جهّز معلومات التوصيل",
      jumps: ["داخل المغرب", "الشحن الدولي", "معلومات التوصيل"],
      photoAlt: "منظر من الأعلى لسطح طاولة طويلة من خشب الجوز تحيط بها الكراسي",
      destinationsTitle: "أين ستستلم طاولتك؟",
      destinations: [
        { title: "التوصيل داخل المغرب", text: "نوصّل إلى جميع أنحاء المغرب. {{moroccoTiming}} يمكننا تركيب الطاولة في مراكش. وفي المدن الأخرى، يمكننا إرشادك عن بُعد أو يمكنك الاستعانة بحرفي تختاره." },
        { title: "الطلب من الخارج للاستلام داخل المغرب", text: "يمكنك اختيار الطاولة عن بُعد واستلام عرض السعر بصيغة PDF. نتفق معك على عنوان التوصيل في المغرب وبيانات الشخص الذي سيستلم الطاولة." },
        { title: "الشحن إلى خارج المغرب", text: "أرسل لنا بلد الوجهة ومدينتها. ندرس خيارات النقل حسب مقاس الطاولة ونبيّن التكلفة والمدة والخدمات المشمولة في عرض السعر. اسألنا عن الرسوم في الوجهة وترتيبات الاستلام قبل الموافقة على العرض." },
      ],
      prepareTitle: "ما المعلومات التي تحتاجها الورشة؟",
      prepareIntro: "تكفي المقاسات التقريبية في البداية. أخبرنا بما ينبغي التحقق منه في طريق إدخال الطاولة إلى الغرفة.",
      prepare: [
        { title: "الوجهة والاستلام", text: "اذكر المدينة والبلد، وأخبرنا إذا كان شخص آخر سيستلم الطاولة." },
        { title: "التصميم والمقاسات", text: "اذكر اسم التصميم أو صِف شكل سطح الطاولة الذي تفضّله، وأضف المقاسات التقريبية." },
        { title: "الوصول إلى الغرفة", text: "اذكر الطابق وما إذا كان المبنى يضم مصعداً، وأشر إلى الأبواب الضيقة وانعطافات الدرج. يمكن أن تساعدنا القياسات أو صورة للممر." },
      ],
      priceTitle: "أين تجد تكلفة التوصيل؟",
      priceText: "يعرض السعر التقديري بالدرهم المغربي ثمن الطاولة بالمقاسات المختارة، {{estimateLabel}}. يؤكّد عرض السعر بصيغة PDF التشطيب. {{quoteFees}}",
      nextTitle: "أرسل لنا وجهة التوصيل",
      nextText: "إذا اخترت طاولة، افتح صفحتها لإرسال المقاسات والتشطيب مع الطلب. ويمكنك أيضاً إرسال فكرة مشروعك مع مدينة الاستلام وبلدها.",
      nextAction: "أرسل فكرة مشروعك",
      secondaryAction: "اطرح سؤالاً على الورشة",
    },
    contact: {
      title: "تواصل مع ورشة بنزرت ديكور",
      meta: "تواصل مع ورشة بنزرت ديكور في مراكش للاستفسار عن طاولة حسب المقاس أو التوصيل أو متابعة عرض سعر.",
      intro: "هل لديك سؤال عن طاولة أو توصيل أو عرض سعر؟ اختر الطريقة المناسبة للتواصل مع الورشة في مراكش.",
      methods: [
        { title: "واتساب", text: "راسلنا إذا أردت إرسال صورة أو رسم أو توضيح أحد تفاصيل الغرفة.", action: "راسلنا عبر واتساب" },
        { title: "الهاتف", text: "اتصل بنا للتحدث مباشرةً عن طاولتك أو ترتيبات استلامها.", action: "اتصل بالورشة" },
        { title: "البريد الإلكتروني", text: "أرسل استفسارك، أو أضف رقم المرجع لمتابعة موضوع تحدثنا عنه سابقاً.", action: "راسل الورشة بالبريد الإلكتروني" },
      ],
      message: "مرحباً، لدي استفسار لورشة بنزرت ديكور.",
      prepareTitle: "ماذا تذكر في رسالتك الأولى؟",
      prepare: [
        { title: "تختار طاولة", text: "اذكر التصميم أو الشكل الذي يعجبك، والمقاسات التقريبية، ومدينة التوصيل. قد تساعد صورة الغرفة أو صورة لتصميم يعجبك." },
        { title: "لديك عرض سعر", text: "اذكر رقم مرجع العرض والتفصيل الذي ترغب في مراجعته. إذا كنت تتابع توصيلاً جارياً، اذكر مكان الاستلام." },
        { title: "ترغب في زيارة الورشة", text: "تتم زيارة الورشة في مراكش بموعد مسبق. تواصل معنا للاتفاق على موعد." },
      ],
      nextTitle: "هل لديك فكرة عن طاولتك؟",
      nextText: "يمكنك إرسال المقاسات والصورة معاً في نموذج المشروع. وإذا اخترت تصميماً، أرسل طلبك من صفحته لتصلنا المقاسات والتشطيب اللذان اخترتهما.",
      nextAction: "أرسل فكرة مشروعك",
      secondaryAction: "تصفّح طاولات الطعام",
    },
    projects: {
      title: "طاولات بنزرت ديكور في بيوت أصحابها",
      meta: "شاهد طاولات بنزرت ديكور من خشب الجوز في بيوت أصحابها وتعرّف على التصاميم التي انطلقت منها المشاريع.",
      intro: "شاهد الطاولات في غرف أصحابها، وتعرّف على مقاساتها واقرأ تعليقاتهم حين تتوفر.",
      view: "شاهد هذا المشروع",
      quoteTitle: "كلمة صاحب الطاولة",
      originalAction: "اقرأ الشهادة بلغتها الأصلية",
      modelAction: "شاهد التصميم",
      nextTitle: "طاولة تناسب غرفتك",
      nextText: "اذكر التصميم أو التفصيل الذي أعجبك والمقاسات التي تفكّر فيها. نساعدك في الورشة على تحديد مواصفات طاولتك.",
      nextAction: "أرسل فكرة مشروعك",
      all: "كل المشاريع المنجزة",
    },
    missing: {
      title: "الصفحة غير موجودة",
      intro: "يمكنك العودة إلى الصفحة الرئيسية أو تصفّح المجموعات لاختيار طاولة.",
      home: "عُد إلى الرئيسية",
      collections: "تصفّح طاولات الطعام",
      contact: "تواصل مع الورشة",
    },
  },
} satisfies Record<Language, PublicPageCopy>;
