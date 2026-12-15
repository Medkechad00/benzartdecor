import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import { editorialPhotos } from "@/lib/editorial-photos";
import { catalog } from "@/lib/db";
import { dimKey, type Model } from "@/lib/domain";
import { paths, tablePath, translationReady, type Language } from "@/lib/languages";
import { editorialPagesCopy, type EditorialSection } from "@/lib/editorial-pages-copy";
import { photoAssets, type GuideAsset, type GuideContent, type GuideKind, type GuidePhoto } from "@/lib/guide-content";
import { publicGuideTo } from "@/lib/guide-data";
import { offerCopy, startingOfferLabels } from "@/lib/starting-offer";
import { measurements, namedRoundMeasurements, photoAlt } from "@/lib/words";
import nav from "@/lib/nav-copy.json";
import { Crumbs, SectionTitle } from "./Site";
import { EditorialLink } from "./EditorialLink";
import { ReturnGuide } from "./PublicClient";
import { GuideToc } from "./GuideToc";

export { editorialPhotos } from "@/lib/editorial-photos";

export function EditorialPhoto({ src, alt, priority = false, fetchPriority, focus = "50% 55%", className = "", sizes = "(max-width:760px) 90vw, 46vw", unoptimized = false }: {
  src: StaticImageData | string; alt: string; priority?: boolean; fetchPriority?: "high"; focus?: string; className?: string; sizes?: string; unoptimized?: boolean;
}) {
  return <div className={`editorialPhoto ${className}`}>
    <Image src={src} alt={alt} fill sizes={sizes} preload={priority && !fetchPriority}
      loading={fetchPriority ? "eager" : undefined} fetchPriority={fetchPriority}
      style={{ objectPosition: focus }} quality={85} unoptimized={unoptimized} />
  </div>;
}

export function GuidePhotoFrame({ photo, preview = false, priority = false, sizes }: { photo: GuidePhoto; preview?: boolean; priority?: boolean; sizes?: string }) {
  const isAsset = photoAssets.some((key) => key === photo.path);
  const src = isAsset ? editorialPhotos[photo.path as GuideAsset]
    : preview ? "/api/admin/media/?path=" + photo.path : "/media/" + photo.path + "?guide=1";
  return <EditorialPhoto src={src} alt={photo.alt} focus={photo.focus} priority={priority} unoptimized={!isAsset} sizes={sizes} />;
}

export function EditorialSectionBody({ section, renderText = (text) => text }: {
  section: EditorialSection; renderText?: (text: string) => ReactNode;
}) {
  return <>
    {section.paragraphs.map((paragraph) => <p key={paragraph}>{renderText(paragraph)}</p>)}
    {section.items && <dl className="editorialFacts">{section.items.map((item) => <div key={item.title}><dt>{renderText(item.title)}</dt><dd>{renderText(item.text)}</dd></div>)}</dl>}
  </>;
}

export function EditorialChapter({ section, children, className = "", renderText = (text) => text }: {
  section: EditorialSection; children?: ReactNode; className?: string; renderText?: (text: string) => ReactNode;
}) {
  return <section className={`editorialChapter ${className}`} id={section.id}>
    <SectionTitle>{renderText(section.title)}</SectionTitle>
    <div className="editorialChapterCopy"><EditorialSectionBody section={section} renderText={renderText} />{children}</div>
  </section>;
}

const contentsLabel: Record<Language, string> = { fr: "Dans ce guide", en: "In this guide", ar: "في هذا الدليل" };

/** Temps de lecture calculé à l’affichage (≈ 200 mots/min), sans champ en base. */
function readingTime(page: GuideContent, lang: Language) {
  const text = [page.intro, page.comparison?.intro, page.comparison?.note,
    ...(page.comparison?.columns.flatMap((column) => [column.title, column.body]) ?? []),
    ...page.sections.flatMap((section) => [section.title, ...section.paragraphs,
      ...(section.items?.flatMap((item) => [item.title, item.text]) ?? [])]),
    page.next.text].filter(Boolean).join(" ");
  const minutes = Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));
  if (lang === "fr") return `Lecture ${minutes}\u00a0min`;
  if (lang === "en") return `${minutes} min read`;
  const unit = minutes === 1 ? "دقيقة واحدة" : minutes === 2 ? "دقيقتان" : minutes <= 10 ? `${minutes} دقائق` : `${minutes} دقيقة`;
  return `مدة القراءة: ${unit}`;
}

