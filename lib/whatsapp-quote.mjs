export const whatsappRequestCopy = {
  fr: { title: "Votre projet sur WhatsApp", city: "Ville de livraison (facultatif)", country: "Pays de livraison (facultatif)", action: "Préparer mon message WhatsApp", note: "Vous pourrez relire le message avant de l’envoyer dans WhatsApp. L’atelier confirmera le prix et les frais de livraison dans le devis.", recipe: "Recette · message de démonstration, à ne pas envoyer.", missing: "Les coordonnées WhatsApp de l’atelier restent à confirmer.", cityLabel: "Ville de livraison", countryLabel: "Pays de livraison", linkLabel: "Fiche du modèle", after: "Après l’envoi de votre message dans WhatsApp, l’atelier vérifie les dimensions, la finition et la destination avec vous. Le devis PDF précise le prix, la livraison et les modalités avant votre accord." },
  en: { title: "Your project on WhatsApp", city: "Delivery city (optional)", country: "Delivery country (optional)", action: "Prepare my WhatsApp message", note: "You can review the message before sending it in WhatsApp. The workshop will confirm the price and delivery charges in the quote.", recipe: "Test environment · demonstration message, do not send.", missing: "The workshop’s WhatsApp contact is awaiting confirmation.", cityLabel: "Delivery city", countryLabel: "Delivery country", linkLabel: "Model page", after: "After you send your WhatsApp message, the workshop checks the dimensions, finish and destination with you. The PDF quote sets out the price, delivery and terms before you accept." },
  ar: { title: "مشروعك عبر واتساب", city: "مدينة التوصيل (اختياري)", country: "بلد التوصيل (اختياري)", action: "تحضير رسالتي على واتساب", note: "يمكنك مراجعة الرسالة قبل إرسالها في واتساب. تؤكد الورشة الثمن ومصاريف التوصيل في عرض السعر.", recipe: "بيئة اختبار · رسالة تجريبية، لا ترسلها.", missing: "رقم واتساب الخاص بالورشة في انتظار التأكيد.", cityLabel: "مدينة التوصيل", countryLabel: "بلد التوصيل", linkLabel: "صفحة الطاولة", after: "بعد إرسال رسالتك في واتساب، تتحقق الورشة معك من المقاسات والتشطيب ووجهة التوصيل. يوضح عرض السعر بصيغة PDF الثمن والتوصيل والشروط قبل موافقتك." },
};
export function whatsappPilotEnabled(env) {
  return env.BENZART_DEPLOY_ENV === "recette" && env.SITE_LIVE === "false";
}
export const autonomousCopy = {
  fr: { action: "Ouvrir WhatsApp", brief: "Votre projet (facultatif)", message: "Bonjour, je souhaite parler de mon projet avec l’atelier.", link: "Page du projet", complete: "Recette : tester le parcours complet", autonomous: "Recette : revenir au mode WhatsApp", noPrice: "L’atelier confirme le prix et la livraison dans le devis." },
  en: { action: "Open WhatsApp", brief: "Your project (optional)", message: "Hello, I would like to discuss my project with the workshop.", link: "Project page", complete: "Test environment: try the full journey", autonomous: "Test environment: return to WhatsApp mode", noPrice: "The workshop confirms the price and delivery in the quote." },
  ar: { action: "فتح واتساب", brief: "مشروعك (اختياري)", message: "مرحباً، أود مناقشة مشروعي مع الورشة.", link: "صفحة المشروع", complete: "بيئة اختبار: تجربة المسار الكامل", autonomous: "بيئة اختبار: العودة إلى وضع واتساب", noPrice: "تؤكد الورشة الثمن والتوصيل في عرض السعر." },
};
for (const lang of Object.keys(autonomousCopy)) whatsappRequestCopy[lang].action = autonomousCopy[lang].action;
export function recipeFullJourney(enabled, search) {
  return enabled === true && new URLSearchParams(search).get("parcours") === "complet";
}
const clean = value => String(value || "").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
export function whatsappQuoteUrl({ phone, message, lang, city, country, modelUrl, pageLabel }) {
  if (!/^\+[1-9]\d{7,14}$/.test(phone || "")) return null;
  const t = whatsappRequestCopy[lang];
  if (!t) return null;
  const lines = [{ fr: "Demande de devis — Benzart Decor", en: "Quote request — Benzart Decor", ar: "طلب عرض سعر — بنزارت ديكور" }[lang], message];
  if (clean(city)) lines.push(t.cityLabel + " : " + clean(city));
  if (clean(country)) lines.push(t.countryLabel + " : " + clean(country));
  if (modelUrl) {
    let page;
    try { page = new URL(modelUrl); } catch { return null; }
    if (page.protocol !== "https:" && !(page.protocol === "http:" && ["localhost", "127.0.0.1"].includes(page.hostname))) return null;
    lines.push((pageLabel || t.linkLabel) + " : " + page.href);
  }
  const url = new URL("https://wa.me/" + phone.slice(1));
  url.searchParams.set("text", lines.join("\n"));
  return url.href;
}
