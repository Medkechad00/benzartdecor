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
        { id: "controller", title: "Le responsable de vos données", paragraphs: ["Mehdi Elmoudden, auto-entrepreneur exerçant sous le nom commercial Benzart Decor à Marrakech, est responsable du traitement des demandes adressées à l’atelier. Vous pouvez le contacter à {email} ou au {phone}."] },
        { id: "collected-data", title: "Les informations de votre demande", paragraphs: ["Le numéro de téléphone est obligatoire pour envoyer le formulaire et permettre à l’atelier de vous recontacter. La note est facultative ; pour un projet sur inspiration, les dimensions complémentaires le sont aussi. Vous pouvez joindre une photo JPEG, PNG ou WebP de 8 Mio maximum. Son contenu est vérifié et l’image est réencodée sans ses métadonnées intégrées.", "Pour une table du catalogue, la demande reprend le modèle, les dimensions, la finition et l’estimation disponible au moment de l’envoi. Le site enregistre aussi la langue, la page d’arrivée et une origine de visite classée par catégorie, afin de situer la demande."] },
        { id: "submission", title: "De l’envoi à la réception par l’atelier", paragraphs: ["Le formulaire enregistre votre demande dans un espace privé. La confirmation accompagnée d’une référence indique que cet enregistrement a réussi. Ces informations servent à vous répondre, préciser le projet, préparer le devis et suivre la commande si vous la confirmez.", "Mohamed et Mehdi consultent les demandes et les photos dans leur espace d’administration. L’alerte par e-mail contient une référence et un lien vers cet espace privé, sans votre numéro, votre note ni votre photo."] },
        { id: "whatsapp", title: "Ce qui se passe sur WhatsApp", paragraphs: ["Le lien WhatsApp ouvre le service avec un message prérempli. Le clic seul n’envoie pas ce message et n’enregistre pas une demande par le formulaire : vous choisissez ensuite de l’envoyer dans WhatsApp. L’atelier peut reprendre les informations de l’échange dans un dossier de suivi.", "Si vous utilisez WhatsApp, ce service traite aussi les données selon ses propres conditions et peut les traiter hors du Maroc. Vous pouvez utiliser le formulaire du site ou écrire à {email} pour contacter l’atelier."] },
        { id: "browser", title: "Votre configuration et vos choix dans le navigateur", paragraphs: ["Le navigateur conserve temporairement la configuration en cours, le retour depuis un guide, la référence d’une demande et l’origine de la visite. Cela permet de retrouver vos choix au cours du parcours. Votre préférence concernant la mesure d’audience est conservée séparément.", "Lorsqu’un outil de mesure d’audience est activé sur le site, son chargement dépend de votre accord. Les événements de mesure ne contiennent pas le numéro de téléphone, le texte de la note ou la photo jointe. Des contrôles techniques limitent aussi les envois abusifs."] },
        { id: "service-providers", title: "Les services techniques de cet aperçu", paragraphs: ["Cet aperçu utilise Supabase en local et la boîte de test Mailpit pour les demandes et leurs alertes. Aucun service d’envoi d’e-mails ni outil de mesure d’audience de production n’y est actif."] },
        { id: "retention", title: "La conservation de votre dossier", paragraphs: ["La conservation répond au suivi de votre projet, de vos échanges et, si vous commandez, du devis, de la fabrication et de la livraison. Elle tient aussi compte des obligations légales applicables et des besoins liés à un éventuel litige. Vous pouvez nous demander quelles informations sont conservées pour votre dossier."] },
        { id: "rights", title: "Accéder à vos données et exercer vos droits", paragraphs: ["La loi marocaine 09-08 prévoit un droit d’accès et de rectification, ainsi qu’un droit d’opposition pour des motifs légitimes. Pour les exercer, écrivez à {email} en indiquant votre demande et, si vous l’avez, sa référence. Une vérification d’identité peut être nécessaire. Vous pouvez également saisir la CNDP."] },
      ],
    },
    legal: {
      title: "Mentions légales",
      meta: "Identité de l’exploitant Benzart Decor, contact de l’atelier et rôle du catalogue, de l’estimation et du devis dans votre commande de table.",
      intro: "Benzart Decor présente des tables en noyer fabriquées à Marrakech. Le site vous permet de consulter les modèles et de préparer une demande ; la commande se précise ensuite avec l’atelier.",
      sections: [
        { id: "operator", title: "L’exploitant de Benzart Decor", paragraphs: ["Benzart Decor est le nom commercial utilisé par Mehdi Elmoudden, auto-entrepreneur. Contact professionnel : {email} · {phone}.", "L’atelier reçoit sur rendez-vous, route de l’Ourika, km 10, Marrakech. Contactez-nous pour convenir d’un créneau avant de vous déplacer."] },
        { id: "catalogue", title: "Du catalogue à la demande", paragraphs: ["Les photos présentent les modèles et les finitions des pièces montrées. Le veinage, les nuances et les contours du noyer varient d’une table à l’autre. L’estimation disponible sur une fiche est exprimée en MAD pour la configuration choisie, {{estimateLabel}}.", "Le formulaire transmet une demande à l’atelier. Il ne comporte pas de paiement en ligne et ne vaut pas acceptation d’un devis. Un clic vers WhatsApp ouvre un échange ; il ne confirme pas une commande."] },
        { id: "quote", title: "Le devis et la confirmation de commande", paragraphs: ["Le devis PDF précise les caractéristiques convenues, les dimensions, la finition, le prix, les frais et les modalités de livraison. Vérifiez ces éléments et demandez les corrections utiles avant de l’accepter. La fabrication commence après votre acceptation et la réception de l’acompte.", "Avant de vous engager, faites préciser le calendrier, les modalités de paiement, la durée de validité de l’offre et les conditions applicables à votre projet. Pour une destination hors Maroc, le transport et les éventuels frais à destination doivent aussi être clarifiés."] },
        { id: "consumer-information", title: "L’information avant une vente à distance", paragraphs: ["L’article 29 de la loi marocaine 31-08 encadre les informations à fournir avant une vente à distance. Les conditions de rétractation dépendent notamment du caractère personnalisé du bien ; elles doivent être précisées avant l’accord. Une fabrication sur mesure ne supprime pas les autres droits légaux du consommateur."] },
        { id: "hosting", title: "L’hébergement de cet aperçu", paragraphs: ["La version actuellement examinée fonctionne dans un environnement local. Elle n’est pas présentée comme un site de vente hébergé en production."] },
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
        { id: "controller", title: "Who is responsible for your data", paragraphs: ["Mehdi Elmoudden, a self-employed trader under the Moroccan auto-entrepreneur status, trading as Benzart Decor in Marrakech, is responsible for processing enquiries sent to the workshop. You can contact him at {email} or on {phone}."] },
        { id: "collected-data", title: "The details in your enquiry", paragraphs: ["A phone number is required to submit the form and allow the workshop to contact you. The note is optional, as are additional dimensions for an inspiration-based project. You can attach one JPEG, PNG or WebP photo up to 8 MiB. Its content is checked and the image is re-encoded without embedded metadata.", "For a catalogue table, the enquiry includes the model, dimensions, finish and any estimate available when you submit it. The site also records the language, landing page and a category for the source of your visit to give context to the enquiry."] },
        { id: "submission", title: "From submission to the workshop", paragraphs: ["The form records your enquiry in a private workspace. A confirmation with a reference means that recording succeeded. The details are used to reply, clarify your project, prepare a quote and follow the order if you confirm it.", "Mohamed and Mehdi view enquiries and photos in their administration workspace. The email alert contains a reference and a link to that private workspace, without your phone number, note or photo."] },
        { id: "whatsapp", title: "What happens on WhatsApp", paragraphs: ["The WhatsApp link opens the service with a prefilled message. Clicking alone does not send the message or record a form enquiry: you then choose whether to send it in WhatsApp. The workshop may add information from that conversation to a project record.", "If you use WhatsApp, that service also processes data under its own terms and may process it outside Morocco. You can use the website form or write to {email} to contact the workshop."] },
        { id: "browser", title: "Your configuration and browser choices", paragraphs: ["The browser temporarily retains your current configuration, guide return information, enquiry reference and visit source. This helps you return to your choices during the enquiry journey. Your audience-measurement preference is stored separately.", "When an audience-measurement tool is enabled on the site, it only loads with your agreement. Measurement events do not include your phone number, note text or attached photo. Technical controls also help limit abusive submissions."] },
        { id: "service-providers", title: "Technical services in this preview", paragraphs: ["This preview uses local Supabase and a Mailpit test mailbox for enquiries and alerts. No production email-delivery or audience-measurement service is active here."] },
        { id: "retention", title: "Keeping your project record", paragraphs: ["Information is kept to follow your project and exchanges and, if you order, the quote, production and delivery. Retention also takes account of applicable legal obligations and any dispute-related needs. You can ask what information is held for your project."] },
        { id: "rights", title: "Accessing your data and exercising your rights", paragraphs: ["Moroccan Law 09-08 provides rights of access and rectification, and a right to object on legitimate grounds. To exercise them, write to {email} with your request and its reference if available. An identity check may be needed. You can also contact the CNDP."] },
      ],
    },
    legal: {
      title: "Legal notice",
      meta: "Who operates Benzart Decor, how to contact the workshop and the role of the catalogue, estimate and quote when ordering a table.",
      intro: "Benzart Decor presents walnut tables made in Marrakech. The website lets you browse models and prepare an enquiry; the order is then defined with the workshop.",
      sections: [
        { id: "operator", title: "Who operates Benzart Decor", paragraphs: ["Benzart Decor is the trading name used by Mehdi Elmoudden, a self-employed trader under the Moroccan auto-entrepreneur status. Business contact: {email} · {phone}.", "Workshop visits are by appointment on Route de l’Ourika, km 10, Marrakech. Contact us to agree a time before travelling."] },
        { id: "catalogue", title: "From catalogue to enquiry", paragraphs: ["The photographs show the models and finishes of the pieces pictured. Walnut grain, shades and contours vary from one table to the next. Any estimate on a model page is in MAD for the selected configuration, {{estimateLabel}}.", "The form sends an enquiry to the workshop. It does not take online payment or accept a quote. Clicking a WhatsApp link opens a conversation; it does not confirm an order."] },
        { id: "quote", title: "The quote and order confirmation", paragraphs: ["The PDF quote sets out the agreed characteristics, dimensions, finish, price, delivery charges and arrangements. Check these details and request any corrections before accepting it. Production starts after your acceptance and receipt of the deposit.", "Before committing, clarify the schedule, payment arrangements, offer validity and conditions for your project. For delivery outside Morocco, transport and any charges at destination also need to be clarified."] },
        { id: "consumer-information", title: "Information before a distance sale", paragraphs: ["Article 29 of Moroccan Law 31-08 covers information required before a distance sale. Withdrawal conditions depend in particular on whether the goods are personalised and must be clarified before agreement. Custom production does not remove the consumer’s other legal rights."] },
        { id: "hosting", title: "Hosting of this preview", paragraphs: ["The version currently under review runs in a local environment. It is not presented as a production-hosted sales website."] },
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
        { id: "controller", title: "المسؤول عن بياناتك", paragraphs: ["Mehdi Elmoudden، المقاول الذاتي الذي يعمل تحت الاسم التجاري بنزرت ديكور في مراكش، هو المسؤول عن معالجة الطلبات الموجّهة إلى الورشة. يمكنك التواصل معه عبر {email} أو على الرقم {phone}."] },
        { id: "collected-data", title: "معلومات طلبك", paragraphs: ["رقم الهاتف إلزامي لإرسال الاستمارة ولتمكين الورشة من التواصل معك. الملاحظة اختيارية، وكذلك المقاسات الإضافية لمشروع قائم على صورة إلهام. يمكنك إرفاق صورة واحدة بصيغة JPEG أو PNG أو WebP لا يتجاوز حجمها 8 ميبيبايت. يُتحقَّق من محتواها وتُعاد معالجتها دون البيانات الوصفية المضمّنة.", "لطاولة من الكتالوج، يتضمّن الطلب الموديل والمقاسات والتشطيب والسعر التقديري المتاح وقت الإرسال. يسجّل الموقع أيضًا اللغة وصفحة الوصول وفئة مصدر الزيارة لفهم سياق الطلب."] },
        { id: "submission", title: "من الإرسال إلى استلام الورشة", paragraphs: ["تُسجّل الاستمارة طلبك في فضاء خاص. ظهور التأكيد مع رقم مرجعي يعني نجاح التسجيل. تُستخدم المعلومات للرد وتوضيح المشروع وإعداد عرض السعر ومتابعة الطلب إذا أكّدته.", "يطلع محمد ومهدي على الطلبات والصور في فضاء الإدارة الخاص بهما. يتضمّن تنبيه البريد الإلكتروني رقمًا مرجعيًا ورابطًا إلى هذا الفضاء، دون رقم هاتفك أو ملاحظتك أو صورتك."] },
        { id: "whatsapp", title: "ما الذي يحدث على واتساب؟", paragraphs: ["يفتح رابط واتساب الخدمة مع رسالة جاهزة. الضغط وحده لا يرسل الرسالة ولا يسجّل طلبًا عبر الاستمارة؛ تختار بعد ذلك إرسالها في واتساب. وقد تضيف الورشة معلومات المحادثة إلى ملف متابعة المشروع.", "إذا استخدمت واتساب، تعالج هذه الخدمة البيانات أيضًا بحسب شروطها، وقد تعالجها خارج المغرب. يمكنك استعمال استمارة الموقع أو مراسلة {email} للتواصل مع الورشة."] },
        { id: "browser", title: "إعدادات طاولتك واختيارات المتصفّح", paragraphs: ["يحتفظ المتصفّح مؤقتًا بالإعدادات الحالية ومعلومات العودة من الدليل ومرجع الطلب ومصدر الزيارة، لتتمكن من متابعة اختياراتك خلال المسار. ويُحفَظ اختيارك المتعلق بقياس الزيارات بشكل منفصل.", "عند تفعيل أداة لقياس الزيارات على الموقع، لا يتم تحميلها إلا بموافقتك. لا تتضمّن أحداث القياس رقم هاتفك أو نص الملاحظة أو الصورة المرفقة. وتساعد ضوابط تقنية أيضًا على الحد من الإرسال المسيء."] },
        { id: "service-providers", title: "الخدمات التقنية لهذه المعاينة", paragraphs: ["تستخدم هذه المعاينة خدمة Supabase محليًا وصندوق بريد Mailpit التجريبي للطلبات والتنبيهات. لا تعمل فيها أي خدمة إنتاجية لإرسال البريد الإلكتروني أو قياس الزيارات."] },
        { id: "retention", title: "الاحتفاظ بملف مشروعك", paragraphs: ["يرتبط الاحتفاظ بالمعلومات بمتابعة مشروعك ومراسلاتك، وإذا طلبت الطاولة، بعرض السعر والتصنيع والتوصيل. ويُراعى أيضًا ما تفرضه الالتزامات القانونية المعمول بها ومتطلبات أي نزاع محتمل. يمكنك سؤالنا عن المعلومات المحفوظة في ملفك."] },
        { id: "rights", title: "الاطلاع على بياناتك وممارسة حقوقك", paragraphs: ["يقرّ القانون المغربي 09-08 بحق الاطلاع والتصحيح وحق التعرض لأسباب مشروعة. لممارسة هذه الحقوق، راسل {email} موضّحًا طلبك ورقمه المرجعي إن توفّر. قد يلزم التحقق من هويتك. ويمكنك أيضًا التوجّه إلى اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي، CNDP."] },
      ],
    },
    legal: {
      title: "الإشعار القانوني",
      meta: "هوية مشغّل بنزرت ديكور ووسائل التواصل مع الورشة ودور الكتالوج والسعر التقديري وعرض السعر في طلب طاولتك.",
      intro: "تعرض بنزرت ديكور طاولات من الجوز تُصنع في مراكش. يتيح الموقع تصفّح الموديلات وتحضير طلب، ثم تُحدَّد تفاصيله مع الورشة.",
      sections: [
        { id: "operator", title: "مشغّل بنزرت ديكور", paragraphs: ["بنزرت ديكور هو الاسم التجاري الذي يستخدمه Mehdi Elmoudden بصفة مقاول ذاتي. التواصل المهني: {email} · {phone}.", "تُستقبل زيارات الورشة بموعد مسبق على طريق أوريكا، الكيلومتر 10، مراكش. تواصل معنا لتحديد الوقت قبل التنقّل."] },
        { id: "catalogue", title: "من الكتالوج إلى الطلب", paragraphs: ["تعرض الصور الموديلات وتشطيب القطع المصوّرة. تختلف عروق الجوز ودرجاته اللونية وحدوده من طاولة إلى أخرى. السعر التقديري المتاح في صفحة الموديل بالدرهم المغربي للإعدادات المختارة، {{estimateLabel}}.", "ترسل الاستمارة طلبًا إلى الورشة، ولا تتضمّن أداءً إلكترونيًا أو موافقة على عرض سعر. فتح رابط واتساب يبدأ تواصلًا ولا يؤكّد طلب شراء."] },
        { id: "quote", title: "عرض السعر وتأكيد الطلب", paragraphs: ["يوضّح عرض السعر بصيغة PDF الخصائص والمقاسات والتشطيب والثمن ومصاريف التوصيل وترتيباته المتفق عليها. راجع هذه العناصر واطلب التصحيحات اللازمة قبل الموافقة. يبدأ التصنيع بعد موافقتك واستلام العربون.", "قبل الالتزام، اطلب توضيح الجدول الزمني وطرق الأداء ومدة صلاحية العرض والشروط الخاصة بمشروعك. وللتوصيل خارج المغرب، ينبغي أيضًا توضيح النقل والمصاريف المحتملة في بلد الوصول."] },
        { id: "consumer-information", title: "المعلومات قبل البيع عن بُعد", paragraphs: ["تحدّد المادة 29 من القانون المغربي 31-08 المعلومات الواجب تقديمها قبل البيع عن بُعد. وتتعلق شروط التراجع، خصوصًا، بطبيعة المنتوج المصنوع حسب الطلب، ويجب توضيحها قبل الاتفاق. ولا يُسقط التصنيع حسب الطلب سائر الحقوق القانونية للمستهلك."] },
        { id: "hosting", title: "استضافة هذه المعاينة", paragraphs: ["تعمل النسخة المعروضة حاليًا للمراجعة في بيئة محلية، ولا تُقدَّم بوصفها موقع بيع مستضافًا في بيئة إنتاجية."] },
        { id: "contact", title: "سؤال عن الموقع أو عرض السعر", paragraphs: ["راسل {email} أو تواصل مع الورشة على {phone}. لطلب أو شراء قيد المتابعة، أضف الرقم المرجعي لطلبك أو لعرض السعر."] },
      ],
    },
  },
};
