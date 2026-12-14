import { PublicLink } from "./PublicLink";
import "server-only";
import { storyPath, type Story } from "@/lib/client-stories";
import { review } from "@/lib/db";
import type { Model } from "@/lib/domain";
import { photoAlt } from "@/lib/words";
import { languageNames, modelLinks, tablePath, type Language } from "@/lib/languages";
import { paths } from "@/lib/languages";
import nav from "@/lib/nav-copy.json";
import copy from "@/lib/home-copy.json";
import reviewCopy from "@/lib/component-review-copy.json";
import { EditorialLink } from "./EditorialLink";
import { StoryGallery } from "./StoryGallery";
import { SectionTitle } from "./Site";
import { UiIcon } from "./BrandIcons";
import { StoryProjects, type StoryProject } from "./StoryProjects";
import { HomeTestimonials, type HomeTestimonial } from "./HomeTestimonials";
import { homeTestimonialsCopy, homeTestimonialExamples } from "@/lib/home-testimonials-copy";

function projectFor(
  lang: Language,
  story: Story,
  model?: Model,
  detail = false,
  revision = false,
): StoryProject {
  const name = model?.name ?? story.model_name;
  const t = copy[lang];
  const link = model && modelLinks(model)[lang];
  const photos = story.photos.slice(0, 3).map((p, i) => ({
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
  const originalLanguage = languageNames[story.language];
  const signature = [story.first_name, story.city, story.dimensions].filter(Boolean);
  const gallery = (
    <StoryGallery
      key={photos.map((p) => p.src).join("|")}
      lang={lang}
      photos={photos}
    />
  );
  return {
    id: story.id,
    name,
    gallery: photos.length ? gallery : null,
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
        {revision && link && (
          <EditorialLink href={link} lang={lang}>
            {reviewCopy[lang].homeRevision.stories.modelAction}
          </EditorialLink>
        )}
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
        {!revision && (
          <div className="inlineLinks">
            {link && (
              <PublicLink className="textlink" href={link}>
                {t.view} <UiIcon kind="out" lang={lang} />
              </PublicLink>
            )}
            {!detail && (
              <PublicLink href={storyPath(story, lang)}>{t.explore}</PublicLink>
            )}
          </div>
        )}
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

export async function ClientStories({ lang, stories, models }: { lang: Language; stories: Story[]; models: Model[] }) {
  const t = homeTestimonialsCopy[lang];
  const confirmed = stories.filter(story => story.published && story.consent);
  let projects: HomeTestimonial[] = confirmed.map(story => {
    const model = models.find(item => item.id === story.model_id);
    const translated = story.language !== lang ? story.translations[lang]?.trim() : undefined;
    return {
      id: story.id,
      quote: translated || story.original,
      quoteLanguage: translated ? lang : story.language,
      attribution: story.first_name,
      city: story.city || undefined,
      photo: story.photos[0] ? {
        src: "/photos-clients/" + story.id + "/" + story.photos[0] + "/",
        alt: [story.model_name, story.first_name, story.city].filter(Boolean).join(" · "),
      } : undefined,
      href: model && modelLinks(model)[lang],
      original: translated ? { text: story.original, language: story.language } : undefined,
    };
  });
  const examples = !projects.length && review;
  if (examples) {
    projects = homeTestimonialExamples.flatMap(sample => {
      const model = models.find(item => item.slug === sample.slug && modelLinks(item)[lang] && item.config.images.length);
      return model ? [{
        id: "example-" + model.slug,
        quote: sample.quotes[lang],
        quoteLanguage: lang,
        attribution: t.exampleAttribution,
        photo: { src: "/media/" + model.config.images[0].path, alt: photoAlt(model, 0, lang) },
        href: tablePath(model, lang),
      }] : [];
    });
  }
  if (!projects.length) return null;
  return (
    <section id="chez-nos-clients" className="clientStorySection homeStories homeClientPortrait" aria-labelledby="clients-heading">
      <div className="wrap">
        <SectionTitle id="clients-heading">{t.title}</SectionTitle>
        {examples && <p className="previewLabel">{{ fr: "Témoignages de démonstration · exemples fictifs réservés à la recette locale", en: "Demo testimonials · fictional examples for local review", ar: "شهادات تجريبية · أمثلة افتراضية للمراجعة المحلية فقط" }[lang]}</p>}
        <p className="sectionLead homeTestimonialIntro">{reviewCopy[lang].homeRevision.stories.intro}</p>
        <HomeTestimonials projects={projects} lang={lang} />
        {confirmed.length > 0 && <EditorialLink href={paths[lang].projects} lang={lang}>{nav[lang].projects}</EditorialLink>}
      </div>
    </section>
  );
}
