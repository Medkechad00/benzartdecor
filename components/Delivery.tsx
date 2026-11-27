import { paths, type Language, type Equivalent } from "@/lib/languages";
import { words } from "@/lib/words";
import { WhatsApp } from "./PublicClient";
import { LanguageLinks } from "./LanguageLinks";

export function SectionNav({
  lang,
  page,
  title,
  translated = true,
}: {
  lang: Language;
  page: Equivalent;
  title: string;
  translated?: boolean;
}) {
  return (
    <div className="sectionHead pageNav">
      <nav
        className="crumb"
        aria-label={
          { fr: "Fil d’Ariane", en: "Breadcrumb", ar: "مسار التنقل" }[lang]
        }
      >
        {lang === "fr" && <a href="/">Accueil</a>}
        {page !== "collection" && (
          <a href={paths[lang].collection}>{words[lang].collection}</a>
        )}
        <span aria-current="page">{title}</span>
      </nav>
      {translated && <LanguageLinks lang={lang} page={page} />}
    </div>
  );
}
export function Delivery({
  lang = "fr",
  translated = true,
}: {
  lang?: Language;
  translated?: boolean;
}) {
  const t = words[lang];
  return (
    <div className="wrap">
      <SectionNav
        lang={lang}
        page="delivery"
        title={t.delivery}
        translated={translated}
      />
      <div className="pageIntro">
        <h1>{t.deliveryTitle}</h1>
      </div>
      <div className="editorial">
        <article>
          <h2>{t.nationalTitle}</h2>
          <p>{t.national}</p>
          <h2>{t.remoteTitle}</h2>
          <p>{t.remote}</p>
          <h2>{t.intlTitle}</h2>
          <p>{t.intl}</p>
          <h2>{t.estimate}</h2>
          <p>
            {lang === "fr"
              ? "L’estimation en MAD porte sur la table dans les dimensions choisies. Les frais de livraison sont précisés séparément. Pour une expédition internationale, vérifiez avec nous les frais à destination et les modalités de réception avant de valider le devis."
              : lang === "en"
                ? "The estimate in MAD covers your table, excluding delivery. Your PDF quote lists shipping separately. Confirm destination charges and delivery arrangements with us before accepting it."
                : "يشمل السعر التقديري بالدرهم المغربي الطاولة وحدها. نفصّل رسوم الشحن في عرض السعر. تأكد معنا من مصاريف الوجهة وترتيبات الاستلام قبل الموافقة."}
          </p>
          <div className="inlineLinks">
            <a className="btn dark" href={paths[lang].collection}>
              {t.collection}
            </a>
            {lang === "fr" && (
              <>
                <a href="/tables-basses/">Voir les tables basses</a>
                <a href="/projet-sur-mesure/">Présenter mon projet</a>
              </>
            )}
            {lang !== "fr" && (
              <a href={paths[lang].model}>{t.returnTo} Bords naturels</a>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
export function ProductNotes({
  lang = "fr",
  dining = true,
  phone,
}: {
  lang?: Language;
  dining?: boolean;
  phone: string | null;
}) {
  const t = words[lang];
  return (
    <section className="noteBlock">
      <h2>{t.about}</h2>
      <p>{t.grain}</p>
      {dining && <p>{t.chair}</p>}
      <h2>{t.delivery}</h2>
      <p>{t.national}</p>
      <p>{t.intl}</p>
      <a className="textlink" href={paths[lang].delivery}>
        {t.deliveryTitle} ↗
      </a>
      <h2>{t.after}</h2>
      <p>{t.care}</p>
      {phone && (
        <WhatsApp
          phone={phone}
          lang={lang}
          message={
            {
              fr: "Bonjour, j’ai une question sur l’entretien de ma table.",
              en: "Hello, I have a question about caring for my table.",
              ar: "مرحباً، لدي سؤال عن العناية بطاولتي.",
            }[lang]
          }
        >
          {
            {
              fr: "Contacter l’atelier après livraison",
              en: "Ask about table care",
              ar: "استفسر عن العناية بالطاولة",
            }[lang]
          }
        </WhatsApp>
      )}
    </section>
  );
}
