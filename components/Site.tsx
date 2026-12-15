import { PublicLink } from "./PublicLink";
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
import { recipeWhatsAppPilot } from "@/lib/recipe-whatsapp";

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
    <PublicLink className={"btn " + (light ? "light" : "yellow")} href={href}>
      {children}
      <ArrowUpRight size={17} />
    </PublicLink>
  );
}
export function Brand({ lang = "fr" }: { lang?: Language } = {}) {
  return (
    <PublicLink
      className="brand"
      href={paths[lang].home}
      aria-label={"Benzart Decor, " + nav[lang].home}
      dir="ltr"
    >
      <img src="/marque.png" alt="" width="38" height="34" />
      <span>
        BENZART <strong>DECOR</strong>
      </span>
    </PublicLink>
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
      data-public-critical-image={priority || undefined}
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
      <PublicLink href={paths[lang].home}>{nav[lang].home}</PublicLink>
      {items.map(([t, h]) => (
        <span key={t}>
          <UiIcon kind="end" lang={lang} />
          {h ? (
            <PublicLink href={h}>{t}</PublicLink>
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
    <PublicLink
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
    </PublicLink>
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
  return (
    <div
      className={componentReview ? "modelGrid reviewCardGrid" : "modelGrid"}
    >
      {models.map((m, i) =>
        componentReview ? (
          <ModelReviewCard key={m.id} m={m} lang={lang} priority={i === 0} deferUntilCritical={i > 0} sizes="(max-width:760px) 90vw, 46vw" />
        ) : (
          <ModelCard m={m} lang={lang} priority={i === 0} key={m.id} />
        ),
      )}
    </div>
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
  deferUntilCritical = false,
}: {
  m: Model;
  lang: Language;
  photo?: Photo;
  priority?: boolean;
  sizes?: string;
  focus?: string;
  showPrice?: boolean;
  deferUntilCritical?: boolean;
}) {
  const t = reviewCopy[lang];
  return (
    <ReviewCard
      href={tablePath(m, lang)}
      title={m.name}
      action={t.modelAction}
      lang={lang}
      // Recipe prices have no commercial approval record. Preserve the stored
      // offers for the full journey, but publish no numeric offer in this mode.
      detail={showPrice && !recipeWhatsAppPilot() ? referenceOfferText(lang, m.config.startingOffer) : null}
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
      deferUntilCritical={deferUntilCritical}
    />
  );
}
export function CollectionLinks() {
  return (
    <div className="inlineLinks">
      {Object.entries(categories).map(([k, v]) => (
        <PublicLink className="textlink" key={k} href={"/" + k + "/"}>
          {v}
          <ArrowRight size={15} />
        </PublicLink>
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
    <PublicLink className="textlink" href="#collections">
      Revoir les modèles <ArrowUpRight size={16} />
    </PublicLink>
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
