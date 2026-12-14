"use client";
import { useEffect } from "react";
import face from "@/lib/arabic-semibold.json";

// Only AR collections opt in: their first screen uses 400/700, not 600.
// Keep the original 600 face for the cards/footer as soon as the visitor moves.
export function DeferredArabicSemibold() {
  useEffect(() => {
    let inserted: HTMLStyleElement | undefined;
    const load = () => {
      if (!document.getElementById("bd-arabic-semibold-face") &&
          !document.getElementById("bd-arabic-semibold-deferred-face")) {
        const style = document.createElement("style");
        style.id = "bd-arabic-semibold-deferred-face";
        style.textContent = face.css;
        document.head.append(style);
        inserted = style;
      }
    };
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) load();
    });
    document.querySelectorAll(".collectionPage h3, footer h2").forEach(node => observer.observe(node));
    window.addEventListener("scroll", load, { passive: true, once: true });
    window.addEventListener("keydown", load, { once: true });
    if (location.hash) load();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", load); window.removeEventListener("keydown", load);
      inserted?.remove();
    };
  }, []);
  return null;
}
