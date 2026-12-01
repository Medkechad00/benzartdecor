import "server-only";
import { storyPath, type Story } from "@/lib/client-stories";
import { review } from "@/lib/db";
import type { Model } from "@/lib/domain";
import { photoAlt } from "@/lib/words";
import { languageNames, modelLinks, type Language } from "@/lib/languages";
import { paths } from "@/lib/languages";
import nav from "@/lib/nav-copy.json";
import type { DemoTestimonial } from "@/supabase/demo/temoignages";
import copy from "@/lib/home-copy.json";
import { StoryGallery } from "./StoryGallery";
import { SectionTitle } from "./Site";
import { UiIcon } from "./BrandIcons";
import { StoryProjects, type StoryProject } from "./StoryProjects";

function projectFor(
  lang: Language,
  story: Story | DemoTestimonial,
  model?: Model,
  detail = false,
): StoryProject {
  const demo = "slug" in story;
  const name = model?.name ?? (demo ? "" : story.model_name);
  const t = copy[lang];
  const link = model && modelLinks(model)[lang];
  const photos = demo
    ? (model?.config.images ?? []).slice(0, story.maxPhotos).map((p, i) => ({
        src: "/media/" + p.path,
        alt: photoAlt(model!, i, lang),
      }))
    : story.photos.map((p, i) => ({
        src: "/photos-clients/" + story.id + "/" + p + "/",
        alt:
          name +
          " · " +
          { fr: "Vue", en: "View", ar: "صورة" }[lang] +
          " " +
          (i + 1),
      }));
  const translated =
    story.translations[lang]?.trim() && story.language !== lang
      ? story.translations[lang]
      : null;
  const originalLanguage =
    story.language === "ary"
      ? {
          fr: "darija marocaine",
          en: "Moroccan Darija",
          ar: "الدارجة المغربية",
        }[lang]
      : languageNames[story.language];
  const signature = demo
    ? []
    : [story.first_name, story.city, story.dimensions].filter(Boolean);
  const gallery = (
    <StoryGallery
      key={photos.map((p) => p.src).join("|")}
      lang={lang}
      photos={photos}
    />
  );
  return {
    id: demo ? story.slug : story.id,
    name,
    gallery: demo ? (
      <figure className="storyCatalogue">
        {gallery}
        <figcaption>{t.cataloguePhoto}</figcaption>
      </figure>
    ) : (
      gallery
    ),
    words: (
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
              · {originalLanguage} <UiIcon kind="disclose" />
            </summary>
            <p lang={story.language} dir="auto">
              {story.original}
            </p>
          </details>
        )}
        {signature.length > 0 && (
          <p className="storySignature">
            {signature.map((v, i) => (
              <span key={i}>
                {i > 0 ? " · " : ""}
                <bdi>{v}</bdi>
              </span>
            ))}
          </p>
        )}
        <div className="inlineLinks">
          {link && (
            <a className="textlink" href={link}>
              {t.view} <UiIcon kind="out" lang={lang} />
            </a>
          )}
          {!demo && !detail && <a href={storyPath(story, lang)}>{t.explore}</a>}
        </div>
      </>
    ),
  };
}

export function ClientStoryCard({
  lang,
  story,
  model,
  detail = false,
}: {
  lang: Language;
  story: Story;
  model?: Model;
  detail?: boolean;
}) {
  return (
    <StoryProjects
      lang={lang}
      heading="h2"
      projects={[projectFor(lang, story, model, detail)]}
    />
  );
}

export async function ClientStories({
  lang,
  stories,
  models,
}: {
  lang: Language;
  stories: Story[];
  models: Model[];
}) {
  let label;
  let projects = stories.map((story) =>
    projectFor(
      lang,
      story,
      models.find((m) => m.id === story.model_id),
    ),
  );
  if (!projects.length && review) {
    const { demoTestimonials, demoLabel } =
      await import("@/supabase/demo/temoignages");
    label = demoLabel[lang];
    projects = demoTestimonials.flatMap((sample) => {
      const model = models.find((m) => m.slug === sample.slug);
      return model?.config.images.length
        ? [projectFor(lang, sample, model)]
        : [];
    });
  }
  if (!projects.length) return null;
  return (
    <section
      id="chez-nos-clients"
      className="clientStorySection"
      aria-labelledby="clients-heading"
    >
      <div className="wrap">
        <header className="storySectionHead">
          <SectionTitle id="clients-heading">{copy[lang].clients}</SectionTitle>
          <p className="sectionLead">{copy[lang].sectionIntros.clients}</p>
          {label && <p className="previewLabel">{label}</p>}
        </header>
        <StoryProjects lang={lang} projects={projects} />
        {stories.length > 0 && (
          <a className="textlink" href={paths[lang].projects}>
            {nav[lang].projects} <UiIcon kind="out" lang={lang} />
          </a>
        )}
      </div>
    </section>
  );
}
