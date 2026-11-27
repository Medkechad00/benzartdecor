import { notFound } from "next/navigation";
import { catalog, settings, live } from "@/lib/db";
import { estimate, isDuoPartner } from "@/lib/domain";
import { meta } from "@/lib/meta";
import {
  isPilot,
  paths,
  type Equivalent,
  type Language,
} from "@/lib/languages";
import { words, photoAlt } from "@/lib/words";
import { Delivery, ProductNotes, SectionNav } from "./Delivery";
import { Picture } from "./Site";
import { ReturnGuide } from "./PublicClient";
import { Product } from "./Product";

type PilotLang = Exclude<Language, "fr">;
export type PilotProps = { params: Promise<{ segments: string[] }> };
function resolvePage(lang: PilotLang, segments: string[]): Equivalent {
  const path = "/" + lang + "/" + segments.join("/") + "/";
  const page = (Object.keys(paths[lang]) as Equivalent[]).find(
    (k) => paths[lang][k] === path,
  );
  if (!page) notFound();
  return page;
}
export async function pilotParams(lang: PilotLang) {
  const hasModel = (await catalog()).some(isPilot);
  return Object.entries(paths[lang])
    .filter(() => hasModel)
    .map(([, path]) => ({ segments: path.split("/").slice(2, -1) }));
}
async function read(lang: PilotLang, props: PilotProps) {
  const page = resolvePage(lang, (await props.params).segments);
  const models = await catalog(),
    m = models.find(isPilot);
  if (!m) notFound();
  return { page, m, models };
}
export async function pilotMeta(lang: PilotLang, props: PilotProps) {
  const { page, m } = await read(lang, props),
    t = words[lang];
  const titles = {
    collection: t.collectionTitle,
    model: m?.name + " · " + t.modelTitle,
    guide: t.guideTitle,
    delivery: t.deliveryTitle,
  };
  const descriptions = {
    collection: t.collectionIntro,
    model: t.modelIntro,
    guide: t.chair,
    delivery: t.intl,
  };
  return meta(titles[page], descriptions[page], paths[lang][page], page, lang);
}
export async function PilotPage({
  lang,
  props,
}: {
  lang: PilotLang;
  props: PilotProps;
}) {
  const { page, m, models } = await read(lang, props),
    t = words[lang];
  if (page === "delivery") return <Delivery lang={lang} />;
  if (page === "guide")
    return (
      <div className="wrap">
        <SectionNav lang={lang} page={page} title={t.guide} />
        <div className="pageIntro">
          <h1>{t.guideTitle}</h1>
        </div>
        <div className="editorial">
          <article>
            <p>{t.chair}</p>
            <p>{t.guideText}</p>
            <ReturnGuide lang={lang} category="tables-a-manger" />
          </article>
        </div>
      </div>
    );
  if (!m) notFound();
  if (page === "collection")
    return (
      <div className="wrap">
        <SectionNav lang={lang} page={page} title={t.collection} />
        <div className="pageIntro">
          <h1>{t.collectionTitle}</h1>
          <p>{t.collectionIntro}</p>
        </div>
        <div className="modelGrid">
          <a className="card" href={paths[lang].model}>
            <div className="cardPhoto">
              <Picture
                photo={{ ...m.config.images[0], alt: photoAlt(m, 0, lang) }}
                priority
              />
            </div>
            <div className="cardTitle">
              <h2>{m.name}</h2>
            </div>
            <p>{t.modelTitle}</p>
            <span className="textlink">{t.view} ↗</span>
          </a>
        </div>
        <section className="noteBlock">
          <p>{t.chair}</p>
          <a href={paths[lang].guide}>{t.guide} ↗</a>
        </section>
      </div>
    );
  const s = await settings();
  return (
    <div className="wrap">
      <SectionNav lang={lang} page="model" title={m.name} />
      <Product
        lang={lang}
        m={m}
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
        duo={models.find((x) => isDuoPartner(m, x)) || null}
        phone={s.whatsapp}
      />
      <ProductNotes lang={lang} phone={s.whatsapp} />
    </div>
  );
}
