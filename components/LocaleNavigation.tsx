"use client";
import { transferForm } from "@/lib/form-navigation";
import { createContext, useContext, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { UiIcon } from "./BrandIcons";
import {
  languages,
  languageNames,
  type Language,
  type Links,
  paths,
} from "@/lib/languages";
import labels from "@/lib/nav-copy.json";
export type RouteEntry = { id: string; links: Links };
const Routes = createContext<RouteEntry[]>([]);
export const RoutesProvider = Routes.Provider;
export function useRoutes() {
  return useContext(Routes);
}
export function LocaleNavigation({ lang }: { lang: Language }) {
  const pathname = usePathname(),
    entries = useRoutes(),
    t = labels[lang],
    current = entries.find((e) => e.links[lang] === pathname) ?? {
      id: "404",
      links: {
        fr: "/page-introuvable/",
        en: "/en/page-not-found/",
        ar: "/ar/safha-ghayr-mawjuda/",
      },
    };
  const [open, set] = useState(false),
    chooser = useRef<HTMLDetailsElement>(null),
    menu = useRef<HTMLButtonElement>(null);
  return (
    <div
      className="headControls"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (chooser.current?.open) {
            chooser.current.open = false;
            chooser.current.querySelector("summary")?.focus();
          } else if (open) {
            set(false);
            menu.current?.focus();
          }
        }
      }}
    >
      <details className="langMenu" ref={chooser}>
        <summary aria-label={t.language + " · " + languageNames[lang]}>
          {languageNames[lang]} <UiIcon kind="disclose" />
        </summary>
        <div>
          {languages.map((l) => {
            const href = current?.links[l];
            return href ? (
              <a
                key={l}
                href={href}
                hrefLang={l}
                lang={l}
                aria-current={l === lang ? "page" : undefined}
                onClick={(e) => {
                  const target = new URL(href, location.origin),
                    q = new URLSearchParams(location.search);
                  if (
                    q.get("format") === "compare" &&
                    !sessionStorage.getItem("bd-selection-" + current?.id)
                  ) {
                    target.searchParams.set("format", "compare");
                    for (const k of [
                      "longueur",
                      "largeur",
                      "hauteur",
                      "diametre",
                      "cote",
                    ]) {
                      const n = q.get(k);
                      if (n && /^\d{1,4}(\.\d)?$/.test(n))
                        target.searchParams.set(k, n);
                    }
                  }
                  if (
                    [
                      "#collections",
                      "#matieres",
                      "#materiaux",
                      "#livraison",
                      "#chez-nos-clients",
                      "#etapes",
                      "#guides",
                      "#faq",
                      "#projet",
                    ].includes(location.hash)
                  )
                    target.hash = location.hash;
                  if (current && !e.ctrlKey && !e.metaKey && !e.shiftKey)
                    transferForm(target.pathname, current.id);
                  e.currentTarget.href = target.href;
                }}
              >
                {languageNames[l]}
              </a>
            ) : (
              <span key={l} lang={l} aria-disabled="true">
                {languageNames[l]}
              </span>
            );
          })}
        </div>
      </details>
      <button
        className="nav-toggle"
        ref={menu}
        aria-expanded={open}
        aria-controls="navigation"
        aria-label={open ? t.close : t.open}
        onClick={() => set(!open)}
      >
        <UiIcon kind={open ? "close" : "menu"} />
      </button>
      <nav
        id="navigation"
        aria-label={t.menu}
        className={open ? "nav open" : "nav"}
      >
        {(["coffee", "collection", "workshop", "project"] as const).map(
          (id) => (
            <a
              key={id}
              href={paths[lang][id]}
              aria-current={pathname === paths[lang][id] ? "page" : undefined}
              className={id === "project" ? "btn dark" : undefined}
            >
              {t[id]}
            </a>
          ),
        )}
      </nav>
    </div>
  );
}
