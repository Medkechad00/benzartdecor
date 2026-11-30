import { notFound } from "next/navigation";
import { publishedStories } from "@/lib/story-data";
import { catalog } from "@/lib/db";
import { storyPath, storyTitle } from "@/lib/client-stories";
import { paths, type Language } from "@/lib/languages";
import labels from "@/lib/nav-copy.json";
import { ClientStoryCard } from "./ClientStories";
export async function StoryPage({
  lang,
  slug,
}: {
  lang: Language;
  slug?: string;
}) {
  const stories = await publishedStories(),
    t = labels[lang];
  if (!stories.length) notFound();
  if (!slug)
    return (
      <section className="wrap section">
        <h1>{t.projects}</h1>
        <ul>
          {stories.map((s) => (
            <li key={s.id}>
              <a className="textlink" href={storyPath(s, lang)}>
                {storyTitle(s, lang)}
              </a>
            </li>
          ))}
        </ul>
      </section>
    );
  const story = stories.find((s) => s.id === slug);
  if (!story) notFound();
  const model = (await catalog()).find((m) => m.id === story.model_id);
  return (
    <section className="wrap section">
      <a href={paths[lang].projects}>{t.projects}</a>
      <h1>{storyTitle(story, lang)}</h1>
      <ClientStoryCard detail lang={lang} story={story} model={model} />
    </section>
  );
}
