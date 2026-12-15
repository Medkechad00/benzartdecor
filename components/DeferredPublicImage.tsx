"use client";
import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

// Native lazy loading may discover images several screens below the viewport.
// On mobile, do not discover these secondary sources until the first image
// has decoded. Scrolling into their container always takes precedence.
export function DeferredPublicImage(props: ImageProps) {
  const marker = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let disposed = false;
    const reveal = () => { if (!disposed) setReady(true); };
    const critical = document.querySelector<HTMLImageElement>("main img[data-public-critical-image]");
    const decoded = () => {
      const paint = () => requestAnimationFrame(() => requestAnimationFrame(reveal));
      void (critical?.decode().catch(() => {}) ?? Promise.resolve()).then(paint);
    };
    if (matchMedia("(min-width: 761px)").matches || !critical) reveal();
    else if (critical.complete) decoded();
    else { critical.addEventListener("load", decoded); critical.addEventListener("error", reveal); }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) reveal();
    }, { rootMargin: "120px 0px" });
    if (marker.current?.parentElement) observer.observe(marker.current.parentElement);
    const fallback = setTimeout(reveal, 10000);
    return () => {
      disposed = true; clearTimeout(fallback); observer.disconnect();
      critical?.removeEventListener("load", decoded); critical?.removeEventListener("error", reveal);
    };
  }, []);
  return <>
    <span ref={marker} hidden aria-hidden="true" />
    {ready && <Image {...props} loading="lazy" fetchPriority="low" />}
    <noscript><Image {...props} loading="lazy" fetchPriority="low" /></noscript>
  </>;
}
