import type { ReactNode } from "react";
import type { Language } from "@/lib/languages";
import { paths, tablePath, translationReady } from "@/lib/languages";
import { catalog } from "@/lib/db";
import { publishedStories } from "@/lib/story-data";
import { Picture, SectionTitle } from "./Site";
import { ClientStories } from "./ClientStories";
import { UiIcon, WorkshopIcon } from "./BrandIcons";
import { photoAlt, words } from "@/lib/words";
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
    p = paths[lang];
  const models = allModels.filter((m) => translationReady(m, lang));
  const dining = models.filter((m) => m.category === "tables-a-manger");
  const coffee = models.filter((m) => m.category === "tables-basses");
  const clear = dining.find((m) => m.slug === "rive-transparente");
  const natural = dining.find((m) => m.slug === "bords-naturels");
  const round = coffee.find((m) => m.slug === "ronde-fumee");
  const hero = clear ?? dining[0] ?? coffee[0];
  const view = (m: Model, path?: string) => {
    const i = Math.max(
      0,
      m.config.images.findIndex((im) => im.path === path),
    );
    return { ...m.config.images[i], alt: photoAlt(m, i, lang) };
  };
  const selected = [
    { m: natural, body: t.natural, focus: "45% 63%" },
    { m: clear, body: t.clear, path: "rive-detail.webp", focus: "57% 56%" },
    { m: round, body: t.smoky, focus: "54% 45%" },
  ].flatMap(({ m, ...item }) => (m ? [{ m, ...item }] : []));
  const title = (value: string, intro?: string) => (
    <>
      <SectionTitle>{value}</SectionTitle>
      {intro && <p className="sectionLead">{intro}</p>}
    </>
  );
  const linkLabel = (label: string) => (
    <span className="textlink homeTextLink">
      {label} <UiIcon kind="out" lang={lang} />
    </span>
  );
  const tile = (
    href: string,
    label: ReactNode,
    body: string,
    action: string,
    photo?: ReturnType<typeof view>,
    focus?: string,
    sizes = "(max-width:760px) 90vw, 46vw",
  ) => (
    <a href={href} className="card collectionTile homeTile" key={href}>
      {photo && (
        <div
          className="cardPhoto homeTilePhoto"
          style={{ "--photo-focus": focus } as React.CSSProperties}
        >
          <Picture photo={photo} sizes={sizes} />
        </div>
      )}
      <div className="homeTileCopy">
        <h3>{label}</h3>
        <p>{body}</p>
        {linkLabel(action)}
      </div>
    </a>
  );
  const workshopAlt = {
    fr: "Deux pièces de noyer brut dans un cadre à l’atelier",
    en: "Two rough walnut boards in a frame at the workshop",
    ar: "لوحان من خشب الجوز الخام داخل إطار في الورشة",
  }[lang];
  const collections = [
    {
      m: clear ?? dining[0],
      path: "rive-face.webp",
      href: p.collection,
      body: t.dining,
      action: t.primary,
      icon: "dining",
      focus: "50% 62%",
    },
    {
      m: round ?? coffee[0],
      path: undefined,
      href: p.coffee,
      body: t.coffee,
      action: t.secondary,
      icon: "coffee",
      focus: "50% 56%",
    },
  ] as const;
  return (
    <div className="homePage">
      <section className="hero wrap" id="accueil">
        <div className="heroCopy">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1>{t.title}</h1>
          <p className="homeLede">{t.intro}</p>
        </div>
        {hero && (
          <a
            className="heroPhoto"
            href={tablePath(hero, lang)}
            aria-label={t.view + " " + hero.name}
          >
            <Picture
              photo={view(hero)}
              priority
              sizes="(max-width:760px) 90vw, 54vw"
            />
          </a>
        )}
        <div className="heroActions">
          <a className="btn dark" href={p.collection}>
            {t.primary}
          </a>
          <a className="btn light" href={p.coffee}>
            {t.secondary}
          </a>
        </div>
      </section>
      <section className="wrap section homeCollections" id="collections">
        {title(t.collections, t.sectionIntros.collections)}
        <div className="duoGrid">
          {collections.map(({ m, path, href, body, action, icon, focus }) => {
            const [name, desc] = splitCopy(body);
            return tile(
              href,
              <>
                <WorkshopIcon kind={icon} size={24} />
                <bdi>{name}</bdi>
              </>,
              desc,
              action,
              m && view(m, path),
              focus,
            );
          })}
        </div>
      </section>
      {selected.length > 0 && (
        <section className="wrap section selectionSection" id="materiaux">
          {title(
            selected.length === 3
              ? t.selected
              : {
                  fr: "Une sélection de l’atelier",
                  en: "From our workshop",
                  ar: "من تصاميم ورشتنا",
                }[lang],
            selected.length === 3 ? t.sectionIntros.selected : undefined,
          )}
          <div className="selectedModels">
            {selected.map(({ m, body, path, focus }) =>
              tile(
                tablePath(m, lang),
                <bdi>{m.name}</bdi>,
                body,
                t.view,
                view(m, path),
                focus,
                "(max-width:760px) 90vw, 33vw",
              ),
            )}
          </div>
        </section>
      )}
      <section className="workshop" id="atelier">
        <div className="wrap workshopSpread">
          <div className="workshopWords">
            <p className="eyebrow">{t.workLabel}</p>
            <SectionTitle>
              {lang === "ar" ? (
                <>
                  من داخل ورشتنا{" "}
                  <span className="atelierTitleEnd">في مراكش</span>
                </>
              ) : (
                t.workTitle
              )}
            </SectionTitle>
            <p>{t.workIntro}</p>
            <a className="textlink homeTextLink" href={p.workshop}>
              {t.workLink.slice(0, -1).trimEnd()}{" "}
              <UiIcon kind="out" lang={lang} />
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
            {clear?.config.images.some(
              (i) => i.path === "rive-detail.webp",
            ) && (
              <div>
                <Picture
                  photo={view(clear, "rive-detail.webp")}
                  sizes="(max-width:760px) 34vw, 19vw"
                />
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="wrap section orderSection" id="etapes">
        {title(t.steps, t.sectionIntros.steps)}
        <ol>
          {(
            [
              ["measure", t.choose],
              ["quote", t.quote],
              ["plane", t.making],
              ["crate", t.receive],
            ] as const
          ).map(([icon, s]) => {
            const [head, body] = splitCopy(s);
            return (
              <li key={icon}>
                <div className="stepMarker">
                  <WorkshopIcon kind={icon} />
                </div>
                <h3>{head}</h3>
                <p>{body}</p>
              </li>
            );
          })}
        </ol>
      </section>
      <ClientStories lang={lang} stories={stories} models={allModels} />
      <section className="wrap section guideShelf" id="guides">
        {title(t.guides, t.sectionIntros.guides)}
        <div className="homeGuideGrid">
          {(
            [
              [t.budget, p.budget, "rive-detail.webp"],
              [t.dimensions, p.guide, "rive-face.webp"],
            ] as const
          ).map(([s, href, path]) => {
            const [head, body] = splitCopy(s);
            const photo = clear?.config.images.some((i) => i.path === path)
              ? view(clear, path)
              : undefined;
            return tile(
              href,
              head,
              body,
              { fr: "Lire le guide", en: "Read the guide", ar: "اقرأ الدليل" }[
                lang
              ],
              photo,
            );
          })}
        </div>
        <a className="textlink homeTextLink" href={p.guides}>
          {t.allGuides} <UiIcon kind="out" lang={lang} />
        </a>
      </section>
      <section className="wrap section faq" id="faq">
        {title(t.faq, t.sectionIntros.faq)}
        {[t.grain, t.abroad, t.assembly].map((s) => {
          const [question, body] = splitCopy(s);
          return (
            <details key={question} open={s === t.abroad}>
              <summary>
                {question}
                <UiIcon kind="disclose" />
              </summary>
              <p>
                {body}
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
      <section className="wrap section projectBand" id="projet">
        <div>
          {title(t.project)}
          <p>{t.projectIntro}</p>
        </div>
        <div className="projectActions">
          <a className="btn dark" href={p.project}>
            {t.projectLink}
          </a>
          <a className="textlink homeTextLink" href="#collections">
            {t.back}
          </a>
        </div>
      </section>
    </div>
  );
}
