"use client";
import { useRef, useState } from "react";
import type { Language } from "@/lib/languages";

export type GalleryPhoto = { src: string; alt: string };
export function StoryGallery({
  photos,
  lang,
}: {
  photos: GalleryPhoto[];
  lang: Language;
}) {
  const [selected, setSelected] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  if (photos.length === 0) return null;
  const active = Math.min(selected, photos.length - 1);
  function move(delta: number, focus = false) {
    const index = (active + delta + photos.length) % photos.length;
    setSelected(index);
    if (focus) buttons.current[index]?.focus();
  }
  const label = {
    fr: "Photos de la table",
    en: "Table photographs",
    ar: "صور الطاولة",
  }[lang];
  const displayed = (
    <img
      className="storyCover"
      src={photos[active].src}
      alt={photos[active].alt}
      loading="lazy"
    />
  );
  if (photos.length === 1)
    return <div className="storyGallery">{displayed}</div>;
  return (
    <div
      role="group"
      aria-label={label}
      className="storyGallery"
      onKeyDown={(event) => {
        const next =
          event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
        if (next) {
          event.preventDefault();
          move(lang === "ar" ? -next : next, true);
        }
      }}
    >
      <div
        className="swipeArea"
        onTouchStart={(e) => {
          const t = e.touches[0];
          start.current =
            e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchCancel={() => {
          start.current = null;
        }}
        onTouchEnd={(e) => {
          const origin = start.current;
          start.current = null;
          if (!origin) return;
          const t = e.changedTouches[0],
            dx = t.clientX - origin.x;
          if (
            Math.abs(dx) > 36 &&
            Math.abs(dx) > Math.abs(t.clientY - origin.y)
          )
            move((dx < 0 ? 1 : -1) * (lang === "ar" ? -1 : 1));
        }}
      >
        {displayed}
      </div>
      <div className="storyThumbs">
        {photos.map((p, i) => (
          <button
            key={p.src}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            onClick={() => setSelected(i)}
            aria-pressed={i === active}
            aria-label={label + " · " + (i + 1) + "/" + photos.length}
          >
            <img alt="" src={p.src} loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}
