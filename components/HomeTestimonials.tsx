"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Language } from "@/lib/languages";
import { homeTestimonialsCopy } from "@/lib/home-testimonials-copy";
import { EditorialLink } from "./EditorialLink";
import { UiIcon } from "./BrandIcons";

export type HomeTestimonial = {
  id: string;
  quote: string;
  quoteLanguage: string;
  attribution: string;
  city?: string;
  photo?: { src: string; alt: string };
  href?: string;
  original?: { text: string; language: string };
};

export function HomeTestimonials({ projects, lang }: { projects: HomeTestimonial[]; lang: Language }) {
  const [index, setIndex] = useState(0);
  const requestedIndex = useRef(0);
  const request = useRef(0);
  const active = index < projects.length ? index : 0;
  const project = projects[active];
  const t = homeTestimonialsCopy[lang];
  useEffect(() => () => { request.current += 1; }, []);
  const move = async (step: number) => {
    const next = (requestedIndex.current + step + projects.length) % projects.length;
    requestedIndex.current = next;
    const ticket = ++request.current;
    const photo = projects[next].photo;
    if (photo) {
      const { props } = getImageProps({ src: photo.src, alt: photo.alt, fill: true, sizes: "(max-width:760px) 90vw, 58vw", quality: 85 });
      const image = new window.Image();
      image.sizes = props.sizes || "";
      image.srcset = props.srcSet || "";
      image.src = props.src;
      await image.decode().catch(() => {});
    }
    if (ticket === request.current) setIndex(next);
  };
  if (!project) return null;
  return (
    <div className="homeTestimonials" data-project-id={project.id}>
      <article className={project.photo ? "homeTestimonial" : "homeTestimonial withoutPhoto"}>
        {project.photo && <div className="homeTestimonialPhoto">
          <Image key={project.id} src={project.photo.src} alt={project.photo.alt} fill sizes="(max-width:760px) 90vw, 58vw" quality={85} />
        </div>}
        <div className="homeTestimonialContent">
          <div className="homeTestimonialWords" aria-live="polite" aria-atomic="true">
            <blockquote lang={project.quoteLanguage} dir="auto">{project.quote}</blockquote>
            {(project.attribution || project.city) && <p className="homeTestimonialAttribution">{project.attribution && <bdi>{project.attribution}</bdi>}{project.attribution && project.city && <span aria-hidden="true"> · </span>}{project.city && <bdi>{project.city}</bdi>}</p>}
            {project.href && <EditorialLink href={project.href} lang={lang}>{t.modelAction}</EditorialLink>}
            {project.original && <details className="homeTestimonialOriginal" key={project.id}><summary>{t.original}</summary><p lang={project.original.language} dir="auto">{project.original.text}</p></details>}
          </div>
          {projects.length > 1 && <div
            className="projectNav testimonialNav"
            role="group"
            aria-label={t.navigation}
            onKeyDown={event => {
              if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
              event.preventDefault();
              move((event.key === "ArrowRight" ? 1 : -1) * (lang === "ar" ? -1 : 1));
            }}
          >
            <button type="button" aria-label={t.previous} onClick={() => move(-1)}><UiIcon kind="start" lang={lang} /></button>
            <span dir="ltr" role="status">{String(active + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span>
            <button type="button" aria-label={t.next} onClick={() => move(1)}><UiIcon kind="end" lang={lang} /></button>
          </div>}
        </div>
      </article>
    </div>
  );
}
