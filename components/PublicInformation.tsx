import { StickyPanel } from "./PublicScroll";
import nav from "@/lib/nav-copy.json";
import { settings, origin } from "@/lib/db";
import { recipeWhatsAppPilot } from "@/lib/recipe-whatsapp";
import { RecipeProjectRequest } from "./RecipeJourney";
import { paths, type Language } from "@/lib/languages";
import { publicPageCopy } from "@/lib/public-page-copy";
import { legalCopy } from "@/lib/legal-copy";
import { conditionText } from "@/lib/order-content";
import { orderConditions } from "@/lib/order-content-data";
import { PolicyText } from "./PolicyText";
import { EditorialLink } from "./EditorialLink";
import { WhatsApp } from "./PublicClient";
import { PublicPageClosing } from "./PublicPageClosing";
import { Crumbs, SectionTitle } from "./Site";
import { SplitAction } from "./component-review/Preview";

export async function ContactPage({ lang = "fr" }: { lang?: Language }) {
  const copy = publicPageCopy[lang].contact;
  const { whatsapp, email } = await settings();
  const routes = paths[lang];
  const [chat, call, mail] = copy.methods;
  const number = whatsapp?.replace(
    /^(\+212)(\d{3})(\d{3})(\d{3})$/,
    "$1 $2 $3 $4",
  );

  return (
    <article className="wrap publicEditorial contactPage">
      <Crumbs lang={lang} items={[[nav[lang].contact]]} />
      <section className="publicEditorialOpening contactOpening">
        <div>
          <h1>
            <span className="sectionHighlight">{copy.title}</span>
          </h1>
          <p className="sectionLead">{copy.intro}</p>
        </div>
        <ul className="contactMethods">
          {whatsapp && (
            <>
              <li>
                <h2>{chat.title}</h2>
                <p>{chat.text}</p>
                <RecipeProjectRequest enabled={recipeWhatsAppPilot()} phone={whatsapp} lang={lang} pageUrl={origin + routes.contact}>
                <WhatsApp
                  primary
                  phone={whatsapp}
                  lang={lang}
                  message={copy.message}
                >
                  {chat.action}
                </WhatsApp>
                </RecipeProjectRequest>
              </li>
              <li>
                <h2>{call.title}</h2>
                <p>{call.text}</p>
                <EditorialLink href={"tel:" + whatsapp} lang={lang}>
                  {call.action} · <bdi dir="ltr">{number}</bdi>
                </EditorialLink>
              </li>
            </>
          )}
          <li>
            <h2>{mail.title}</h2>
            <p>{mail.text}</p>
            {whatsapp ? (
              <EditorialLink href={"mailto:" + email} lang={lang}>
                {mail.action} · <bdi dir="ltr">{email}</bdi>
              </EditorialLink>
            ) : (
              <SplitAction href={"mailto:" + email} lang={lang} tone="light">
                {mail.action}
              </SplitAction>
            )}
            {!whatsapp && (
              <p>
                <bdi dir="ltr">{email}</bdi>
              </p>
            )}
          </li>
        </ul>
      </section>
      <section className="publicEditorialSection contactPreparation">
        <SectionTitle>{copy.prepareTitle}</SectionTitle>
        <dl className="contactChecklist">
          {copy.prepare.map((item) => (
            <div key={item.title}>
              <dt>{item.title}</dt>
              <dd>{item.text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <PublicPageClosing
        lang={lang}
        title={copy.nextTitle}
        text={copy.nextText}
        action={{ href: routes.project, label: copy.nextAction }}
        secondary={{ href: routes.collection, label: copy.secondaryAction }}
        emphasis={false}
      />
    </article>
  );
}

type Policy = "privacy" | "legal";
const contents = { fr: "Sur cette page", en: "On this page", ar: "في هذه الصفحة" };

export async function PolicyPage({ lang = "fr", id }: { lang?: Language; id: Policy }) {
  const [{ email, whatsapp }, terms] = await Promise.all([settings(), id === "legal" ? orderConditions() : null]);
  const copy = legalCopy[lang][id], routes = paths[lang];
  const other = id === "privacy" ? "legal" : "privacy";
  return (
    <article className="wrap publicEditorial policyPage">
      <Crumbs lang={lang} items={[[nav[lang][id]]]} />
      <header>
        <h1><span className="sectionHighlight">{copy.title}</span></h1>
        <p className="sectionLead">{copy.intro}</p>
      </header>
      <div className="policyLayout">
        <StickyPanel as="nav" className="policyNav" labelledBy="policy-contents">
          <p id="policy-contents">{contents[lang]}</p>
          <ul>{copy.sections.map(section => <li key={section.id}><EditorialLink href={"#" + section.id} lang={lang} direction="end">{section.title}</EditorialLink></li>)}</ul>
        </StickyPanel>
        <div className="policySections">
          {copy.sections.map(section => <section id={section.id} key={section.id}>
            <SectionTitle>{section.title}</SectionTitle>
            {section.paragraphs.map((text, index) => <p key={index}><PolicyText text={terms ? conditionText(text, lang, terms) : text} email={email} phone={whatsapp} /></p>)}
          </section>)}
          <p className="policySources">
            <EditorialLink lang={lang} href={id === "privacy" ? "https://www.cndp.ma/conformite-des-sites-web/" : "https://adala.justice.gov.ma/api/uploads/2024/03/01/protection%20de%20consommateur-1709283839988.pdf"}>
              {id === "privacy" ? { fr: "CNDP — protection des données sur les sites web", en: "CNDP — data protection on websites", ar: "اللجنة الوطنية — حماية البيانات على المواقع" }[lang] : { fr: "Loi 31-08 — texte du ministère de la Justice", en: "Law 31-08 — Ministry of Justice text", ar: "القانون 31-08 — نص وزارة العدل" }[lang]}
            </EditorialLink>
          </p>
          <div className="publicEditorialActions">
            <EditorialLink href={routes[other]} lang={lang}>{nav[lang][other]}</EditorialLink>
            <EditorialLink href={"mailto:" + email} lang={lang}><bdi dir="ltr">{email}</bdi></EditorialLink>
          </div>
        </div>
      </div>
    </article>
  );
}
