"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type GuideTocEntry = { id: string; title: ReactNode };

/**
 * "Dans ce guide" : liste collante à gauche au-delà de 1100 px, barre repliable
 * (<details>) en dessous. Les liens sont de simples ancres : sans JavaScript,
 * le sommaire reste utilisable, seule la mise en évidence manque.
 */
export function GuideToc({ entries, label }: { entries: GuideTocEntry[]; label: string }) {
  const [active, setActive] = useState<string | null>(null);
  const bar = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const targets = entries
      .map(({ id }) => document.getElementById(id))
      .filter((element): element is HTMLElement => !!element);
    if (!targets.length) return;
    const update = () => {
      // Ligne de lecture : sous l’en-tête du site, à 35 % de la hauteur visible.
      const line = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const target of targets) if (target.getBoundingClientRect().top <= line) current = target.id;
      // En bas de page, la dernière entrée devient active même si elle est courte.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4)
        current = targets.at(-1)!.id;
      setActive(current);
    };
    const observer = new IntersectionObserver(update, {
      rootMargin: "0px 0px -65% 0px",
      threshold: [0, 1],
    });
    targets.forEach((target) => observer.observe(target));
    update();
    return () => observer.disconnect();
  }, [entries]);

  const index = entries.findIndex(({ id }) => id === active);
  const list = (onPick?: () => void) => (
    <ol>
      {entries.map((entry, position) => (
        <li key={entry.id}>
          <a href={"#" + entry.id} aria-current={entry.id === active ? "location" : undefined} onClick={onPick}>
            <span className="guideTocNumber" aria-hidden="true">{String(position + 1).padStart(2, "0")}</span>
            <span className="guideTocTitle">{entry.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <nav className="guideToc" aria-label={label}>
      <div className="guideTocDesk">
        <p className="guideTocLabel">{label}</p>
        <span className="guideTocProgress" aria-hidden="true" />
        {list()}
      </div>
      <details className="guideTocBar" ref={bar}>
        <summary>
          <span className="guideTocLabel">{label}</span>
          {index >= 0 && (
            <span className="guideTocCurrent">
              <span className="guideTocCount">{index + 1}/{entries.length}</span>
              <span className="guideTocTitle">{entries[index].title}</span>
            </span>
          )}
          <svg className="guideTocChevron" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </summary>
        {list(() => { if (bar.current) bar.current.open = false; })}
      </details>
    </nav>
  );
}
