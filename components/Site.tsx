import { paths, tablePath, type Language } from "@/lib/languages";
import nav from "@/lib/nav-copy.json";
import Image from "next/image";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { UiIcon } from "./BrandIcons";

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
}: {
  models: Model[];
  lang: Language;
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
      <div className="modelGrid">
        {models.map((m, i) => (
          <ModelCard m={m} lang={lang} priority={i === 0} key={m.id} />
        ))}
      </div>
    </section>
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
}: {
  linkToCollections?: boolean;
}) {
  return (
    <section className="projectBand">
      <div>
        <h2>Une idée de table en tête ?</h2>
        <p>
          Une photo, un croquis ou quelques mots suffisent pour en parler avec
          l’atelier.
        </p>
      </div>
      <div className="projectActions">
        <Action href="/projet-sur-mesure/">Présenter mon projet</Action>
        {linkToCollections && (
          <a className="textlink" href="#collections">
            Revoir les modèles <ArrowUpRight size={16} />
          </a>
        )}
      </div>
    </section>
  );
}
