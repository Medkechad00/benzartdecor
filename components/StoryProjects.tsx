"use client";
import { useState, type ReactNode } from "react";
import { UiIcon } from "./BrandIcons";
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
  heading = "h3",
  sectionHeading,
}: {
  projects: StoryProject[];
  lang: Language;
  heading?: "h2" | "h3";
  sectionHeading?: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const count = projects.length;
  const active = index < count ? index : 0;
  const project = projects[active];
  if (!project) return null;
  const t = navigation[lang];
  const rtl = lang === "ar";
  const forwardKey = rtl ? "ArrowLeft" : "ArrowRight";
  const Heading = heading;
  const move = (step: number) =>
    setIndex((i) => ((i < count ? i : 0) + step + count) % count);
  const controls = count > 1 && (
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
      <button type="button" onClick={() => move(-1)} aria-label={t.previous}>
        <UiIcon kind="start" lang={lang} />
        {!sectionHeading && t.previous}
      </button>
      <span dir="ltr" role="status">
        {sectionHeading
          ? `${String(active + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`
          : `${active + 1} / ${count}`}
      </span>
      <button type="button" onClick={() => move(1)} aria-label={t.next}>
        {!sectionHeading && t.next}
        <UiIcon kind="end" lang={lang} />
      </button>
    </div>
  );
  const gallery = project.gallery && (
    <div className="storyVisual" key={project.id}>
      {project.gallery}
    </div>
  );
  return (
    <>
      {sectionHeading && (
        <header className="homeRevisionHead homeStoriesHead">
          {sectionHeading}
          {controls}
        </header>
      )}
      <article className="storySpread">
        <div className="storyWords">
          <Heading className="storyName" aria-live="polite" aria-atomic="true">
            <bdi>{project.name}</bdi>
          </Heading>
          {!sectionHeading && controls}
          <div key={project.id}>{project.words}</div>
        </div>
        {gallery}
      </article>
    </>
  );
}
