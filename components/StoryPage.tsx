import { notFound } from "next/navigation";
import { publishedStories, storyPath } from "@/lib/client-stories";
import { paths, type Language } from "@/lib/languages";
import labels from "@/lib/nav-copy.json";
export function StoryPage({ lang, slug }: { lang: Language; slug?: string }) {
  if (!publishedStories.length) notFound();
  const t = labels[lang];
  if (!slug)
    return (
      <section className="wrap section">
        <h1>{t.projects}</h1>
        {publishedStories.map((s) => (
          <a key={s.id} href={storyPath(s, lang)}>
            {s.copy[lang].title}
          </a>
        ))}
      </section>
    );
  const story = publishedStories.find((s) => s.slug === slug);
  if (!story) notFound();
  const c = story.copy[lang];
  return (
    <article className="wrap section">
      <a href={paths[lang].projects}>{t.projects}</a>
      <h1>{c.title}</h1>
      <img className="articleImage" src={story.image} alt={c.alt} />
      <p>{c.description}</p>
      <p>
        {story.model} · <bdi>{story.dimensions}</bdi>
        {story.city && " · " + story.city}
      </p>
    </article>
  );
}
