"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Photo } from "@/lib/domain";
import type { Language } from "@/lib/languages";
import { UiIcon } from "./BrandIcons";

export type CollectionScene = { photo: Photo; focus: string; mobileFocus: string };
const labels = {
  fr: { gallery: "Les tables Benzart dans la pièce", pause: "Mettre en pause", resume: "Reprendre", previous: "Photo précédente", next: "Photo suivante" },
  en: { gallery: "Benzart tables in the room", pause: "Pause", resume: "Resume", previous: "Previous photograph", next: "Next photograph" },
  ar: { gallery: "طاولات بنزارت داخل الغرفة", pause: "إيقاف مؤقت", resume: "متابعة", previous: "الصورة السابقة", next: "الصورة التالية" },
};

export function CollectionGallery({ scenes, lang }: { scenes: CollectionScene[]; lang: Language }) {
  const root = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState<{ active: number; previous: number | null }>({ active: 0, previous: null });
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(true);
  const count = scenes.length;
  const playing = count > 1 && !paused && !focused && !reduced && inView && visible;
  const t = labels[lang];

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setReduced(media.matches);
    const visibility = () => setVisible(!document.hidden);
    motion();
    visibility();
    media.addEventListener("change", motion);
    document.addEventListener("visibilitychange", visibility);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= .2), { threshold: [0, .2] });
    if (root.current) observer.observe(root.current);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", motion);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setSlide(current => ({ previous: current.active, active: (current.active + 1) % count })), 5000);
    return () => clearTimeout(timer);
  }, [playing, slide.active, count]);

  const move = (step: number) => setSlide(current => ({ previous: current.active, active: (current.active + step + count) % count }));
  if (!count) return null;
  return (
    <div
      ref={root}
      className="collectionGallery"
      role="region"
      aria-label={t.gallery}
      tabIndex={0}
      data-active-index={slide.active}
      data-playing={playing}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
      onKeyDown={event => {
        if (event.target !== event.currentTarget || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        move((event.key === "ArrowRight" ? 1 : -1) * (lang === "ar" ? -1 : 1));
      }}
    >
      <div className="collectionGalleryFrame" aria-live="off">
        {scenes.map(({ photo, focus, mobileFocus }, index) => (
          <div
            key={photo.path}
            className={index === slide.active ? "collectionGallerySlide isActive" : index === slide.previous ? "collectionGallerySlide isPrevious" : "collectionGallerySlide"}
            aria-hidden={index !== slide.active}
            style={{ "--scene-focus": focus, "--scene-mobile-focus": mobileFocus } as CSSProperties}
          >
            <Image src={"/media/" + photo.path} alt={photo.alt} fill sizes="90vw" quality={85} />
          </div>
        ))}
      </div>
      {count > 1 && (
        <div className="collectionGalleryControls">
          {!reduced && <button className="galleryPlayback" type="button" aria-pressed={paused} onClick={() => setPaused(value => !value)}>
            {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
            <span>{paused ? t.resume : t.pause}</span>
          </button>}
          <div className="projectNav">
            <button type="button" aria-label={t.previous} onClick={() => move(-1)}><UiIcon kind="start" lang={lang} /></button>
            <span dir="ltr">{String(slide.active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
            <button type="button" aria-label={t.next} onClick={() => move(1)}><UiIcon kind="end" lang={lang} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
