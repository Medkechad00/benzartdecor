import type { Language } from "./languages";
import { collectionNoticeCopy } from "./collection-notice-copy";

export type LegalSectionCopy = { id: string; title: string; paragraphs: string[] };
export type LegalPageCopy = { title: string; meta: string; intro: string; sections: LegalSectionCopy[] };
export type LegalLocaleCopy = { privacy: LegalPageCopy; legal: LegalPageCopy; collectionNotice: string };

export const legalCopy: Record<Language, LegalLocaleCopy> = {
  fr: {
    collectionNotice: collectionNoticeCopy.fr,
    privacy: {
      title: "Confidentialité et données personnelles",
      meta: "Comprenez quelles données Benzart Decor reçoit lors d’une demande, leur utilisation, le rôle de WhatsApp et la manière d’exercer vos droits.",
      intro: "Cette page suit vos informations depuis la préparation d’une table jusqu’aux échanges avec l’atelier. Envoyer un formulaire, ouvrir WhatsApp et accepter un devis sont des actions distinctes.",
      sections: [
        { id: "controller", title: "Le responsable du traitement", paragraphs: ["Mehdi Elmoudden, auto-entrepreneur et propriétaire de Benzart Decor, est responsable du traitement de vos données. Son adresse professionnelle est Route Dourika, km 10, Marrakech, Maroc. Vous pouvez le joindre à {email} ou au {phone}."] },
        { id: "collected-data", title: "Les informations de votre demande", paragraphs: ["Le numéro de téléphone est obligatoire pour envoyer le formulaire et permettre à l’atelier de vous recontacter. La note est facultative ; pour un projet sur inspiration, les dimensions complémentaires le sont aussi. Vous pouvez joindre une photo JPEG, PNG ou WebP de 8 Mio maximum. Son contenu est vérifié et l’image est réencodée sans ses métadonnées intégrées.", "Pour une table du catalogue, la demande reprend le modèle, les dimensions, la finition et l’estimation disponible au moment de l’envoi. Le site enregistre aussi la langue, la page d’arrivée et une origine de visite classée par catégorie, afin de situer la demande."] },
        { id: "submission", title: "De l’envoi à la réception par l’atelier", paragraphs: ["Le formulaire enregistre votre demande dans un espace privé. La confirmation accompagnée d’une référence indique que cet enregistrement a réussi. Ces informations servent à vous répondre, préciser le projet, préparer le devis et suivre la commande si vous la confirmez.", "Les personnes habilitées de l’atelier consultent les demandes, les devis et les photos dans cet espace. Lorsque les alertes internes sont actives, l’e-mail d’alerte contient uniquement la référence et un lien vers le dossier privé."] },
        { id: "whatsapp", title: "Ce qui se passe sur WhatsApp", paragraphs: ["Le lien WhatsApp ouvre le service avec un message prérempli. Le clic seul n’envoie pas ce message et n’enregistre pas une demande par le formulaire : vous choisissez ensuite de l’envoyer dans WhatsApp. L’atelier peut reprendre les informations de l’échange dans un dossier de suivi.", "Si vous utilisez WhatsApp, ce service traite aussi les données selon ses propres conditions et peut les traiter hors du Maroc. Vous pouvez utiliser le formulaire du site ou écrire à {email} pour contacter l’atelier."] },
        { id: "browser", title: "Vos choix dans le navigateur et la mesure d’audience", paragraphs: [
          "Le navigateur conserve temporairement la configuration en cours, le retour depuis un guide, la référence d’une demande et l’origine de la visite pour vous permettre de retrouver vos choix. Des contrôles techniques limitent les envois abusifs.",
          "Netlify Web Analytics établit des statistiques de fréquentation à partir des journaux des serveurs qui livrent les pages. Netlify utilise notamment l’adresse IP pour dénombrer les visiteurs. Cette mesure s’effectue côté serveur, sans cookie d’audience ni script de suivi dans votre navigateur. Les informations saisies dans une demande ne sont pas envoyées à cet outil.",
        ] },
        { id: "service-providers", title: "Hébergement et prestataires techniques", paragraphs: [
          "Netlify héberge la version en ligne du site. Supabase héberge la base de données et les fichiers associés aux demandes dans la région Europe (Irlande).",
          "Lorsque les alertes internes sont actives, Resend transmet la référence et le lien privé à l’adresse de l’atelier. L’hébergement et le recours à des prestataires peuvent impliquer un traitement de données en dehors du Maroc. Vous pouvez demander des précisions à {email}.",
        ] },
        { id: "retention", title: "La conservation de votre dossier", paragraphs: [
          "Sans acompte, la demande, les photos jointes et les devis associés sont conservés 90 jours à compter du dernier échange effectif avec l’atelier. En l’absence d’échange, ce délai commence à la réception de la demande.",
          "Après réception d’un acompte, l’atelier conserve les éléments nécessaires à la fabrication, à la livraison et au service après-vente. Les pièces qui doivent être archivées et les éléments d’un dossier litigieux sont conservés pendant la durée requise. Les sauvegardes opérationnelles chiffrées suivent une rotation de 30 jours.",
        ] },
        { id: "rights", title: "Accéder à vos données et exercer vos droits", paragraphs: ["La loi marocaine 09-08 prévoit un droit d’accès et de rectification, ainsi qu’un droit d’opposition pour des motifs légitimes. Pour les exercer, écrivez à {email} en indiquant votre demande et, si vous l’avez, sa référence. Une vérification d’identité peut être nécessaire. Vous pouvez également saisir la CNDP."] },
      ],
    },
    legal: {
      title: "Mentions légales",
      meta: "Identité de l’exploitant Benzart Decor, contact de l’atelier et rôle du catalogue, de l’estimation et du devis dans votre commande de table.",
      intro: "Benzart Decor présente des tables en noyer fabriquées à Marrakech. Le site vous permet de consulter les modèles et de préparer une demande ; la commande se précise ensuite avec l’atelier.",
      sections: [
        { id: "operator", title: "L’exploitant de Benzart Decor", paragraphs: ["Mehdi Elmoudden, auto-entrepreneur et propriétaire de Benzart Decor, exploite ce site. Son adresse professionnelle est Route Dourika, km 10, Marrakech, Maroc.", "L’atelier reçoit sur rendez-vous. Pour convenir d’un créneau, écrivez à {email} ou appelez le {phone}."] },
        { id: "catalogue", title: "Du catalogue à la demande", paragraphs: ["Les photos présentent les modèles et les finitions des pièces montrées. Le veinage, les nuances et les contours du noyer varient d’une table à l’autre. L’estimation disponible sur une fiche est exprimée en MAD pour la configuration choisie, {{estimateLabel}}.", "Le formulaire transmet une demande à l’atelier. Il ne comporte pas de paiement en ligne et ne vaut pas acceptation d’un devis. Un clic vers WhatsApp ouvre un échange ; il ne confirme pas une commande."] },
        { id: "quote", title: "Le devis et la confirmation de commande", paragraphs: ["Le devis PDF précise les caractéristiques convenues, les dimensions, la finition, le prix, les frais et les modalités de livraison. Vérifiez ces éléments et demandez les corrections utiles avant de l’accepter. La fabrication commence après votre acceptation et la réception de l’acompte.", "Avant de vous engager, faites préciser le calendrier, les modalités de paiement, la durée de validité de l’offre et les conditions applicables à votre projet. Pour une destination hors Maroc, le transport et les éventuels frais à destination doivent aussi être clarifiés."] },
        { id: "consumer-information", title: "L’information avant une vente à distance", paragraphs: ["L’article 29 de la loi marocaine 31-08 encadre les informations à fournir avant une vente à distance. Les conditions de rétractation dépendent notamment du caractère personnalisé du bien ; elles doivent être précisées avant l’accord. Une fabrication sur mesure ne supprime pas les autres droits légaux du consommateur."] },
        { id: "hosting", title: "L’hébergeur du site", paragraphs: ["Netlify, Inc. héberge la version en ligne sur benzartdecor.netlify.app. Son adresse est 101 2nd Street, San Francisco, CA 94105, États-Unis."] },
        { id: "contact", title: "Une question sur le site ou votre devis", paragraphs: ["Écrivez à {email} ou contactez l’atelier au {phone}. Pour une demande ou une commande déjà en cours, indiquez la référence de votre demande ou de votre devis."] },
      ],
    },
  },
  en: {
    collectionNotice: collectionNoticeCopy.en,
    privacy: {
      title: "Privacy and personal data",
      meta: "Understand the information Benzart Decor receives with an enquiry, how it is used, WhatsApp’s role and how to exercise your rights.",
      intro: "This page follows your information from planning a table to your exchanges with the workshop. Sending a form, opening WhatsApp and accepting a quote are separate actions.",
      sections: [
        { id: "controller", title: "Who is responsible for your data", paragraphs: ["Mehdi Elmoudden, the owner of Benzart Decor and a self-employed trader registered under Morocco’s auto-entrepreneur status, is responsible for processing your personal data. His business address is Route Dourika, km 10, Marrakech, Morocco. You can contact him at {email} or on {phone}."] },
        { id: "collected-data", title: "The details in your enquiry", paragraphs: ["A phone number is required to submit the form and allow the workshop to contact you. The note is optional, as are additional dimensions for an inspiration-based project. You can attach one JPEG, PNG or WebP photo up to 8 MiB. Its content is checked and the image is re-encoded without embedded metadata.", "For a catalogue table, the enquiry includes the model, dimensions, finish and any estimate available when you submit it. The site also records the language, landing page and a category for the source of your visit to give context to the enquiry."] },
        { id: "submission", title: "From submission to the workshop", paragraphs: ["The form records your enquiry in a private workspace. A confirmation with a reference means that recording succeeded. The details are used to reply, clarify your project, prepare a quote and follow the order if you confirm it.", "Authorised workshop staff view enquiries, quotes and photos in this workspace. When internal alerts are enabled, the alert email contains only the reference and a link to the private record."] },
        { id: "whatsapp", title: "What happens on WhatsApp", paragraphs: ["The WhatsApp link opens the service with a prefilled message. Clicking alone does not send the message or record a form enquiry: you then choose whether to send it in WhatsApp. The workshop may add information from that conversation to a project record.", "If you use WhatsApp, that service also processes data under its own terms and may process it outside Morocco. You can use the website form or write to {email} to contact the workshop."] },
        { id: "browser", title: "Your browser settings and website analytics", paragraphs: [
          "Your browser temporarily keeps the configuration, the information needed to return from a guide, the enquiry reference and the source of your visit so you can pick up where you left off. The site also uses technical controls to limit abusive submissions.",
          "Netlify Web Analytics uses logs from the servers that deliver the pages to measure site traffic. Netlify uses IP addresses to count visitors. This happens on the server, without analytics cookies or a tracking script in your browser. The service does not receive the information you enter in an enquiry.",
        ] },
        { id: "service-providers", title: "Hosting and technical service providers", paragraphs: [
          "Netlify hosts the online site. Supabase hosts the database and files attached to enquiries in its European region in Ireland.",
          "When internal alerts are enabled, Resend delivers the reference and private link to the workshop’s email address. Hosting and service providers may involve processing outside Morocco. For details, write to {email}.",
        ] },
        { id: "retention", title: "Keeping your project record", paragraphs: [
          "When no deposit has been paid, we keep the enquiry, attached photos and associated quotes for 90 days after the last actual exchange with the workshop. If there has been no exchange, the period starts on the day we receive the enquiry.",
          "After receiving a deposit, we keep what we need to make and deliver the table and provide after-sales support. We keep records that must be archived and files needed for a dispute for the required period. Encrypted operational backups run on a 30-day rotation.",
        ] },
        { id: "rights", title: "Accessing your data and exercising your rights", paragraphs: ["Moroccan Law 09-08 provides rights of access and rectification, and a right to object on legitimate grounds. To exercise them, write to {email} with your request and its reference if available. An identity check may be needed. You can also contact the CNDP."] },
      ],
    },
    legal: {
      title: "Legal notice",
      meta: "Who operates Benzart Decor, how to contact the workshop and the role of the catalogue, estimate and quote when ordering a table.",
      intro: "Benzart Decor presents walnut tables made in Marrakech. The website lets you browse models and prepare an enquiry; the order is then defined with the workshop.",
      sections: [
        { id: "operator", title: "Who operates Benzart Decor", paragraphs: ["Mehdi Elmoudden operates this site and owns Benzart Decor. He is a self-employed trader under Morocco’s auto-entrepreneur status. His business address is Route Dourika, km 10, Marrakech, Morocco.", "Workshop visits are by appointment. To arrange a visit, write to {email} or call {phone}."] },
        { id: "catalogue", title: "From catalogue to enquiry", paragraphs: ["The photographs show the models and finishes of the pieces pictured. Walnut grain, shades and contours vary from one table to the next. Any estimate on a model page is in MAD for the selected configuration, {{estimateLabel}}.", "The form sends an enquiry to the workshop. It does not take online payment or accept a quote. Clicking a WhatsApp link opens a conversation; it does not confirm an order."] },
        { id: "quote", title: "The quote and order confirmation", paragraphs: ["The PDF quote sets out the agreed characteristics, dimensions, finish, price, delivery charges and arrangements. Check these details and request any corrections before accepting it. Production starts after your acceptance and receipt of the deposit.", "Before committing, clarify the schedule, payment arrangements, offer validity and conditions for your project. For delivery outside Morocco, transport and any charges at destination also need to be clarified."] },
        { id: "consumer-information", title: "Information before a distance sale", paragraphs: ["Article 29 of Moroccan Law 31-08 covers information required before a distance sale. Withdrawal conditions depend in particular on whether the goods are personalised and must be clarified before agreement. Custom production does not remove the consumer’s other legal rights."] },
        { id: "hosting", title: "Website host", paragraphs: ["Netlify, Inc. hosts the online site at benzartdecor.netlify.app. Its address is 101 2nd Street, San Francisco, CA 94105, United States."] },
        { id: "contact", title: "Questions about the website or your quote", paragraphs: ["Write to {email} or contact the workshop on {phone}. For an existing enquiry or order, include your enquiry or quote reference."] },
      ],
    },
  },
  ar: {
    collectionNotice: collectionNoticeCopy.ar,
    privacy: {
      title: "الخصوصية والبيانات الشخصية",
      meta: "تعرّف إلى البيانات التي تتلقاها بنزرت ديكور مع الطلب، وكيفية استخدامها، ودور واتساب، وطريقة ممارسة حقوقك.",
      intro: "تتتبّع هذه الصفحة معلوماتك من تحضير مشروع الطاولة إلى التواصل مع الورشة. إرسال الاستمارة وفتح واتساب والموافقة على عرض السعر إجراءات منفصلة.",
      sections: [
        { id: "controller", title: "المسؤول عن معالجة بياناتك", paragraphs: ["يتولّى \u2066Mehdi Elmoudden\u2069، المقاول الذاتي ومالك بنزرت ديكور، مسؤولية معالجة بياناتك الشخصية. عنوانه المهني هو \u2066Route Dourika\u2069، الكيلومتر 10، مراكش، المغرب. يمكنك مراسلته على {email} أو الاتصال به على {phone}."] },
        { id: "collected-data", title: "معلومات طلبك", paragraphs: ["رقم الهاتف إلزامي لإرسال الاستمارة ولتمكين الورشة من التواصل معك. الملاحظة اختيارية، وكذلك المقاسات الإضافية لمشروع قائم على صورة إلهام. يمكنك إرفاق صورة واحدة بصيغة JPEG أو PNG أو WebP لا يتجاوز حجمها 8 ميبيبايت. يُتحقَّق من محتواها وتُعاد معالجتها دون البيانات الوصفية المضمّنة.", "لطاولة من الكتالوج، يتضمّن الطلب الموديل والمقاسات والتشطيب والسعر التقديري المتاح وقت الإرسال. يسجّل الموقع أيضًا اللغة وصفحة الوصول وفئة مصدر الزيارة لفهم سياق الطلب."] },
        { id: "submission", title: "من الإرسال إلى استلام الورشة", paragraphs: ["تُسجّل الاستمارة طلبك في فضاء خاص. ظهور التأكيد مع رقم مرجعي يعني نجاح التسجيل. تُستخدم المعلومات للرد وتوضيح المشروع وإعداد عرض السعر ومتابعة الطلب إذا أكّدته.", "يطلع المخوّلون في الورشة على الطلبات وعروض الأسعار والصور في هذا الفضاء. عند تفعيل التنبيهات الداخلية، لا تتضمّن رسالة التنبيه سوى الرقم المرجعي ورابط الملف الخاص."] },
        { id: "whatsapp", title: "ما الذي يحدث على واتساب؟", paragraphs: ["يفتح رابط واتساب الخدمة مع رسالة جاهزة. الضغط وحده لا يرسل الرسالة ولا يسجّل طلبًا عبر الاستمارة؛ تختار بعد ذلك إرسالها في واتساب. وقد تضيف الورشة معلومات المحادثة إلى ملف متابعة المشروع.", "إذا استخدمت واتساب، تعالج هذه الخدمة البيانات أيضًا بحسب شروطها، وقد تعالجها خارج المغرب. يمكنك استعمال استمارة الموقع أو مراسلة {email} للتواصل مع الورشة."] },
        { id: "browser", title: "اختيارات المتصفّح وقياس زيارات الموقع", paragraphs: [
          "يحتفظ المتصفّح مؤقتًا بالإعدادات الحالية ومعلومات العودة من الدليل ومرجع الطلب ومصدر الزيارة، لتتمكّن من استئناف اختياراتك. وتساعد ضوابط تقنية على الحد من الإرسال المسيء.",
          "تُعدّ خدمة \u2066Netlify Web Analytics\u2069 إحصاءات الزيارات بالاعتماد على سجلات الخوادم التي تعرض الصفحات. وتستخدم عناوين الإنترنت (IP) لحساب عدد الزوار. يجري القياس على الخادم من دون ملفات تعريف ارتباط خاصة بالإحصاءات أو برامج تتبّع في متصفّحك. ولا تُرسل إلى الخدمة المعلومات التي تدخلها في الطلب.",
        ] },
        { id: "service-providers", title: "الاستضافة ومقدّمو الخدمات التقنية", paragraphs: [
          "تستضيف \u2066Netlify\u2069 نسخة الموقع المتاحة على الإنترنت. وتستضيف \u2066Supabase\u2069 قاعدة البيانات والملفات المرتبطة بالطلبات في منطقتها الأوروبية في أيرلندا.",
          "عند تفعيل التنبيهات الداخلية، ترسل \u2066Resend\u2069 الرقم المرجعي ورابط الملف الخاص إلى بريد الورشة. وقد تستلزم الاستضافة والاستعانة بمقدّمي الخدمات معالجة البيانات خارج المغرب. للاستفسار عن التفاصيل، راسل {email}.",
        ] },
        { id: "retention", title: "الاحتفاظ بملف مشروعك", paragraphs: [
          "عند عدم دفع العربون، نحتفظ بالطلب والصور المرفقة وعروض الأسعار المرتبطة به لمدة 90 يومًا من تاريخ آخر تواصل فعلي مع الورشة. وإذا لم يحصل تواصل بعد، تبدأ المدة من تاريخ استلام الطلب.",
          "بعد استلام العربون، تحتفظ الورشة بما يلزم للتصنيع والتوصيل وخدمة ما بعد البيع. ونحتفظ بالوثائق الواجب أرشفتها وبعناصر الملفات محلّ النزاع للمدة المطلوبة. وتُجدَّد النسخ الاحتياطية التشغيلية المشفّرة وفق دورة مدتها 30 يومًا.",
        ] },
        { id: "rights", title: "الاطلاع على بياناتك وممارسة حقوقك", paragraphs: ["يقرّ القانون المغربي 09-08 بحق الاطلاع والتصحيح وحق التعرض لأسباب مشروعة. لممارسة هذه الحقوق، راسل {email} موضّحًا طلبك ورقمه المرجعي إن توفّر. قد يلزم التحقق من هويتك. ويمكنك أيضًا التوجّه إلى اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي، CNDP."] },
      ],
    },
    legal: {
      title: "الإشعار القانوني",
      meta: "هوية مشغّل بنزرت ديكور ووسائل التواصل مع الورشة ودور الكتالوج والسعر التقديري وعرض السعر في طلب طاولتك.",
      intro: "تعرض بنزرت ديكور طاولات من الجوز تُصنع في مراكش. يتيح الموقع تصفّح الموديلات وتحضير طلب، ثم تُحدَّد تفاصيله مع الورشة.",
      sections: [
        { id: "operator", title: "مشغّل موقع بنزرت ديكور", paragraphs: ["يدير هذا الموقع \u2066Mehdi Elmoudden\u2069، المقاول الذاتي ومالك بنزرت ديكور. عنوانه المهني هو \u2066Route Dourika\u2069، الكيلومتر 10، مراكش، المغرب.", "تُستقبل زيارات الورشة بموعد مسبق. لحجز موعد، راسل {email} أو اتصل على {phone}."] },
        { id: "catalogue", title: "من الكتالوج إلى الطلب", paragraphs: ["تعرض الصور الموديلات وتشطيب القطع المصوّرة. تختلف عروق الجوز ودرجاته اللونية وحدوده من طاولة إلى أخرى. السعر التقديري المتاح في صفحة الموديل بالدرهم المغربي للإعدادات المختارة، {{estimateLabel}}.", "ترسل الاستمارة طلبًا إلى الورشة، ولا تتضمّن أداءً إلكترونيًا أو موافقة على عرض سعر. فتح رابط واتساب يبدأ تواصلًا ولا يؤكّد طلب شراء."] },
        { id: "quote", title: "عرض السعر وتأكيد الطلب", paragraphs: ["يوضّح عرض السعر بصيغة PDF الخصائص والمقاسات والتشطيب والثمن ومصاريف التوصيل وترتيباته المتفق عليها. راجع هذه العناصر واطلب التصحيحات اللازمة قبل الموافقة. يبدأ التصنيع بعد موافقتك واستلام العربون.", "قبل الالتزام، اطلب توضيح الجدول الزمني وطرق الأداء ومدة صلاحية العرض والشروط الخاصة بمشروعك. وللتوصيل خارج المغرب، ينبغي أيضًا توضيح النقل والمصاريف المحتملة في بلد الوصول."] },
        { id: "consumer-information", title: "المعلومات قبل البيع عن بُعد", paragraphs: ["تحدّد المادة 29 من القانون المغربي 31-08 المعلومات الواجب تقديمها قبل البيع عن بُعد. وتتعلق شروط التراجع، خصوصًا، بطبيعة المنتوج المصنوع حسب الطلب، ويجب توضيحها قبل الاتفاق. ولا يُسقط التصنيع حسب الطلب سائر الحقوق القانونية للمستهلك."] },
        { id: "hosting", title: "الشركة المستضيفة للموقع", paragraphs: ["تستضيف \u2066Netlify, Inc.\u2069 الموقع على \u2066benzartdecor.netlify.app\u2069. عنوانها هو \u2066101 2nd Street, San Francisco, CA 94105\u2069، الولايات المتحدة."] },
        { id: "contact", title: "سؤال عن الموقع أو عرض السعر", paragraphs: ["راسل {email} أو تواصل مع الورشة على {phone}. لطلب أو شراء قيد المتابعة، أضف الرقم المرجعي لطلبك أو لعرض السعر."] },
      ],
    },
  },
};
