"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** One DOM action: inline on desktop, docked on phones. No request is submitted. */
export function ProductAction({ children, summary }: { children: ReactNode; summary: ReactNode }) {
  const dock = useRef<HTMLDivElement>(null);
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    const element = dock.current;
    if (!element) return;
    const viewport = window.visualViewport;
    const mobile = matchMedia("(max-width: 860px)");
    let fullHeight = window.innerHeight;
    const update = () => {
      const field = document.activeElement?.matches("input, select, textarea, [contenteditable=true]");
      const keyboard = !!viewport && viewport.scale === 1 && fullHeight - viewport.height > 140;
      setEditing(mobile.matches && (!!field || keyboard));
      document.documentElement.style.setProperty("--product-action-space", mobile.matches ? `${element.offsetHeight + 24}px` : "0px");
    };
    const orientation = () => { fullHeight = window.innerHeight; update(); };
    const resize = new ResizeObserver(update);
    resize.observe(element);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", orientation);
    viewport?.addEventListener("resize", update);
    update();
    return () => {
      resize.disconnect();
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", orientation);
      viewport?.removeEventListener("resize", update);
      document.documentElement.style.removeProperty("--product-action-space");
    };
  }, []);
  return <div ref={dock} className="productActionDock" data-editing={editing || undefined}>
    <a className="productDockEstimate" href="#product-estimate">{summary}</a>
    {children}
  </div>;
}
