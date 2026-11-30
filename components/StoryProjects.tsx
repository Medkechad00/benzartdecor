"use client";
import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Language } from "@/lib/languages";

export type StoryProject = {
  id: string;
  name: string;
  words: ReactNode;
  gallery: ReactNode;
};

const navigation = {
  fr: {
    label: "Parcourir les projets",
    previous: "Précédent",
    next: "Suivant",
  },
  en: { label: "Browse projects", previous: "Previous", next: "Next" },
  ar: { label: "تصفّح المشاريع", previous: "السابق", next: "التالي" },
};

export function StoryProjects({
  projects,
  lang,
}: {
  projects: StoryProject[];
  lang: Language;
}) {
  const [index, setIndex] = useState(0);
  const count = projects.length;
  const active = index < count ? index : 0;
  const project = projects[active];
  if (!project) return null;
  const t = navigation[lang];
  const rtl = lang === "ar";
  const forwardKey = rtl ? "ArrowLeft" : "ArrowRight";
  const move = (step: number) =>
    setIndex((i) => ((i < count ? i : 0) + step + count) % count);

  return (
    <article className="storySpread">
      <div className="storyWords">
        <h3 aria-live="polite" aria-atomic="true">
          <bdi>{project.name}</bdi>
        </h3>
        {count > 1 && (
          <div
            role="group"
            aria-label={t.label}
            className="projectNav"
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              move(e.key === forwardKey ? 1 : -1);
            }}
          >
            <button type="button" onClick={() => move(-1)}>
              <ChevronLeft aria-hidden="true" size={16} />
              {t.previous}
            </button>
            <span dir="ltr">
              {active + 1} / {count}
            </span>
            <button type="button" onClick={() => move(1)}>
              {t.next}
              <ChevronRight aria-hidden="true" size={16} />
            </button>
          </div>
        )}
        <div key={project.id}>{project.words}</div>
      </div>
      <div key={project.id}>{project.gallery}</div>
    </article>
  );
}
