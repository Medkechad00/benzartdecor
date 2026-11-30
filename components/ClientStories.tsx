import { storyPath, type Story, type Review } from "@/lib/client-stories";
import type { Model } from "@/lib/domain";
import { photoAlt } from "@/lib/words";
import { languageNames, type Language } from "@/lib/languages";
import copy from "@/lib/home-copy.json";
import { Picture } from "./Site";

export function ClientStories({
  lang,
  stories,
  reviews,
  previewModel,
}: {
  lang: Language;
  stories: Story[];
  reviews: Review[];
  previewModel?: Model;
}) {
  const t = copy[lang];
  const publishedStories = stories.filter((s) => s.published);
  const publishedReviews = reviews.filter((r) => r.published);
  if (!publishedStories.length && !publishedReviews.length) {
    if (!previewModel) return null;
    return (
      <section
        id="chez-nos-clients"
        className="clientPreview"
        aria-labelledby="client-preview-title"
      >
        <div className="wrap clientPreviewLayout">
          <div className="clientPreviewHeading">
            <p className="previewLabel">{t.demoPreview}</p>
            <h2 id="client-preview-title">{t.clients}</h2>
          </div>
          <div className="clientPreviewPhoto">
            <Picture
              photo={{
                ...previewModel.config.images[0],
                alt: photoAlt(previewModel, 0, lang),
              }}
            />
          </div>
          <div className="clientPreviewDetails">
            <p>{t.cataloguePhoto}</p>
            <h3>
              <bdi>{previewModel.name}</bdi>
            </h3>
            <p className="reviewSlot">{t.reviewSlot}</p>
          </div>
        </div>
      </section>
    );
  }
  const review = (r: Review) => (
    <blockquote key={r.google}>
      {r.translation?.[lang] && r.language !== lang && (
        <p>
          {{ fr: "Traduction", en: "Translation", ar: "ترجمة" }[lang]} ·{" "}
          {r.translation[lang]}
        </p>
      )}
      <p lang={r.language} dir="auto">
        {r.original}
      </p>
      <a href={r.google}>
        {t.review} · {languageNames[r.language]}
      </a>
    </blockquote>
  );
  return (
    <section id="chez-nos-clients" className="wrap section">
      {publishedStories.length > 0 && (
        <>
          <h2>{t.clients}</h2>
          {publishedStories.map((s) => (
            <article key={s.id}>
              <img src={s.image} alt={s.copy[lang].alt} />
              <h3>{s.copy[lang].title}</h3>
              <p>
                {s.model} · <bdi>{s.dimensions}</bdi>
                {s.city &&
                  " · " +
                    {
                      fr: "Livrée à ",
                      en: "Delivered to ",
                      ar: "تمّ التسليم في ",
                    }[lang] +
                    s.city}
              </p>
              <a href={storyPath(s, lang)}>{t.explore}</a>
              {publishedReviews.filter((r) => r.storyId === s.id).map(review)}
            </article>
          ))}
        </>
      )}
      {publishedReviews.some(
        (r) => !publishedStories.some((s) => s.id === r.storyId),
      ) && (
        <>
          <h2>
            {
              {
                fr: "Avis de nos clients",
                en: "Client reviews",
                ar: "آراء زبنائنا",
              }[lang]
            }
          </h2>
          {publishedReviews
            .filter((r) => !publishedStories.some((s) => s.id === r.storyId))
            .map(review)}
        </>
      )}
    </section>
  );
}
