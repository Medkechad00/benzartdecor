import type { Language } from "@/lib/languages";
import { paths, tablePath, translationReady } from "@/lib/languages";
import { catalog, review } from "@/lib/db";
import { publishedStories } from "@/lib/story-data";
import { Picture, Action } from "./Site";
import { ClientStories } from "./ClientStories";
import { photoAlt, words } from "@/lib/words";
import { ArrowUpRight } from "lucide-react";
import text from "@/lib/home-copy.json";
import type { Model } from "@/lib/domain";

export function splitCopy(s: string) {
  const match = /^\*\*(.+?)\*\*\s*·?\s*(.*)$/.exec(s);
  return match ? [match[1], match[2]] : [s, ""];
}
export async function HomePage({ lang }: { lang: Language }) {
  const [allModels, stories] = await Promise.all([
    catalog(),
    publishedStories(),
  ]);
  const t = text[lang],
    p = paths[lang],
    models = allModels.filter((m) => translationReady(m, lang));
  const dining = models.filter((m) => m.category === "tables-a-manger"),
    coffee = models.filter((m) => m.category === "tables-basses");
  const clear = dining.find((m) => m.slug === "rive-transparente"),
    natural = dining.find((m) => m.slug === "bords-naturels"),
    round = coffee.find((m) => m.slug === "ronde-fumee");
  const hero = clear ?? dining[0] ?? coffee[0];
  const previewModel = review
    ? (models.find(
        (m) => m.slug === "rive-transparente" && m.config.images.length >= 3,
      ) ?? models.find((m) => m.config.images.length))
    : undefined;
  function photo(m: Model, path?: string) {
    const i = Math.max(
      0,
      m.config.images.findIndex((im) => im.path === path),
    );
    return { ...m.config.images[i], alt: photoAlt(m, i, lang) };
  }
  const selected = [
    { m: natural, body: t.natural },
    { m: clear, body: t.clear, path: "rive-detail.webp" },
    { m: round, body: t.smoky },
  ].filter((v) => v.m);
  const workshopAlt = {
    fr: "Deux pièces de noyer brut dans un cadre à l’atelier",
    en: "Two rough walnut boards in a frame at the workshop",
    ar: "لوحان من خشب الجوز الخام داخل إطار في الورشة",
  }[lang];
  return (
    <>
      <section className="hero wrap" data-enter>
        <div className="heroCopy">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1>{t.title}</h1>
        </div>
        {hero && (
          <a
            className="heroPhoto"
            href={tablePath(hero, lang)}
            aria-label={
              (lang === "fr" ? "Voir le modèle" : t.view) + " " + hero.name
            }
          >
            <Picture
              photo={photo(hero)}
              priority
              sizes="(max-width:760px) 100vw, 60vw"
            />
            <span className="heroTag">
              <bdi>{hero.name}</bdi>
              <ArrowUpRight size={18} />
            </span>
          </a>
        )}
        <div className="heroActions">
          <Action href={p.collection}>{t.primary}</Action>
          <a className="textlink" href={p.coffee}>
            {t.secondary} <ArrowUpRight size={16} />
          </a>
        </div>
        <p className="heroIntro">{t.intro}</p>
      </section>
      <section className="wrap section homeCollections" id="collections">
        <h2>{t.collections}</h2>
        <div className="duoGrid">
          {[
            {
              m: clear ?? dining[0],
              path: "rive-face.webp",
              href: p.collection,
              body: t.dining,
            },
            { m: round ?? coffee[0], path: "", href: p.coffee, body: t.coffee },
          ].map(({ m, path, href, body }) => {
            const [name, desc] = splitCopy(body);
            return (
              <a key={href} className="collectionTile" href={href}>
                {m && (
                  <div className="cardPhoto">
                    <Picture photo={photo(m, path)} />
                  </div>
                )}
                <div className="cardTitle">
                  <h3>{name}</h3>
                  <ArrowUpRight />
                </div>
                <p>{desc}</p>
              </a>
            );
          })}
        </div>
      </section>
      {selected.length > 0 && (
        <section className="wrap selectionSection">
          <h2>
            {selected.length === 3
              ? t.selected
              : {
                  fr: "Une sélection de l’atelier",
                  en: "From our workshop",
                  ar: "من تصاميم ورشتنا",
                }[lang]}
          </h2>
          <div className="selectedModels">
            {selected.map(
              ({ m, body, path }) =>
                m && (
                  <a href={tablePath(m, lang)} key={m.id}>
                    <div className="detailCrop">
                      <Picture photo={photo(m, path)} />
                    </div>
                    <div>
                      <h3>
                        <bdi>{m.name}</bdi>
                      </h3>
                      <p>{body}</p>
                      <span className="textlink">
                        {t.view} {lang === "ar" ? "↖" : "↗"}
                      </span>
                    </div>
                  </a>
                ),
            )}
          </div>
        </section>
      )}
      <section className="workshop">
        <div className="wrap workshopSpread">
          <div className="workshopWords">
            <p className="eyebrow">{t.workLabel}</p>
            <h2>{t.workTitle}</h2>
            <p>{t.workIntro}</p>
            <a className="textlink" href={p.workshop}>
              {t.workLink}
            </a>
          </div>
          <div className="atelierMosaic">
            <img
              src="/photos/atelier.webp"
              loading="lazy"
              width="960"
              height="1280"
              alt={workshopAlt}
            />
            {clear && (
              <div>
                <Picture photo={photo(clear, "rive-detail.webp")} />
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="wrap section orderSection">
        <h2>{t.steps}</h2>
        <ol>
          {[t.choose, t.quote, t.making, t.receive].map((s) => {
            const [h, b] = splitCopy(s);
            return (
              <li key={h}>
                <h3>{h}</h3>
                <p>{b}</p>
              </li>
            );
          })}
        </ol>
      </section>
      <ClientStories
        lang={lang}
        stories={stories}
        models={allModels}
        previewModel={previewModel}
      />
      <section className="wrap section guideShelf">
        <h2>{t.guides}</h2>
        {[
          [t.budget, p.budget],
          [t.dimensions, p.guide],
        ].map(([s, href]) => {
          const [h, b] = splitCopy(s);
          return (
            <a key={href} href={href}>
              <h3>{h}</h3>
              <p>{b}</p>
              <ArrowUpRight />
            </a>
          );
        })}
        <a className="textlink" href={p.guides}>
          {t.allGuides} {lang === "ar" ? "↖" : "↗"}
        </a>
      </section>
      <section className="wrap section faq">
        <h2>{t.faq}</h2>
        {[t.grain, t.abroad, t.assembly].map((s) => {
          const [q, b] = splitCopy(s);
          return (
            <details key={q} open={s === t.abroad}>
              <summary>{q}</summary>
              <p>
                {b}
                {s === t.abroad && (
                  <>
                    {" "}
                    <a href={p.delivery}>{words[lang].delivery}</a>
                  </>
                )}
              </p>
            </details>
          );
        })}
      </section>
      <div className="wrap">
        <section className="projectBand">
          <div>
            <h2>{t.project}</h2>
            <p>{t.projectIntro}</p>
          </div>
          <div className="projectActions">
            <Action href={p.project}>{t.projectLink}</Action>
            <a className="textlink" href="#collections">
              {t.back} {lang === "ar" ? "↖" : "↗"}
            </a>
          </div>
        </section>
      </div>
    </>
  );
}
