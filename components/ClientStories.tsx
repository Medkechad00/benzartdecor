import { publishedStories, reviews, storyPath } from "@/lib/client-stories";
import { languageNames, type Language } from "@/lib/languages";
import copy from "@/lib/home-copy.json";
export function ClientStories({ lang }: { lang: Language }) {
  if (!publishedStories.length && !reviews.length) return null;
  const t = copy[lang];
  const review = (r: (typeof reviews)[number]) => (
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
    <section className="wrap section">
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
              {reviews.filter((r) => r.storyId === s.id).map(review)}
            </article>
          ))}
        </>
      )}
      {reviews.some(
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
          {reviews
            .filter((r) => !publishedStories.some((s) => s.id === r.storyId))
            .map(review)}
        </>
      )}
    </section>
  );
}
