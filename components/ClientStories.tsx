import { storyPath, type Story } from "@/lib/client-stories";
import type { Model } from "@/lib/domain";
import { photoAlt } from "@/lib/words";
import { languageNames, modelLinks, type Language } from "@/lib/languages";
import copy from "@/lib/home-copy.json";
import { StoryGallery } from "./StoryGallery";

export function ClientStoryCard({
  lang,
  story,
  model,
  detail = false,
}: {
  lang: Language;
  story?: Story;
  model?: Model;
  detail?: boolean;
}) {
  const t = copy[lang],
    name = model?.name ?? story?.model_name ?? "";
  const link = model && modelLinks(model)[lang];
  const photos = story
    ? story.photos.map((photo, i) => ({
        src: "/photos-clients/" + story.id + "/" + photo + "/",
        alt:
          name +
          " · " +
          { fr: "Vue", en: "View", ar: "صورة" }[lang] +
          " " +
          (i + 1),
      }))
    : (model?.config.images ?? [])
        .slice(0, 3)
        .map((p, i) => ({
          src: "/media/" + p.path,
          alt: photoAlt(model!, i, lang),
        }));
  if (!photos.length) return null;
  const translated =
    story && story.language !== lang && story.translations[lang]?.trim()
      ? story.translations[lang]
      : null;
  return (
    <article className="storySpread">
      <div className="storyWords">
        {!story && <p className="previewLabel">{t.demoPreview}</p>}
        <h3>
          <bdi>{name}</bdi>
        </h3>
        {story ? (
          <>
            {translated && (
              <p className="storyTranslation">
                {{ fr: "Traduction", en: "Translation", ar: "ترجمة" }[lang]}
              </p>
            )}
            <blockquote lang={translated ? lang : story.language} dir="auto">
              {translated || story.original}
            </blockquote>
            {translated && (
              <details>
                <summary>
                  {
                    {
                      fr: "Lire le texte original",
                      en: "Read the original",
                      ar: "اقرأ النص الأصلي",
                    }[lang]
                  }{" "}
                  · {languageNames[story.language]}
                </summary>
                <p lang={story.language} dir="auto">
                  {story.original}
                </p>
              </details>
            )}
            {(story.first_name || story.city || story.dimensions) && (
              <p className="storySignature">
                {[story.first_name, story.city, story.dimensions]
                  .filter(Boolean)
                  .map((v, i) => (
                    <span key={i}>
                      {i > 0 ? " · " : ""}
                      <bdi>{v}</bdi>
                    </span>
                  ))}
              </p>
            )}
          </>
        ) : (
          <>
            <p className="reviewSlot">{t.reviewSlot}</p>
            <p>{t.cataloguePhoto}</p>
          </>
        )}
        <div className="inlineLinks">
          {link && (
            <a className="textlink" href={link}>
              {t.view} {lang === "ar" ? "↖" : "↗"}
            </a>
          )}
          {story && !detail && <a href={storyPath(story, lang)}>{t.explore}</a>}
        </div>
      </div>
      <StoryGallery
        key={photos.map((p) => p.src).join("|")}
        lang={lang}
        photos={photos}
      />
    </article>
  );
}
export function ClientStories({
  lang,
  stories,
  models,
  previewModel,
}: {
  lang: Language;
  stories: Story[];
  models: Model[];
  previewModel?: Model;
}) {
  if (!stories.length && !previewModel) return null;
  return (
    <section
      id="chez-nos-clients"
      className="clientStorySection"
      aria-labelledby="clients-heading"
    >
      <div className="wrap">
        <h2 id="clients-heading">{copy[lang].clients}</h2>
        {stories.length ? (
          stories.map((story) => (
            <ClientStoryCard
              key={story.id}
              lang={lang}
              story={story}
              model={models.find((m) => m.id === story.model_id)}
            />
          ))
        ) : (
          <ClientStoryCard lang={lang} model={previewModel} />
        )}
      </div>
    </section>
  );
}
