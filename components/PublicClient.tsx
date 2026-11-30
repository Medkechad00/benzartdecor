"use client";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Analytics } from "@vercel/analytics/next";
import { attribution, track } from "@/lib/web";
import { words } from "@/lib/words";
import nav from "@/lib/nav-copy.json";
import { paths, type Language } from "@/lib/languages";
import { categories } from "@/lib/domain";
import { usePathname } from "next/navigation";
import { useRoutes } from "./LocaleNavigation";
import { collectionId } from "@/lib/languages";
export function WhatsApp({
  phone,
  message,
  children,
  model,
  category,
  lang = "fr",
}: {
  model?: string;
  category?: string;
  lang?: Language;
  phone: string | null;
  message: string;
  children: React.ReactNode;
}) {
  if (!phone)
    return (
      <a className="textlink" href={paths[lang].project}>
        {
          {
            fr: "Présenter mon projet",
            en: "Tell us about your project",
            ar: "أرسل فكرة مشروعك",
          }[lang]
        }{" "}
        <ArrowUpRight size={16} />
      </a>
    );
  return (
    <a
      className="textlink"
      href={
        "https://wa.me/" +
        phone.slice(1) +
        "?text=" +
        encodeURIComponent(message)
      }
      onClick={() => track("whatsapp_click", category, model, lang)}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children} <ArrowUpRight size={16} />
    </a>
  );
}
export function ReturnGuide({
  category,
  lang = "fr",
}: {
  category: keyof typeof categories;
  lang?: Language;
}) {
  const routes = useRoutes();
  const [item, set] = useState<{ name: string; path: string } | null>(null);
  useEffect(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem("bd-guide") || "null");
      const route = routes.find(
        (r) => r.id === v?.id || (!v?.id && r.links.fr === v?.path),
      );
      const path = route?.links[lang];
      if (
        path?.startsWith(paths[lang][collectionId(category)]) &&
        typeof v?.name === "string"
      )
        set({ name: v.name, path });
    } catch {}
  }, [routes, lang, category]);
  return (
    <a
      className="btn dark"
      href={item?.path || paths[lang][collectionId(category)]}
    >
      {item
        ? words[lang].returnTo + " " + item.name
        : lang === "fr"
          ? "Voir les " + categories[category].toLowerCase()
          : nav[lang][collectionId(category)]}{" "}
      <ArrowUpRight size={16} />
    </a>
  );
}
export function PublicMeasure({ lang = "fr" }: { lang?: Language }) {
  const t = words[lang];
  const path = usePathname();
  const ga = process.env.NEXT_PUBLIC_GA_ID;
  const [consent, set] = useState<string | null>("initial");
  const enabled = !!ga || process.env.NEXT_PUBLIC_VERCEL_ANALYTICS === "true";
  useEffect(() => {
    attribution();
    set(localStorage.getItem("bd-measure"));
  }, []);
  useEffect(() => {
    if (consent !== "oui" || !ga || !/^G-[A-Z0-9]+$/.test(ga)) return;
    const w = window as Window & {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
    };
    w.dataLayer ??= [];
    if (!w.gtag) {
      w.gtag = function () {
        w.dataLayer!.push(arguments);
      };
      w.gtag("js", new Date());
      const s = document.createElement("script");
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + ga;
      document.head.append(s);
    }
    w.gtag("config", ga, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      ignore_referrer: true,
      page_referrer: "",
      page_location: location.origin + path,
    });
    w.gtag("event", "page_view", {
      page_location: location.origin + path,
      page_referrer: "",
    });
  }, [ga, path, consent]);
  useEffect(() => {
    if (!enabled || consent !== "oui") return;
    const m = path.match(/^\/(tables-basses|tables-a-manger)\/([a-z0-9-]+)\/$/);
    if (m) track("view_item", m[1], m[2], lang);
    else
      for (const category of ["tables-a-manger", "tables-basses"] as const) {
        const prefix = paths[lang][collectionId(category)];
        if (
          path.startsWith(prefix) &&
          /^[a-z0-9-]+\/$/.test(path.slice(prefix.length))
        )
          track("view_item", category, path.slice(prefix.length, -1), lang);
      }
  }, [enabled, path, consent, lang]);
  if (!enabled) return null;
  const choose = (v: string) => {
    localStorage.setItem("bd-measure", v);
    set(v);
    if (v === "non" && consent === "oui") location.reload();
  };
  return (
    <>
      {consent === null ? (
        <aside className="consent">
          <p>{t.consent}</p>
          <button onClick={() => choose("oui")}>{t.accept}</button>
          <button onClick={() => choose("non")}>{t.refuse}</button>
        </aside>
      ) : (
        <button
          className="quiet"
          onClick={() => {
            localStorage.removeItem("bd-measure");
            location.reload();
          }}
        >
          {t.choices}
        </button>
      )}
      {consent === "oui" &&
        process.env.NEXT_PUBLIC_VERCEL_ANALYTICS === "true" && (
          <Analytics
            beforeSend={(e) => ({
              ...e,
              url: new URL(e.url).origin + new URL(e.url).pathname,
            })}
          />
        )}
    </>
  );
}