const photoAlts = {
  fr: { natural: "Le plateau Bords naturels : veinage sombre et contours clairs du noyer", clear: "Rive transparente : plateau en noyer et résine claire autour du bois", edge: "Le noyer et la résine transparente se rejoignent sur le chant du plateau", dining: "Les chaises et le piètement autour de la table Rive transparente", coffee: "La table basse Ronde fumée devant le canapé" },
  en: { natural: "Bords naturels tabletop with dark walnut grain and pale natural edges", clear: "Rive transparente walnut tabletop with clear resin around the wood", edge: "Walnut and clear resin meeting at the edge of the tabletop", dining: "Chairs and table legs around the Rive transparente dining table", coffee: "Ronde fumée coffee table in front of a sofa" },
  ar: { natural: "سطح Bords naturels بعروق الجوز الداكنة وحوافه الطبيعية الفاتحة", clear: "سطح Rive transparente من الجوز مع راتنج شفاف حول الخشب", edge: "التقاء خشب الجوز والراتنج الشفاف عند حافة سطح الطاولة", dining: "الكراسي وأرجل طاولة الطعام Rive transparente", coffee: "طاولة القهوة Ronde fumée أمام الأريكة" },
};

function ModelFacts({ lang, model, href, includeDimensions = true }: {
  lang: Language; model: Model; href?: string; includeDimensions?: boolean;
}) {
  const reference = model.config.reference;
  const offer = model.config.startingOffer;
  const label = offerCopy[lang];
  const starting = offer && startingOfferLabels(lang, offer.amountCents, offer.deliveryScope);
  const round = reference.diametre != null && reference.hauteur != null;
  const dimensions = round
    ? lang === "ar" ? namedRoundMeasurements(reference, lang)
      : `Ø ${reference.diametre} cm × H ${reference.hauteur} cm`
    : measurements(reference, lang);
  return <div className="editorialModelAction">
    {includeDimensions && <p className="editorialModelSpecs">
      <bdi dir={lang === "ar" && round ? "rtl" : "ltr"}>{dimensions}</bdi>
      {offer && <span>{label.base} · {label[offer.baseMaterial]}</span>}
    </p>}
    {starting && <p className="editorialOffer">{starting.amount}{lang === "ar" ? "،" : ","} {starting.delivery}.</p>}
    {href && <EditorialLink lang={lang} href={href}>{editorialPagesCopy[lang].ui.viewModel} <bdi>{model.name}</bdi></EditorialLink>}
  </div>;
}

