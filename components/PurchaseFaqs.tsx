import { Fragment } from "react";
import type { Language } from "@/lib/languages";
import { paths } from "@/lib/languages";
import { faqEntries, faqTitle, historicFaqAnchors, type FaqEntry, type PurchaseJourney } from "@/lib/order-content";
import { orderConditions, orderFaq } from "@/lib/order-content-data";
import { productDetailCopy } from "@/lib/product-detail-copy";
import { GuideAwareLink } from "./GuideAwareLink";
import { FaqSummary } from "./FaqSummary";
import styles from "./PurchaseFaqs.module.css";
import { offerCopy } from "@/lib/starting-offer";

type FaqPlacement = Exclude<PurchaseJourney, "home">;

export async function PurchaseFaqs({ lang = "fr", journey, startingOffer }: {
  lang?: Language;
  journey: FaqPlacement | "product";
  startingOffer?: "standard" | "morocco";
}) {
  const [document, terms] = await Promise.all([orderFaq(), orderConditions()]);
  const placements: FaqPlacement[] = journey === "product" ? ["model", "order"] : [journey];
  const questions = new Map<string, FaqEntry & { anchor: string; aliases: string[] }>();
  const missing = new Set<string>();
  for (const placement of placements) {
    for (const id of historicFaqAnchors[placement]) missing.add(`faq-${placement}-${id}`);
    for (const entry of faqEntries(document, placement, lang, terms)) {
      const anchor = `faq-${placement}-${entry.id}`;
      missing.delete(anchor);
      const row = questions.get(entry.id);
      if (row) {
        row.aliases.push(anchor);
      } else {
        const answer = startingOffer && entry.id === "delivery-price"
          ? startingOffer === "morocco" ? offerCopy[lang].scopedFaq : offerCopy[lang].faq
          : entry.answer;
        questions.set(entry.id, { ...entry, answer, anchor, aliases: [] });
      }
    }
  }
  const titleId = journey === "product" ? "faq-model-title" : `faq-${journey}-title`;
  if (journey === "product") missing.add("faq-order-title");
  const anchors = [...missing].map((id) => <span className={styles.anchor} aria-hidden="true" key={id} id={id} />);
  if (!questions.size) return <>{anchors}</>;
  const title = journey === "product" ? productDetailCopy[lang].questionsHeading : faqTitle(journey, lang);
  return (
    <section className={journey === "product" ? styles.compact : styles.section} data-faq-journey={journey} aria-labelledby={titleId}>
      {anchors}
      <h2 className="sectionTitle" id={titleId}><span className="sectionHighlight">{title}</span></h2>
      <div className={styles.questions}>
        {[...questions.values()].map((entry, index) => (
          <Fragment key={entry.id}>
            {entry.aliases.map((id) => <span className={styles.anchor} aria-hidden="true" key={id} id={id} />)}
            <details id={entry.anchor} name={`purchase-faq-${journey}`} open={index === 0}>
              <FaqSummary>{entry.question}</FaqSummary>
              <div className={styles.answer}>
                <p>{entry.answer}</p>
                {entry.link && <GuideAwareLink lang={lang} href={paths[lang][entry.link.page] + (entry.link.hash ? "#" + entry.link.hash : "")}>{entry.link.label}</GuideAwareLink>}
              </div>
            </details>
          </Fragment>
        ))}
      </div>
    </section>
  );
}
