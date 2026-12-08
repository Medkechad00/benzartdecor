import { paths, tablePath, type Language } from "@/lib/languages";
import nav from "@/lib/nav-copy.json";
import Image from "next/image";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { UiIcon } from "./BrandIcons";
import { ReviewCard } from "./component-review/Preview";
import {
  ReviewBanner,
  ReviewBannerLink,
} from "./component-review/ReviewSections";
import reviewCopy from "@/lib/component-review-copy.json";
import { referenceOfferText } from "@/lib/starting-offer";

export function SectionTitle({
  children,
  id,
}: {
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <h2 className="sectionTitle" id={id}>
      <span className="sectionHighlight">{children}</span>
    </h2>
  );
}
import { words, photoAlt } from "@/lib/words";
import { categories, modelPath, type Model, type Photo } from "@/lib/domain";
export function Action({
  href,
  children,
  light = false,
}: {
  href: string;
  children: React.ReactNode;
  light?: boolean;
}) {
  return (
    <a className={"btn " + (light ? "light" : "yellow")} href={href}>
      {children}
      <ArrowUpRight size={17} />
    </a>
  );
}
export function Brand({ lang = "fr" }: { lang?: Language } = {}) {
  return (
    <a
      className="brand"
      href={paths[lang].home}
      aria-label={"Benzart Decor, " + nav[lang].home}
      dir="ltr"
    >
      <img src="/marque.png" alt="" width="38" height="34" />
      <span>
        BENZART <strong>DECOR</strong>
      </span>
    </a>
  );
}
export function Picture({
  photo,
  priority = false,
  sizes = "(max-width: 760px) 100vw, 50vw",
  preview = false,
}: {
  photo: Photo;
  priority?: boolean;
  sizes?: string;
  preview?: boolean;
}) {
  return (
    <Image
      src={
        preview
          ? "/api/admin/media/?path=" + photo.path
          : "/media/" + photo.path
      }
      alt={photo.alt}
      fill
      sizes={sizes}
      preload={priority}
      unoptimized={preview}
      quality={85}
    />
  );
}
export function Crumbs({
  items,
  lang = "fr",
}: {
  items: [string, string?][];
  lang?: Language;
}) {
  return (
    <nav className="crumb" aria-label={words[lang].breadcrumbs}>
      <a href={paths[lang].home}>{nav[lang].home}</a>
      {items.map(([t, h]) => (
        <span key={t}>
          <UiIcon kind="end" lang={lang} />
          {h ? (
            <a href={h}>{t}</a>
          ) : (
            <span aria-current="page">
              <bdi>{t}</bdi>
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
export function ModelCard({
  m,
  lang = "fr",
  priority = false,
}: {
  m: Model;
  lang?: Language;
  priority?: boolean;
}) {
  const view = words[lang].view;
  return (
    <a
      className="card"
      href={tablePath(m, lang)}
      aria-label={lang === "fr" ? "Voir " + m.name : view + " · " + m.name}
    >
      <div className="cardPhoto">
        <Picture
          photo={{ ...m.config.images[0], alt: photoAlt(m, 0, lang) }}
          priority={priority}
        />
      </div>
      <div className="cardTitle">
        <h3>
          <bdi>{m.name}</bdi>
        </h3>
      </div>
      <p>
        {lang === "fr" ? m.config.finish : m.config.translations?.[lang]?.title}
      </p>
      <span className="textlink">
        {view} <UiIcon kind="out" lang={lang} />
      </span>
    </a>
  );
}

export function DiningModels({
  models,
  lang,
  componentReview = false,
}: {
  models: Model[];
  lang: Language;
  componentReview?: boolean;
}) {
  const count = models.length;
  const label = {
    fr: count === 1 ? "1 modèle" : count + " modèles",
    en: count === 1 ? "1 model" : count + " models",
    ar:
      "الطاولات المعروضة (" +
      new Intl.NumberFormat("ar-MA", { numberingSystem: "arab" }).format(
        count,
      ) +
      ")",
  }[lang];
  return (
    <section aria-labelledby="dining-models-title">
      <div className="sectionHead">
        <SectionTitle id="dining-models-title">
          {words[lang].models}
        </SectionTitle>
        <span>{label}</span>
      </div>
      <div
        className={componentReview ? "modelGrid reviewCardGrid" : "modelGrid"}
      >
        {models.map((m, i) =>
          componentReview ? (
            <ModelReviewCard key={m.id} m={m} lang={lang} priority={i === 0} sizes="(max-width:760px) 90vw, 46vw" />
          ) : (
            <ModelCard m={m} lang={lang} priority={i === 0} key={m.id} />
          ),
        )}
      </div>
    </section>
  );
}
export function ModelReviewCard({
  m,
  lang,
  photo = m.config.images[0],
  priority,
  sizes = "(max-width:600px) 90vw, (max-width:900px) 44vw, (max-width:1440px) 30vw, 420px",
  focus,
  showPrice = true,
}: {
  m: Model;
  lang: Language;
  photo?: Photo;
  priority?: boolean;
  sizes?: string;
  focus?: string;
  showPrice?: boolean;
}) {
  const t = reviewCopy[lang];
  return (
    <ReviewCard
      href={tablePath(m, lang)}
      title={m.name}
      action={t.modelAction}
      lang={lang}
      detail={showPrice ? referenceOfferText(lang, m.config.startingOffer) : null}
      photo={
        photo && {
          ...photo,
          alt: photoAlt(
            m,
            Math.max(
              0,
              m.config.images.findIndex((p) => p.path === photo.path),
            ),
            lang,
          ),
        }
      }
      priority={priority}
      sizes={sizes}
      focus={focus}
    />
  );
}
export function CollectionLinks() {
  return (
    <div className="inlineLinks">
      {Object.entries(categories).map(([k, v]) => (
        <a className="textlink" key={k} href={"/" + k + "/"}>
          {v}
          <ArrowRight size={15} />
        </a>
      ))}
    </div>
  );
}
export function ProjectBand({
  linkToCollections = false,
  componentReview = false,
  photo,
}: {
  linkToCollections?: boolean;
  componentReview?: boolean;
  photo?: Photo;
}) {
  const heading = <h2>Une idée de table en tête ?</h2>;
  const intro =
    "Une photo, un croquis ou quelques mots suffisent pour en parler avec l’atelier.";
  const fallback = linkToCollections && (
    <a className="textlink" href="#collections">
      Revoir les modèles <ArrowUpRight size={16} />
    </a>
  );
  if (componentReview)
    return (
      <ReviewBanner
        title={heading}
        intro={intro}
        photo={photo}
        actions={
          <>
            <ReviewBannerLink lang="fr" href="/projet-sur-mesure/">
              Présenter mon projet
            </ReviewBannerLink>
            {linkToCollections && (
              <ReviewBannerLink
                lang="fr"
                href="#collections"
                variant="secondary"
              >
                Revoir les modèles
              </ReviewBannerLink>
            )}
          </>
        }
      />
    );
  return (
    <section className="projectBand">
      <div>
        {heading}
        <p>{intro}</p>
      </div>
      <div className="projectActions">
        <Action href="/projet-sur-mesure/">Présenter mon projet</Action>
        {fallback}
      </div>
    </section>
  );
}