export async function EditorialGuide({ lang, id, page, preview = false }: {
  lang: Language; id: GuideKind | null; page: GuideContent; preview?: boolean;
}) {
  const copy = editorialPagesCopy[lang], p = paths[lang];
  const photoAsset = page.photo?.path;
  const legacySlug = photoAsset === "coffee" ? "ronde-fumee"
    : photoAsset === "dining" || photoAsset === "clear" || photoAsset === "edge" ? "rive-transparente" : undefined;
  const secondary = id === "abroad" ? p.delivery : id === "budget" ? p.material : id === "material" ? p.budget : undefined;
  const [catalogue, cta, secondaryCta] = await Promise.all([
    page.comparison || page.exampleModelId || legacySlug ? catalog() : [],
    page.ctaHref ? publicGuideTo(lang, page.ctaHref) : undefined,
    secondary ? publicGuideTo(lang, secondary) : undefined,
  ]);
  const all = catalogue.filter((model) => translationReady(model, lang));
  const [natural, clear] = ["bords-naturels", "rive-transparente"]
    .map((slug) => all.find((model) => model.category === "tables-a-manger" && model.slug === slug));
  const comparisonModels = [natural, clear];
  const example = page.exampleModelId ? all.find(({ id }) => id === page.exampleModelId) : undefined;
  const comparisonExample = page.comparison && example && comparisonModels.some((model) => model?.id === example.id);
  const legacyModel = all.find((model) => model.slug === legacySlug &&
    model.category === (photoAsset === "coffee" ? "tables-basses" : "tables-a-manger"));
  const pictured = example ?? (!page.exampleModelId && !page.comparison ? legacyModel : undefined);
  const openingModel = comparisonExample ? undefined : pictured;
  const openingCover = !page.photo && openingModel?.config.images[0];
  const photoSection = page.photo && page.sections.find(({ id }) => id === page.photoSectionId);
  const openingPhoto = !photoSection && page.photo;
  const hasOpeningMedia = !!(openingPhoto || openingCover);
  const textOnly = !hasOpeningMedia && !page.comparison && !photoSection;
  const lastChapter = page.sections.at(-1);
  const closingAdvice = id === "material" && lastChapter?.id === "choice" && lastChapter !== photoSection
    ? lastChapter
    : undefined;
  const chapters = closingAdvice ? page.sections.slice(0, -1) : page.sections;
  const samePrice = natural && clear && natural.config.prices.find((price) =>
    !price.demo && price.finish === natural.config.finish && clear.config.prices.some((other) =>
      !other.demo && other.finish === clear.config.finish && dimKey(price.dims) === dimKey(other.dims)));
  const dims = natural && clear ? samePrice?.dims ?? (clear.config.startingOffer ? clear.config.reference : natural.config.reference) : undefined;
  const compareQuery = id === "budget" && dims ? "?" + new URLSearchParams({
    format: "compare",
    ...Object.fromEntries(Object.entries(dims).map(([key, value]) => [key, String(value)])),
  }).toString() : "";
  const comparisonOrder = comparisonExample && example.id === clear?.id ? [1, 0] : [0, 1];
  const dimensionCategory = id === "coffeeGuide" ? "tables-basses" : id === "guide" ? "tables-a-manger" : undefined;
  const names = [...new Set([...comparisonModels, pictured].flatMap((model) => model ? [model.name] : []).concat(["Rive transparente", "Ronde fumée"]))];
  const pattern = lang === "ar" && names.length
    ? new RegExp("(" + names.map((name) => name.replace(/[.*+?^{}$()|[\]\\]/g, "\\$&")).concat(["\\d+(?:\\s*×\\s*\\d+)*(?:%|٪)?"]).join("|") + ")", "g")
    : undefined;
  function prose(value: string) {
    if (lang === "fr") return value.replace(/ (?=[?!])/g, "\u202f");
    return pattern ? value.split(pattern).map((part, index) => index % 2
      ? <bdi dir="ltr" className="guideModelName" key={index}>{part}</bdi> : part) : value;
  }

  const contents = [
    ...(page.comparison ? [{ id: "comparison-title", title: page.comparison.title }] : []),
    ...chapters.map(({ id, title }) => ({ id, title })),
    ...(closingAdvice ? [{ id: closingAdvice.id, title: closingAdvice.title }] : []),
  ];
  const hasToc = contents.length >= 2;

  return <article className={`wrap editorialPage editorialGuide guideArticle editorialGuide-${id ?? "article"}`} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} data-text-only={textOnly || undefined}>
    <header className={`editorialOpening ${hasOpeningMedia ? "editorialOpeningMedia" : "editorialOpeningText"}`}>
      <div className="editorialOpeningCopy">
        <Crumbs lang={lang} items={[[nav[lang].guides, p.guides], [page.label || page.title]]} />
        <h1><span className="sectionHighlight">{prose(page.title)}</span></h1>
        <div className="guideHeroAside">
          <p className="guideMeta">{page.label && <span>{prose(page.label)}</span>}<span>{readingTime(page, lang)}</span></p>
          <p className="sectionLead">{prose(page.intro)}</p>
        </div>
      </div>
      {hasOpeningMedia && <figure className="guideOpeningFigure">
        {openingPhoto && <GuidePhotoFrame photo={openingPhoto} preview={preview} priority sizes={"(max-width:1099px) calc(100vw - 2.5rem), calc(100vw - 9rem)"} />}
        {openingCover && <EditorialPhoto src={"/media/" + openingCover.path}
          alt={photoAlt(openingModel, 0, lang)} priority sizes={"(max-width:1099px) calc(100vw - 2.5rem), calc(100vw - 9rem)"} focus={openingModel.config.shape === "ronde" ? "50% 72%" : "50% 61%"} />}
        {openingModel && <figcaption className="guideModelFigure">
          {cta === tablePath(openingModel, lang)
            ? <bdi>{openingModel.name}</bdi>
            : <EditorialLink lang={lang} href={tablePath(openingModel, lang)}>{copy.ui.viewModel} <bdi>{openingModel.name}</bdi></EditorialLink>}
          {example && <ModelFacts model={example} lang={lang} />}
        </figcaption>}
      </figure>}
    </header>

    <div className="guideBody" data-toc={hasToc || undefined}>
    {hasToc && <GuideToc label={contentsLabel[lang]} entries={contents.map((entry) => ({ id: entry.id, title: prose(entry.title) }))} />}
    <div className="guideMain">
    {page.comparison && <section className="editorialComparison" aria-labelledby="comparison-title">
      <div className="editorialComparisonHeader">
        <SectionTitle id="comparison-title">{prose(page.comparison.title)}</SectionTitle>
        <p className="editorialMeasure">{prose(page.comparison.intro)}</p>
        {id === "budget" && dims && <p className="comparisonDimensions">{copy.ui.comparisonDimensions} · <bdi dir="ltr">{measurements(dims, lang)}</bdi></p>}
      </div>
      <div className="editorialComparisonGrid">
        {comparisonOrder.map((index) => {
          const column = page.comparison!.columns[index];
          const asset = index === 0 ? "natural" : "clear";
          const model = comparisonModels[index];
          const cover = model?.config.images[0];
          const isExample = model && example?.id === model.id;
          const modelLink = model && tablePath(model, lang) + compareQuery;
          return <div className="editorialComparisonColumn" key={asset}>
            <figure>
              <EditorialPhoto src={cover ? "/media/" + cover.path : editorialPhotos[asset]}
                alt={cover ? photoAlt(model, 0, lang) : photoAlts[lang][asset]} focus="50% 59%" />
              <figcaption>{prose(column.caption)}</figcaption>
            </figure>
            <h3>{prose(column.title)}</h3>
            <p>{prose(column.body)}</p>
            {model && (isExample || model.config.startingOffer) && <div className="editorialComparisonFacts">
              <ModelFacts model={model} lang={lang} includeDimensions={isExample} />
            </div>}
            {model && modelLink && <div className="editorialModelAction editorialComparisonAction">
              <EditorialLink lang={lang} href={modelLink}>{copy.ui.viewModel} <bdi>{model.name}</bdi></EditorialLink>
            </div>}
          </div>;
        })}
      </div>
      {page.comparison.note && <p className="editorialNote">{prose(page.comparison.note)}</p>}
    </section>}

    <div className="editorialChapters">
      {chapters.map((section) => photoSection === section && page.photo
        ? <section className="editorialChapter editorialChapterMedia" id={section.id} key={section.id}>
          <div className="editorialChapterCopy">
            <SectionTitle>{prose(section.title)}</SectionTitle>
            <EditorialSectionBody section={section} renderText={prose} />
            {section.links && <div className="editorialActions guideSectionLinks">
              {section.links.map((link) => <EditorialLink key={link.href} href={link.href} lang={lang}>{prose(link.label)}</EditorialLink>)}
            </div>}
          </div>
          <figure className="guideOpeningFigure">
            <GuidePhotoFrame photo={page.photo} preview={preview} />
            {openingModel && example && <figcaption><ModelFacts model={example} lang={lang}
              href={tablePath(example, lang)} /></figcaption>}
          </figure>
        </section>
        : <EditorialChapter key={section.id} section={section} renderText={prose}>
            {section.links && <div className="editorialActions guideSectionLinks">
              {section.links.map((link) => <EditorialLink key={link.href} href={link.href} lang={lang}>{prose(link.label)}</EditorialLink>)}
            </div>}
          </EditorialChapter>)}
      {closingAdvice && <EditorialChapter section={closingAdvice} renderText={prose} className="editorialClosingAdvice" />}
    </div>
    </div>
    </div>

    <section className="editorialNext guideNext">
      {closingAdvice
        ? <h3 className="sectionTitle editorialDecisionTitle"><span className="sectionHighlight">{prose(page.next.title)}</span></h3>
        : <SectionTitle>{prose(page.next.title)}</SectionTitle>}
      <div>{page.next.text && <p>{prose(page.next.text)}</p>}<div className="editorialActions">
        {cta && (dimensionCategory && !preview
          ? <ReturnGuide lang={lang} category={dimensionCategory} fallback={{ href: cta, label: prose(page.next.action) }} />
          : <EditorialLink lang={lang} href={cta} direction="end" className="guideReturn">{prose(page.next.action)}</EditorialLink>)}
        {secondaryCta && <EditorialLink lang={lang} href={secondaryCta}>{id === "abroad" ? copy.ui.deliveryAction : id === "budget" ? copy.ui.materialAction : copy.ui.budgetAction}</EditorialLink>}
      </div></div>
    </section>
  </article>;
}
