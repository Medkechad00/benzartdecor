"use client";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Analytics } from "@vercel/analytics/next";
import { attribution, track } from "@/lib/web";
import { words } from "@/lib/words";
import { paths, languages, type Language } from "@/lib/languages";
import { categories } from "@/lib/domain";
import { usePathname } from "next/navigation";
const nav = [
  ["Tables basses", "/tables-basses/"],
  ["Tables à manger", "/tables-a-manger/"],
  ["L’atelier", "/atelier-et-commande/"],
];
export function Navigation() {
  const [open, set] = useState(false);
  const path = usePathname();
  useEffect(() => {
    set(false);
  }, [path]);
  return (
    <>
      <button
        className="nav-toggle"
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        aria-expanded={open}
        aria-controls="navigation"
        onClick={() => set(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav
        id="navigation"
        aria-label="Navigation principale"
        className={open ? "nav open" : "nav"}
        onKeyDown={(e) => {
          if (e.key === "Escape") set(false);
        }}
      >
        {nav.map(([t, h]) => (
          <a key={h} aria-current={path === h ? "page" : undefined} href={h}>
            {t}
          </a>
        ))}
        <a className="btn dark" href="/projet-sur-mesure/">
          Projet sur mesure <ArrowUpRight size={17} />
        </a>
      </nav>
    </>
  );
}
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
      <a className="textlink" href="/projet-sur-mesure/">
        Présenter mon projet <ArrowUpRight size={16} />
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
  const [item, set] = useState<{ name: string; path: string } | null>(null);
  useEffect(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem("bd-guide") || "null");
      if (
        v &&
        typeof v.name === "string" &&
        (lang === "fr"
          ? new RegExp("^/" + category + "/[a-z0-9-]+/$").test(v.path)
          : v.path === paths[lang].model)
      )
        set(v);
    } catch {}
  }, [category, lang]);
  return (
    <a
      className="btn dark"
      href={
        item?.path ||
        (lang === "fr" ? "/" + category + "/" : paths[lang].collection)
      }
    >
      {item
        ? words[lang].returnTo + " " + item.name
        : lang === "fr"
          ? "Voir les " + categories[category].toLowerCase()
          : words[lang].collection}{" "}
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
    else if (languages.some((l) => paths[l].model === path))
      track("view_item", "tables-a-manger", "bords-naturels", lang);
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
