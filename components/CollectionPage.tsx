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
  fr: { title: "Vous imaginez une autre forme ?", intro: "Envoyez une photo, un croquis ou les mesures dont vous disposez.", action: "Présenter mon projet", empty: "Parlez-nous de la table que vous cherchez." },
  en: { title: "Have a different shape in mind?", intro: "Send a photo, a sketch or the measurements you have so far.", action: "Tell us about your project", empty: "Tell us what kind of table you’re looking for." },
  ar: { title: "هل تفكّر في شكل آخر؟", intro: "أرسل صورة أو رسماً أو المقاسات التي تعرفها.", action: "أرسل فكرة مشروعك", empty: "أخبرنا عن الطاولة التي تبحث عنها." },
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
          "Commencez par la forme qui convient à votre salon. Un plateau rond libère les angles devant le canapé. Deux tables indépendantes permettent de rapprocher la petite d’un fauteuil. Sur chaque fiche, retrouvez les photos, les dimensions personnalisables et l’estimation du modèle.",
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
