"use client";

import { useEffect, useRef, useState } from "react";

// Guide detail page only ("Planche"). Plain anchor links that work without
// JavaScript; JS adds the active item, the reading-progress line and the
// photo settle. The URL hash changes only when a link is followed, so every
// jump is one normal Back step and scrolling never rewrites history.
export function GuideToc({ label, items }: { label: string; items: { id: string; title: string }[] }) {
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string>();

  useEffect(() => {
    const el = nav.current;
    const root = el?.closest<HTMLElement>(".guideArticle");
    const details = el?.querySelector("details");
    if (!el || !root || !details) return;

    const wide = matchMedia("(min-width: 1024px)");
    const sync = () => { if (wide.matches) details.open = true; };
    sync();
    wide.addEventListener("change", sync);

    // Active section: the one crossing a band at 30–40 % of the viewport.
    const inBand = new Set<string>();
    const sections = items.flatMap(({ id }) => document.getElementById(id) ?? []);
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) inBand.add(entry.target.id);
        else inBand.delete(entry.target.id);
      }
      const current = items.find(({ id }) => inBand.has(id));
      if (current) setActive(current.id);
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach((section) => io.observe(section));

    // Reading progress through the article body (transform only).
    const body = root.querySelector<HTMLElement>(".gaBody");
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (!body) return;
      const box = body.getBoundingClientRect();
      const done = (innerHeight * 0.35 - box.top) / Math.max(box.height, 1);
      el.style.setProperty("--ga-progress", String(Math.min(1, Math.max(0, done))));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure); };
    measure();
    el.dataset.live = "";
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });

    // Photos settle from 103 % to 100 % the first time they enter the view.
    // They are never hidden: without JS or with reduced motion they simply rest.
    let reveal: IntersectionObserver | undefined;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.dataset.motion = "";
      reveal = new IntersectionObserver((entries) => {
        for (const entry of entries) if (entry.isIntersecting) {
          entry.target.classList.add("isIn");
          reveal?.unobserve(entry.target);
        }
      }, { threshold: 0.15 });
      root.querySelectorAll("[data-reveal]").forEach((photo) => reveal?.observe(photo));
    }

    return () => {
      wide.removeEventListener("change", sync);
      io.disconnect();
      reveal?.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <nav ref={nav} className="gaToc" aria-label={label}>
      <details className="gaTocFold">
        <summary className="gaTocSummary">{label}</summary>
        <p className="gaTocLabel" aria-hidden="true">{label}</p>
        <div className="gaTocRail">
        <span className="gaTocProgress" aria-hidden="true" />
        <ol className="gaTocList" role="list">
          {items.map(({ id, title }) => (
            <li key={id}>
              <a
                href={"#" + id}
                aria-current={active === id ? "location" : undefined}
                onClick={(event) => {
                  const details = event.currentTarget.closest("details");
                  if (details && !matchMedia("(min-width: 1024px)").matches) details.open = false;
                }}
              >
                <span>{title}</span>
              </a>
            </li>
          ))}
        </ol>
        </div>
      </details>
    </nav>
  );
}
