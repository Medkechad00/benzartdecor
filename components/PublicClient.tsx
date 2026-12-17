"use client";
import { PublicLink } from "./PublicLink";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { SplitLabel } from "./component-review/Preview";
import { EditorialLink } from "./EditorialLink";
import { Analytics } from "@vercel/analytics/next";
import { attribution, track } from "@/lib/web";
import { words } from "@/lib/words";
import { paths, type Language } from "@/lib/languages";
import { categories } from "@/lib/domain";
import { usePathname } from "next/navigation";
import { useRoutes } from "./LocaleNavigation";
import { collectionId } from "@/lib/languages";
import { readModelSelection } from "@/lib/form-navigation";
import { productDetailCopy } from "@/lib/product-detail-copy";
import { audienceEvent, audiencePreferenceKey, installGoogleConsentGate, readAudiencePreference, saveAudiencePreference, type AudiencePreference } from "@/lib/audience-consent";
export function WhatsApp({
  phone,
  message,
  children,
  model,
  category,
  lang = "fr",
  editorial = false,
  primary = false,
}: {
  model?: string;
  category?: string;
  lang?: Language;
  phone: string | null;
  message: string;
  children: React.ReactNode;
  editorial?: boolean;
  primary?: boolean;
}) {
  const href = phone
    ? "https://wa.me/" + phone.slice(1) + "?text=" + encodeURIComponent(message)
    : paths[lang].project;
  if (primary && phone)
    return (
      <PublicLink
        className="reviewAction"
        href={href}
        onClick={() => track("whatsapp_click", category, model, lang)}
        rel="noopener noreferrer"
        target="_blank"
      >
        <SplitLabel lang={lang}>{children}</SplitLabel>
      </PublicLink>
    );
  if (editorial && phone)
    return (
      <EditorialLink
        href={href}
        lang={lang}
        onClick={() => track("whatsapp_click", category, model, lang)}
        rel="noopener noreferrer"
        target="_blank"
      >
        {children}
      </EditorialLink>
    );
  if (!phone)
    return (
      <PublicLink className="textlink" href={paths[lang].project}>
        {
          {
            fr: "Présenter mon projet",
            en: "Tell us about your project",
            ar: "أرسل فكرة مشروعك",
          }[lang]
        }{" "}
        <ArrowUpRight size={16} />
      </PublicLink>
    );
  return (
    <PublicLink
      className="textlink"
      href={href}
      onClick={() => track("whatsapp_click", category, model, lang)}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children} <ArrowUpRight size={16} />
    </PublicLink>
  );
}
export function ReturnGuide({
  category,
  lang = "fr",
  fallback,
}: {
  category?: keyof typeof categories;
  lang?: Language;
  fallback: { href: string; label: ReactNode };
}) {
  const routes = useRoutes();
  const [item, set] = useState<{ name: string; path: string; saved: boolean } | null>(null);
  useEffect(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem("bd-guide") || "null");
      const route = routes.find((r) => r.id === v?.id)
        ?? (typeof v?.path === "string"
          ? routes.find((r) => Object.values(r.links).includes(v.path))
          : undefined);
      const path = route?.links[lang];
      if (
        path && route && (!category || path.startsWith(paths[lang][collectionId(category)])) &&
        typeof v?.name === "string"
      ) {
        set({ name: v.name, path, saved: !!readModelSelection(route.id, route.version) });
      } else {
        set(null);
      }
    } catch {}
  }, [routes, lang, category]);
  const href = item?.path || fallback.href;
  const targets = routes.filter((route) => route.version !== undefined &&
    (!category || route.links[lang]?.startsWith(paths[lang][collectionId(category)])))
    .map((route) => ({ id: route.id, href: route.links[lang], paths: Object.values(route.links) }));
  const label = item
    ? item.saved ? productDetailCopy[lang].resumeConfiguration : <>{words[lang].returnTo} <bdi>{item.name}</bdi></>
    : fallback.label;
  return (
    <EditorialLink className="guideReturn" data-guide-targets={JSON.stringify(targets)} direction="end" href={href} lang={lang}>{label}</EditorialLink>
  );
}
export function PublicMeasure({ lang = "fr" }: { lang?: Language }) {
  const t = words[lang];
  const [beforeBrand, afterBrand] = t.consent.split("Benzart Decor");
  const path = usePathname();
  const ga = process.env.NEXT_PUBLIC_GA_ID;
  const [consent, set] = useState<AudiencePreference | "initial">("initial");
  const [open, setOpen] = useState(false);
  const banner = useRef<HTMLElement>(null);
  const preferences = useRef<HTMLButtonElement>(null);
  const fromPreferences = useRef(false);
  const currentConsent = useRef<AudiencePreference>(null);
  const enabled = !!(ga && /^G-[A-Z0-9]+$/.test(ga)) || process.env.NEXT_PUBLIC_VERCEL_ANALYTICS === "true";

  function stopMeasurement() {
    if (ga) (window as unknown as Record<string, unknown>)["ga-disable-" + ga] = true;
    // Only audience-measurement cookies; keep the visitor's other browser choices.
    const domains = location.hostname.split(".");
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.trim().split("=")[0];
      if (!/^_ga(?:_|$)/.test(name)) continue;
      const expired = name + "=; Max-Age=0; path=/";
      document.cookie = expired;
      for (let i = 0; i < domains.length - 1; i++) document.cookie = expired + "; domain=" + domains.slice(i).join(".");
    }
  }

  useEffect(() => {
    attribution();
    const saved = readAudiencePreference();
    currentConsent.current = saved;
    set(saved);
    setOpen(saved === null);
    const sync = (event: StorageEvent) => {
      if (event.key !== audiencePreferenceKey && event.key !== null) return;
      const next = readAudiencePreference();
      const withdrawing = currentConsent.current === "oui" && next !== "oui";
      currentConsent.current = next;
      set(next);
      setOpen(next === null);
      if (withdrawing) {
        stopMeasurement();
        location.reload();
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    const element = banner.current;
    if (!open || !enabled || !element) return;
    const update = () => document.documentElement.style.setProperty("--audience-banner-space", `${Math.ceil(element.getBoundingClientRect().height) + 24}px`);
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    if (fromPreferences.current) element.querySelector("button")?.focus({ preventScroll: true });
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--audience-banner-space");
    };
  }, [open, enabled]);
  useEffect(() => {
    if (consent !== "oui" || !ga || !/^G-[A-Z0-9]+$/.test(ga)) return;
    if (readAudiencePreference() !== "oui") return;
    installGoogleConsentGate();
    (window as unknown as Record<string, unknown>)["ga-disable-" + ga] = false;
    const w = window as Window & {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
    };
    w.dataLayer ??= [];
    const pageFields = {
      send_page_view: false,
      page_location: location.origin + path,
      page_referrer: "",
    };
    if (!w.gtag) {
      w.gtag = function () {
        w.dataLayer!.push(arguments);
      };
      w.gtag("consent", "default", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      // Real GA properties can emit events before the per-ID config is applied.
      // Set safe defaults before initialization, and refresh them on navigation.
      w.gtag("set", pageFields);
      w.gtag("js", new Date());
      const s = document.createElement("script");
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + ga;
      document.head.append(s);
    } else {
      w.gtag("set", pageFields);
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
  const choose = (v: "oui" | "non") => {
    const withdrawing = currentConsent.current === "oui" && v === "non";
    const persisted = saveAudiencePreference(v);
    if (v === "non") stopMeasurement();
    currentConsent.current = v;
    set(v);
    setOpen(false);
    if (fromPreferences.current) preferences.current?.focus({ preventScroll: true });
    fromPreferences.current = false;
    // The live gates block immediately; reload tears down both loaded SDKs.
    if (withdrawing && persisted) location.reload();
  };
  return (
    <>
      {open && (
        <aside id="audience-banner" ref={banner} className="consent" role="region" aria-labelledby="audience-title" aria-describedby="audience-description" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
          <p id="audience-title" className="consentTitle">{t.consentTitle}</p>
          <p id="audience-description">{beforeBrand}<bdi dir="ltr">Benzart Decor</bdi>{afterBrand}</p>
          <div className="consentButtons">
            <button aria-label={t.acceptMeasurement} onClick={() => choose("oui")}>{t.accept}</button>
            <button aria-label={t.refuseMeasurement} onClick={() => choose("non")}>{t.refuse}</button>
          </div>
        </aside>
      )}
        <button
          ref={preferences}
          className="quiet measurementPreferences"
          aria-expanded={open}
          aria-controls={open ? "audience-banner" : undefined}
          onClick={() => {
            fromPreferences.current = true;
            setOpen(true);
            if (open) banner.current?.querySelector("button")?.focus({ preventScroll: true });
          }}
        >
          {t.choices}
        </button>
      {consent === "oui" &&
        process.env.NEXT_PUBLIC_VERCEL_ANALYTICS === "true" && (
          <Analytics
            beforeSend={audienceEvent}
          />
        )}
    </>
  );
}
