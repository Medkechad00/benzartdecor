"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function PublicHeader({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const element = header.current;
    if (!element) return;
    let previous = window.scrollY;
    let travel = 0;
    const measure = () => document.documentElement.style.setProperty(
      "--public-header-height", `${element.getBoundingClientRect().height}px`,
    );
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    const reveal = () => setHidden(false);
    const scroll = () => {
      const current = Math.max(0, window.scrollY);
      const delta = current - previous;
      previous = current;
      if (current < element.offsetHeight || element.contains(document.activeElement) ||
          element.querySelector("details[open], dialog[open]")) {
        travel = 0;
        reveal();
        return;
      }
      if (Math.sign(delta) !== Math.sign(travel)) travel = 0;
      travel += delta;
      if (Math.abs(travel) >= 12) {
        setHidden(travel > 0);
        travel = 0;
      }
    };
    window.addEventListener("scroll", scroll, { passive: true });
    element.addEventListener("focusin", reveal);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
      element.removeEventListener("focusin", reveal);
      document.documentElement.style.removeProperty("--public-header-height");
    };
  }, []);

  useEffect(() => {
    // A native fragment can be aligned before web fonts change the page height.
    // Correct that initial arrival once, without taking over a reader's scroll.
    const hash = location.hash;
    if (!hash) return;
    let cancelled = false, frame = 0;
    const cancel = () => { cancelled = true; };
    const inputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    for (const event of inputs) window.addEventListener(event, cancel, { passive: true });
    let loaded: (() => void) | undefined;
    const pageLoaded = document.readyState === "complete" ? Promise.resolve() :
      new Promise<void>((resolve) => { loaded = () => resolve(); window.addEventListener("load", loaded, { once: true }); });
    void Promise.all([pageLoaded, document.fonts.ready]).then(() => {
      if (cancelled) return;
      // Loading can finish while the browser's initial smooth fragment scroll is
      // still moving. Inspect its final position, not an intermediate good frame.
      let previous = window.scrollY, stable = 0, frames = 0;
      const align = () => {
        if (cancelled || location.hash !== hash) return;
        const current = window.scrollY;
        stable = Math.abs(current - previous) < 0.5 ? stable + 1 : 0;
        previous = current;
        if (stable < 3 && ++frames < 120) {
          frame = requestAnimationFrame(align);
          return;
        }
        let target: HTMLElement | null;
        try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch { return; }
        const height = header.current?.getBoundingClientRect().height ?? 0;
        if (target && target.getBoundingClientRect().top < height + 16)
          target.scrollIntoView({ block: "start", behavior: "instant" });
      };
      frame = requestAnimationFrame(align);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      if (loaded) window.removeEventListener("load", loaded);
      for (const event of inputs) window.removeEventListener(event, cancel);
    };
  }, []);

  return <header ref={header} className="mast" data-hidden={hidden}>{children}</header>;
}

export function StickyPanel({ children, className, as: Tag = "section", labelledBy }: {
  children: ReactNode;
  className: string;
  as?: "section" | "nav";
  labelledBy: string;
}) {
  const panel = useRef<HTMLElement>(null);
  const [fits, setFits] = useState(false);
  useEffect(() => {
    const element = panel.current;
    const header = document.querySelector("header.mast");
    if (!element || !header) return;
    const measure = () => setFits(element.getBoundingClientRect().height + header.getBoundingClientRect().height + 32 <= window.innerHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(header);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  return <Tag ref={panel} className={`${className} viewportSticky`} data-sticky={fits} aria-labelledby={labelledBy}>{children}</Tag>;
}
