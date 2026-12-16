import { settings, live, origin } from "@/lib/db";
import { estimate, isDuoPartner, type Model } from "@/lib/domain";
import { collectionId, paths, translationReady, type Language } from "@/lib/languages";
import nav from "@/lib/nav-copy.json";
import { productCopy } from "@/lib/public-request-copy";
import { Crumbs, ModelReviewCard, SectionTitle } from "./Site";
import { Product } from "./Product";
import { EditorialLink } from "./EditorialLink";
import { PurchaseFaqs } from "./PurchaseFaqs";
import { orderConditions } from "@/lib/order-content-data";
import { conditionText } from "@/lib/order-content";
import { ModelStory } from "./ModelStory";
import { recipeWhatsAppPilot } from "@/lib/recipe-whatsapp";

export async function ProductPage({ model, models, lang = "fr" }: {
  model: Model;
  models: Model[];
  lang?: Language;
}) {
  const [{ whatsapp, email }, terms] = await Promise.all([settings(), orderConditions()]);
  const category = collectionId(model.category);
  const p = paths[lang], copy = productCopy[lang];
  const { finish, reference, related } = model.config;
  const suggestions = models.filter((item) =>
    item.id !== model.id && related.includes(item.id) && translationReady(item, lang),
  );
  return (
    <article className="wrap modelPage">
      <Crumbs lang={lang} items={[[nav[lang][category], p[category]], [model.name]]} />
      <Product
        key={model.id + ":" + model.version}
        m={model}
        lang={lang}
        phone={whatsapp}
        email={email}
        estimateDeliveryLabel={terms.estimateLabel[lang]}
        moroccoTiming={conditionText("{{moroccoTiming}}", lang, terms)}
        questions={<div className="productQuestions">
          <PurchaseFaqs lang={lang} journey="product" startingOffer={!recipeWhatsAppPilot() && model.config.startingOffer ? (model.config.startingOffer.deliveryScope ?? "standard") : undefined} />
          <EditorialLink href={p[category]} lang={lang} className="productBack">{copy.backAction} · {nav[lang][category]}</EditorialLink>
        </div>}
        duo={models.find((item) => isDuoPartner(model, item)) ?? null}
        initial={estimate(model, { id: model.id, dims: reference, finish, duo: false }, live)}
        siteOrigin={origin}
        whatsappPilot={recipeWhatsAppPilot()}
      />
      <ModelStory model={model} lang={lang} />
      {suggestions.length > 0 && (
        <section className="productRelated">
          <SectionTitle>{copy.relatedTitle}</SectionTitle>
          <div className="modelGrid reviewCardGrid">
            {suggestions.map((item) => <ModelReviewCard key={item.id} m={item} lang={lang} deferUntilCritical />)}
          </div>
        </section>
      )}
    </article>
  );
}
