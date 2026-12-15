import nav from "@/lib/nav-copy.json";
import { paths, type Language } from "@/lib/languages";
import { publicPageCopy, deliveryAccessCopy } from "@/lib/public-page-copy";
import { QuoteGuideLink } from "./QuoteGuideLink";
import { deliveryPhoto } from "@/lib/editorial-photos";
import { EditorialPhoto } from "./EditorialGuide";
import { EditorialLink } from "./EditorialLink";
import { PublicPageClosing } from "./PublicPageClosing";
import { Crumbs, SectionTitle } from "./Site";
import { PurchaseFaqs } from "./PurchaseFaqs";
import { orderConditions } from "@/lib/order-content-data";
import { conditionText } from "@/lib/order-content";

export async function Delivery({ lang = "fr" }: { lang?: Language }) {
  const copy = publicPageCopy[lang].delivery;
  const access = deliveryAccessCopy[lang];
  const routes = paths[lang];
  const [national, remote, international] = copy.destinations;
  const terms = await orderConditions();

  return (
    <article className="wrap publicEditorial deliveryPage">
      <Crumbs lang={lang} items={[[nav[lang].delivery]]} />
      <header className="publicEditorialOpening deliveryOpening">
        <div>
          <h1>
            <span className="sectionHighlight">{copy.title}</span>
          </h1>
          <p className="sectionLead">{copy.intro}</p>
          <nav className="publicEditorialActions" aria-label={copy.jump}>
            {["maroc", "international", "preparation"].map((id, i) => (
              <EditorialLink
                key={id}
                lang={lang}
                href={"#" + id}
                direction="end"
              >
                {copy.jumps[i]}
              </EditorialLink>
            ))}
          </nav>
        </div>
        <EditorialPhoto
          src={deliveryPhoto}
          alt={copy.photoAlt}
          className="deliveryPhotograph"
          focus="47% 50%"
          sizes="(max-width: 760px) calc(100vw - max(2.5rem, 9.6vw)), (max-width: 1440px) 44.73vw, 645px"
          fetchPriority="high"
        />
      </header>
      <section className="publicEditorialSection deliveryDestinations">
        <SectionTitle>{copy.destinationsTitle}</SectionTitle>
        <div className="deliveryDestinationsGrid">
          <div id="maroc">
            <h3>{national.title}</h3>
            <p>{conditionText(national.text, lang, terms)}</p>
            <h3>{remote.title}</h3>
            <p>{remote.text}</p>
          </div>
          <div id="international">
            <h3>{international.title}</h3>
            <p>{international.text}</p>
          </div>
        </div>
      </section>
      <section
        id="preparation"
        className="publicEditorialSection deliveryPreparation"
      >
        <SectionTitle>{copy.prepareTitle}</SectionTitle>
        <p>{copy.prepareIntro}</p>
        <dl className="deliveryChecklist">
          {copy.prepare.map((item) => (
            <div key={item.title}>
              <dt>{item.title}</dt>
              <dd>{item.text}</dd>
            </div>
          ))}
        </dl>
        <section id="access" className="deliveryAccess">
          <SectionTitle>{access.title}</SectionTitle>
          <p>{access.intro}</p>
          <dl className="deliveryChecklist">
            {access.items.map((item) => <div key={item.title}><dt>{item.title}</dt><dd>{item.text}</dd></div>)}
          </dl>
          <p>{access.after}</p>
          <QuoteGuideLink lang={lang}>{access.action}</QuoteGuideLink>
        </section>
      </section>
      <section className="publicEditorialSection publicEditorialText">
        <SectionTitle>{copy.priceTitle}</SectionTitle>
        <p>{conditionText(copy.priceText, lang, terms)}</p>
      </section>
      <PurchaseFaqs lang={lang} journey="delivery" />
      <PublicPageClosing
        lang={lang}
        title={copy.nextTitle}
        text={copy.nextText}
        action={{ href: routes.project, label: copy.nextAction }}
        secondary={{ href: routes.contact, label: copy.secondaryAction }}
      />
    </article>
  );
}
