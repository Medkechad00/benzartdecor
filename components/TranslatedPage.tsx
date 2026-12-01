import { notFound } from "next/navigation";
import { catalog, settings, live } from "@/lib/db";
import { estimate, isDuoPartner } from "@/lib/domain";
import {
  paths,
  pageId,
  pageIds,
  tablePath,
  translationReady,
  modelLinks,
  languages,
  collectionId,
  guideId,
  type Language,
} from "@/lib/languages";
import { publishedStories as readStories } from "@/lib/story-data";
import { storyTitle, storyPath } from "@/lib/client-stories";
import { meta } from "@/lib/meta";
import labels from "@/lib/nav-copy.json";
import articles from "@/lib/article-copy.json";
import home from "@/lib/home-copy.json";
import { words, photoAlt } from "@/lib/words";
import { Crumbs, DiningModels, Picture } from "./Site";
import { Product } from "./Product";
import { Delivery, ProductNotes } from "./Delivery";
import { HomePage } from "./HomePage";
import { LocalizedArticle } from "./LocalizedArticle";
import { PlateauGuide } from "./PlateauGuide";
import { GuideIndex } from "./GuideIndex";
import { StoryPage } from "./StoryPage";
type Lang = Exclude<Language, "fr">;
export type Props = { params: Promise<{ segments: string[] }> };
export async function staticParams(lang: Lang) {
  const [models, publishedStories] = await Promise.all([
    catalog(),
    readStories(),
  ]);
  return [
    ...pageIds
      .filter(
        (id) => id !== "home" && (id !== "projects" || publishedStories.length),
      )
      .map((id) => paths[lang][id]),
    ...models
      .filter((m) => translationReady(m, lang))
      .map((m) => tablePath(m, lang)),
    ...publishedStories.map((s) => storyPath(s, lang)),
  ].map((p) => ({ segments: p.split("/").slice(2, -1) }));
}
async function resolve(lang: Lang, props: Props) {
  const publishedStories = await readStories();
  const { segments } = await props.params,
    path = "/" + lang + "/" + segments.join("/") + "/",
    id = pageId(path, lang);
  if (id && (id !== "projects" || publishedStories.length))
    return { kind: "page", id, path } as const;
  const story = publishedStories.find((s) => storyPath(s, lang) === path);
  if (story) return { kind: "story", story, path } as const;
  const models = await catalog(),
    model = models.find(
      (m) => tablePath(m, lang) === path && translationReady(m, lang),
    );
  if (!model) return null;
  return { kind: "model", model, models, path } as const;
}
export async function translatedMeta(lang: Lang, props: Props) {
  const r = await resolve(lang, props),
    w = words[lang];
  if (!r) return { title: labels[lang].missing, robots: { index: false } };
  if (r.kind === "model") {
    const c = r.model.config.translations![lang]!;
    return meta(
      r.model.name + " · " + c.title,
      c.description,
      r.path,
      modelLinks(r.model),
      lang,
    );
  }
  if (r.kind === "story") {
    const s = r.story;
    return meta(
      storyTitle(s, lang),
      (s.translations[lang] || s.original).slice(0, 165),
      r.path,
      Object.fromEntries(languages.map((l) => [l, storyPath(s, l)])),
      lang,
    );
  }
  const id = r.id,
    a = articles[lang],
    t = labels[lang];
  const [title, desc] =
    id === "delivery"
      ? [w.deliveryTitle, w.intl]
      : id === "collection"
        ? [w.collectionTitle, w.collectionIntro]
        : id in a
          ? [
              a[id as keyof typeof a][0],
              a[id as keyof typeof a][2] ?? a.coffee[1],
            ]
          : id === "guides"
            ? [home[lang].guides, home[lang].dimensions.replace(/\*\*/g, "")]
            : [t[id], t.footer];
  return meta(title, desc, r.path, undefined, lang);
}
export async function TranslatedPage({
  lang,
  props,
}: {
  lang: Lang;
  props: Props;
}) {
  const r = await resolve(lang, props),
    p = paths[lang],
    t = labels[lang],
    w = words[lang];
  if (!r) notFound();
  if (r.kind === "model") {
    const m = r.model,
      category = collectionId(m.category),
      s = await settings(),
      duo = r.models.find((x) => isDuoPartner(m, x)) ?? null;
    return (
      <div className="wrap">
        <nav className="crumb">
          <a href={p.home}>{t.home}</a> /{" "}
          <a href={p[category]}>{t[category]}</a> / <bdi>{m.name}</bdi>
        </nav>
        <Product
          m={m}
          lang={lang}
          phone={s.whatsapp}
          duo={duo}
          initial={estimate(
            m,
            {
              id: m.id,
              dims: m.config.reference,
              finish: m.config.finish,
              duo: false,
            },
            live,
          )}
        />
        <ProductNotes
          lang={lang}
          dining={category === "collection"}
          phone={s.whatsapp}
        />
        {r.models
          .filter(
            (x) => m.config.related.includes(x.id) && translationReady(x, lang),
          )
          .map((x) => (
            <p key={x.id}>
              <a className="textlink" href={tablePath(x, lang)}>
                {w.view} · <bdi>{x.name}</bdi>
              </a>
            </p>
          ))}
        <a className="textlink" href={p[category]}>
          {t[category]}
        </a>
      </div>
    );
  }
  if (r.kind === "story") return <StoryPage lang={lang} slug={r.story.id} />;
  switch (r.id) {
    case "home":
      return <HomePage lang={lang} />;
    case "delivery":
      return <Delivery lang={lang} />;
    case "guides":
      return <GuideIndex lang={lang} />;
    case "budget":
    case "material":
      return <PlateauGuide lang={lang} budget={r.id === "budget"} />;
    case "projects":
      return <StoryPage lang={lang} />;
    case "collection":
    case "coffee": {
      const models = (await catalog()).filter(
        (m) => collectionId(m.category) === r.id && translationReady(m, lang),
      );
      const dining = r.id === "collection",
        guide = guideId(dining ? "tables-a-manger" : "tables-basses");
      return (
        <div className={dining ? "wrap diningCollection" : "wrap"}>
          {dining ? (
            <Crumbs lang={lang} items={[[t.collection]]} />
          ) : (
            <a className="crumb" href={p.home}>
              {t.home}
            </a>
          )}
          <div className="pageIntro">
            <h1>{dining ? w.collectionTitle : articles[lang].coffee[0]}</h1>
            <p>{dining ? w.collectionIntro : articles[lang].coffee[1]}</p>
          </div>
          {dining ? (
            <DiningModels lang={lang} models={models} />
          ) : (
            <div className="modelGrid">
              {models.map((m, i) => (
                <a className="card" href={tablePath(m, lang)} key={m.id}>
                  <div className="cardPhoto">
                    <Picture
                      priority={i === 0}
                      photo={{
                        ...m.config.images[0],
                        alt: photoAlt(m, 0, lang),
                      }}
                    />
                  </div>
                  <div className="cardTitle">
                    <h2>
                      <bdi>{m.name}</bdi>
                    </h2>
                  </div>
                  <p>{m.config.translations![lang]!.title}</p>
                  <span className="textlink">
                    {w.view} {lang === "ar" ? "↖" : "↗"}
                  </span>
                </a>
              ))}
            </div>
          )}
          <div className="noteBlock">
            <a className="textlink" href={p[guide]}>
              {t[guide]}
            </a>
          </div>
          <a className="btn yellow" href={p.project}>
            {t.project}
          </a>
        </div>
      );
    }
    default:
      return <LocalizedArticle lang={lang} id={r.id} />;
  }
}
