import { paths, type Language } from "@/lib/languages";
import nav from "@/lib/nav-copy.json";
import Image from "next/image";
import { ArrowUpRight, ArrowRight, ChevronRight } from "lucide-react";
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
export function Crumbs({ items }: { items: [string, string?][] }) {
  return (
    <nav className="crumb" aria-label="Fil d’Ariane">
      <a href="/">Accueil</a>
      {items.map(([t, h]) => (
        <span key={t}>
          <ChevronRight size={12} />
          {h ? <a href={h}>{t}</a> : t}
        </span>
      ))}
    </nav>
  );
}
export function ModelCard({ m }: { m: Model }) {
  return (
    <a className="card" href={modelPath(m)} aria-label={"Voir " + m.name}>
      <div className="cardPhoto">
        <Picture photo={m.config.images[0]} />
      </div>
      <div className="cardTitle">
        <h3>{m.name}</h3>
        <ArrowUpRight size={24} />
      </div>
      <p>{m.config.finish}</p>
      <span className="textlink">Voir le modèle ↗</span>
    </a>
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
