import Image from "next/image";
import { notFound } from "next/navigation";
import { publishedStories } from "@/lib/story-data";
import { catalog } from "@/lib/db";
import { storyPath, type Story } from "@/lib/client-stories";
import { modelLinks, paths, type Language } from "@/lib/languages";
import { publicPageCopy } from "@/lib/public-page-copy";
import labels from "@/lib/nav-copy.json";
import { EditorialLink } from "./EditorialLink";
import { PublicPageClosing } from "./PublicPageClosing";
import { Crumbs, SectionTitle } from "./Site";
import { StoryGallery } from "./StoryGallery";

function storyPhotos(story: Story, lang: Language) {
  const label = { fr: "Vue", en: "View", ar: "صورة" }[lang];
  return story.photos.slice(0, 3).map((photo, i) => ({
    src: "/photos-clients/" + story.id + "/" + photo + "/",
    alt: story.model_name + " · " + label + " " + (i + 1),
  }));
}

function StoryFacts({ story }: { story: Story }) {
  const facts = [story.city, story.dimensions].filter(Boolean);
  if (!facts.length) return null;
  return (
    <p className="completedStoryFacts">
      {facts.map((value, i) => (
        <span key={i}>
          {i > 0 && " · "}
          <bdi>{value}</bdi>
        </span>
      ))}
    </p>
  );
}

export async function StoryPage({
  lang,
  slug,
}: {
  lang: Language;
  slug?: string;
}) {
  const stories = await publishedStories();
  if (!stories.length) notFound();
  const copy = publicPageCopy[lang].projects;
  const routes = paths[lang];
  const projectAction = { href: routes.project, label: copy.nextAction };

  if (!slug)
    return (
      <article className="wrap publicEditorial completedStories">
        <Crumbs lang={lang} items={[[labels[lang].projects]]} />
        <header className="completedStoriesIntro">
          <h1>
            <span className="sectionHighlight">{copy.title}</span>
          </h1>
          <p className="sectionLead">{copy.intro}</p>
        </header>
        <ul className="completedStoriesGrid">
          {stories.map((story) => {
            const [cover] = storyPhotos(story, lang);
            return (
              <li key={story.id} className="completedStoryEntry">
                {cover && (
                  <div className="completedStoryCover">
                    <Image
                      src={cover.src}
                      alt={cover.alt}
                      fill
                      unoptimized
                      sizes="(max-width: 760px) 90vw, 44vw"
                    />
                  </div>
                )}
                <div>
                  <h2>
                    <bdi>{story.model_name}</bdi>
                  </h2>
                  <StoryFacts story={story} />
                  <EditorialLink href={storyPath(story, lang)} lang={lang}>
                    {copy.view}
                  </EditorialLink>
                </div>
              </li>
            );
          })}
        </ul>
        <PublicPageClosing
          lang={lang}
          title={copy.nextTitle}
          text={copy.nextText}
          action={projectAction}
        />
      </article>
    );

  const story = stories.find((entry) => entry.id === slug);
  if (!story) notFound();
  const model = (await catalog()).find((entry) => entry.id === story.model_id);
  const modelHref = model && modelLinks(model)[lang];
  const translation =
    story.language !== lang && story.translations[lang]?.trim();

  return (
    <article className="wrap publicEditorial completedStory">
      <Crumbs
        lang={lang}
        items={[[labels[lang].projects, routes.projects], [story.model_name]]}
      />
      <header>
        <h1>
          <span className="sectionHighlight">
            <bdi>{story.model_name}</bdi>
          </span>
        </h1>
        <StoryFacts story={story} />
      </header>
      <div className="completedStoryLayout">
        <StoryGallery lang={lang} photos={storyPhotos(story, lang)} />
        <section className="completedStoryWords">
          <SectionTitle>{copy.quoteTitle}</SectionTitle>
          <blockquote lang={translation ? lang : story.language} dir="auto">
            {translation || story.original}
          </blockquote>
          {story.first_name && (
            <p className="completedStoryFacts">
              <bdi>{story.first_name}</bdi>
            </p>
          )}
          {translation && (
            <details>
              <summary>{copy.originalAction}</summary>
              <p lang={story.language} dir="auto">
                {story.original}
              </p>
            </details>
          )}
          {modelHref && (
            <EditorialLink href={modelHref} lang={lang}>
              {copy.modelAction}
            </EditorialLink>
          )}
        </section>
      </div>
      <PublicPageClosing
        lang={lang}
        title={copy.nextTitle}
        text={copy.nextText}
        action={projectAction}
        secondary={{ href: routes.projects, label: copy.all }}
      />
    </article>
  );
}
