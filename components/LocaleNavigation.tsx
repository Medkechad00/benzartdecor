"use client";
import { PublicLink } from "./PublicLink";

import { transferForm } from "@/lib/form-navigation";
import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { ReviewChevron, UiIcon } from "./BrandIcons";
import {
  languages,
  languageNames,
  type Language,
  type Links,
  paths,
} from "@/lib/languages";
import labels from "@/lib/nav-copy.json";
import reviewCopy from "@/lib/component-review-copy.json";
import { SplitAction } from "./component-review/Preview";
import { ReviewMenu } from "./component-review/ReviewMenu";
export type RouteEntry = { id: string; links: Links; version?: number };
const Routes = createContext<RouteEntry[]>([]);
export const RoutesProvider = Routes.Provider;
export function useRoutes() {
  return useContext(Routes);
}
export function LocaleNavigation({
  lang,
  componentReview = false,
  reviewBrand,
  reviewContacts,
}: {
  lang: Language;
  componentReview?: boolean;
  reviewBrand?: ReactNode;
  reviewContacts?: ReactNode;
}) {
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
  const onEscape = (e: React.KeyboardEvent) => {
    if (e.key !== "Escape") return;
    if (chooser.current?.open) {
      chooser.current.open = false;
      chooser.current.querySelector("summary")?.focus();
    } else if (open) {
      set(false);
      menu.current?.focus();
    }
  };
  const languageControl = (inMenu = false) => (
    <details className="langMenu" ref={inMenu ? undefined : chooser}>
      <summary aria-label={t.language + " · " + languageNames[lang]}>
        {languageNames[lang]}{" "}
        {componentReview ? <ReviewChevron /> : <UiIcon kind="disclose" />}
      </summary>
      <div>
        {languages.map((l) => {
          const href = current?.links[l];
          return href ? (
            <PublicLink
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
            </PublicLink>
          ) : (
            <span key={l} lang={l} aria-disabled="true">
              {languageNames[l]}
            </span>
          );
        })}
      </div>
    </details>
  );
  const menuControl = (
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
  );
  if (componentReview) {
    const p = paths[lang];
    const content = reviewCopy[lang];
    const links = (
      ["collection", "coffee", "workshop", "project"] as const
    ).map((id) => ({
      href: p[id],
      label: id === "workshop" ? content.workshop : t[id],
      current: pathname === p[id] || pathname.startsWith(p[id]),
    }));
    return (
      <div className="headControls" onKeyDown={onEscape}>
        <nav id="navigation" aria-label={t.menu} className="nav">
          {links.slice(0, 3).map(({ href, label, current }) => (
            <PublicLink
              href={href}
              key={href}
              aria-current={
                current ? (pathname === href ? "page" : "true") : undefined
              }
            >
              {label}
            </PublicLink>
          ))}
        </nav>
        <div className="reviewHeaderActions">
          {languageControl()}
          <SplitAction
            className="reviewHeaderContact"
            lang={lang}
            href={p.contact}
          >
            {reviewCopy[lang].contactAction}
          </SplitAction>
          <ReviewMenu
            lang={lang}
            links={links}
            labels={{
              open: content.menuLabel,
              close: content.closeLabel,
              navigation: t.menu,
            }}
            brand={reviewBrand}
            language={languageControl(true)}
            contacts={reviewContacts}
          />
        </div>
      </div>
    );
  }
  return (
    <div className="headControls" onKeyDown={onEscape}>
      {languageControl()}
      {menuControl}
      <nav
        id="navigation"
        aria-label={t.menu}
        className={open ? "nav open" : "nav"}
      >
        {(["coffee", "collection", "workshop", "project"] as const).map(
          (id) => (
            <PublicLink
              key={id}
              href={paths[lang][id]}
              aria-current={pathname === paths[lang][id] ? "page" : undefined}
              className={id === "project" ? "btn dark" : undefined}
            >
              {t[id]}
            </PublicLink>
          ),
        )}
      </nav>
    </div>
  );
}
