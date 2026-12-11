import { catalog, componentReview } from "@/lib/db";
import { collectionId, paths, translationReady, type Language } from "@/lib/languages";
import nav from "@/lib/nav-copy.json";
import articles from "@/lib/article-copy.json";
import { words } from "@/lib/words";
import { Crumbs, DiningModels, SectionTitle } from "./Site";
import { CollectionGuideInvite } from "./CollectionGuideInvite";
import { SplitAction } from "./component-review/Preview";
import { ReviewBanner, ReviewBannerLink, reviewPhoto } from "./component-review/ReviewSections";
import { catalogueDisplay } from "@/lib/catalogue-display-data";
import { collectionOrder } from "@/lib/catalogue-display";

const custom = {
  fr: { title: "Vous cherchez un autre format ?", intro: "Montrez-nous la forme ou le détail qui vous plaît. Un croquis ou quelques mesures aident l’atelier à reprendre l’idée pour votre pièce.", action: "Présenter mon projet", empty: "Décrivez la table que vous cherchez à l’atelier." },
  en: { title: "Looking for a different size or shape?", intro: "Show us the shape or detail you like. With a sketch or a few measurements, we can discuss how it could work in your room.", action: "Tell us about your project", empty: "Tell the workshop what kind of table you’re looking for." },
  ar: { title: "هل تبحث عن مقاس أو شكل آخر؟", intro: "أرنا الشكل أو التفاصيل التي تعجبك. يكفي رسم أو بعض المقاسات لنناقش معك كيف تلائم الفكرة غرفتك.", action: "أرسل فكرة مشروعك", empty: "صِف للورشة الطاولة التي تبحث عنها." },
};

export async function CollectionPage({ id, lang = "fr" }: { id: "collection" | "coffee"; lang?: Language }) {
  const dining = id === "collection";
  const [catalogue, display] = await Promise.all([catalog(), catalogueDisplay()]);
  const models = collectionOrder(
    catalogue.filter((m) => collectionId(m.category) === id && translationReady(m, lang)),
    display[dining ? "dining-order" : "coffee-order"],
  );
  const t = words[lang], copy = custom[lang], project = paths[lang].project;
  const [title, intro] = dining
    ? [t.collectionTitle, t.collectionIntro]
    : lang === "fr"
      ? [
          "Tables basses en noyer massif",
          "Mesurez devant votre canapé en gardant le passage vers les portes et les fauteuils. Ouvrez un modèle pour voir le plateau de près et essayer votre format.",
        ]
      : articles[lang].coffee;
  return (
    <>
      <section className={dining ? "wrap diningCollection collectionPage" : "wrap collectionPage"}>
        <Crumbs lang={lang} items={[[nav[lang][id]]]} />
        <div className="pageIntro">
          <h1><span className="sectionHighlight">{title}</span></h1>
          <p>{intro}</p>
        </div>
        {models.length ? <DiningModels lang={lang} models={models} componentReview /> : <p>{copy.empty}</p>}
        <CollectionGuideInvite lang={lang} dining={dining} />
        {!componentReview && (
          <section className="collectionClosing">
            <SectionTitle>{copy.title}</SectionTitle>
            <p>{copy.intro}</p>
            <SplitAction href={project} lang={lang}>{copy.action}</SplitAction>
          </section>
        )}
      </section>
      {componentReview && (
        <ReviewBanner
          title={<SectionTitle>{copy.title}</SectionTitle>}
          intro={copy.intro}
          photo={reviewPhoto(models, lang, dining ? "rive-detail.webp" : "ronde-fumee.webp")}
          actions={<ReviewBannerLink href={project} lang={lang}>{copy.action}</ReviewBannerLink>}
        />
      )}
    </>
  );
}
