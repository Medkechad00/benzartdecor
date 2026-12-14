"use client";
import { PublicLink } from "../PublicLink";


import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import type { Language } from "@/lib/languages";
import "./menu.css";

const compactMenu = "(max-width: 940px)";

type MenuLink = {
  href: string;
  label: string;
  current?: boolean;
};

function MenuIcon() {
  return (
    <svg
      className="reviewMenuIcon"
      width="26"
      height="26"
      viewBox="0 0 26 26"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4 7.5h17l-1.8 2H4z" />
      <path d="M6 15.5h17l-1.8 2H6z" />
    </svg>
  );
}

export function ReviewMenu({
  lang,
  links,
  labels,
  brand,
  language,
  contacts,
}: {
  lang: Language;
  links: MenuLink[];
  labels: { open: string; close: string; navigation: string };
  brand: ReactNode;
  language: ReactNode;
  contacts: ReactNode;
}) {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const transitionVersion = useRef(0);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const compact = window.matchMedia(compactMenu);
    const onChange = () => {
      if (!compact.matches && dialogRef.current?.open)
        dialogRef.current.close();
    };
    compact.addEventListener("change", onChange);
    return () => {
      compact.removeEventListener("change", onChange);
      transitionVersion.current++;
    };
  }, []);

  function openMenu() {
    const dialog = dialogRef.current;
    const panel = panelRef.current;
    if (!dialog || !panel) return;
    transitionVersion.current++;
    if (!dialog.open) {
      dialog.showModal();
      panel.scrollTop = 0;
      panel.getBoundingClientRect();
      setOpen(true);
      closeRef.current?.focus({ preventScroll: true });
    }
    panel.dataset.expanded = "true";
    setExpanded(true);
  }

  function closeMenu() {
    const dialog = dialogRef.current;
    const panel = panelRef.current;
    if (!dialog?.open || !panel || panel.dataset.expanded !== "true") return;
    const version = ++transitionVersion.current;
    delete panel.dataset.expanded;
    setExpanded(false);
    panel.getBoundingClientRect();
    const [slide] = panel.getAnimations();
    if (!slide) dialog.close();
    else {
      void slide.finished.then(
        () => {
          if (version === transitionVersion.current && dialog.open)
            dialog.close();
        },
        () => {
          if (version === transitionVersion.current && dialog.open)
            dialog.close();
        },
      );
    }
  }

  function restoreFocus() {
    if (dialogRef.current?.open) return;
    transitionVersion.current++;
    if (panelRef.current) delete panelRef.current.dataset.expanded;
    setOpen(false);
    setExpanded(false);
    const trigger = triggerRef.current;
    if (trigger?.getClientRects().length)
      trigger.focus({ preventScroll: true });
  }

  function keepFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const dialog = event.currentTarget;
    const tabbable = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        "a[href], button:not(:disabled), summary, [tabindex]",
      ),
    ).filter((element) => {
      const closedDetails = element.closest("details:not([open])");
      return (
        element.tabIndex >= 0 &&
        element.getClientRects().length > 0 &&
        getComputedStyle(element).visibility !== "hidden" &&
        (!closedDetails || element === closedDetails.querySelector("summary"))
      );
    });
    const first = tabbable.at(0);
    const last = tabbable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  function closeOnNavigation(event: MouseEvent<HTMLDialogElement>) {
    if (
      (event.defaultPrevented && !(event.target instanceof Element && event.target.closest("a[data-benzart-client-link]"))) ||
      event.button !== 0 ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      !(event.target instanceof Element)
    )
      return;
    const link = event.target.closest("a[href]");
    if (
      link instanceof HTMLAnchorElement &&
      (!link.target || link.target === "_self") &&
      link.origin === window.location.origin
    )
      event.currentTarget.close();
  }

  return (
    <>
      <button
        type="button"
        className="nav-toggle reviewMenuToggle"
        ref={triggerRef}
        aria-label={labels.open}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={id}
        onClick={openMenu}
      >
        <MenuIcon />
      </button>
      <dialog
        className="reviewMenuDialog"
        ref={dialogRef}
        id={id}
        dir={lang === "ar" ? "rtl" : "ltr"}
        aria-label={labels.navigation}
        onCancel={(event) => {
          event.preventDefault();
          closeMenu();
        }}
        onClose={restoreFocus}
        onClick={closeOnNavigation}
        onKeyDown={keepFocus}
      >
        <button
          type="button"
          className="nav-toggle reviewMenuToggle reviewMenuClose"
          ref={closeRef}
          aria-label={expanded ? labels.close : labels.open}
          data-expanded={expanded}
          onClick={expanded ? closeMenu : openMenu}
        >
          <MenuIcon />
        </button>
        <div className="reviewMenuPanel" ref={panelRef}>
          <header className="mast reviewMenuHeader">
            <div className="wrap">
              {brand}
              <div className="reviewHeaderActions">{language}</div>
            </div>
          </header>
          <div className="wrap reviewMenuBody">
            <nav className="reviewMenuLinks" aria-label={labels.navigation}>
              {links.map(({ href, label, current }) => (
                <PublicLink
                  key={href}
                  href={href}
                  aria-current={current ? "page" : undefined}
                >
                  {label}
                </PublicLink>
              ))}
            </nav>
            <div className="reviewMenuContacts">{contacts}</div>
          </div>
        </div>
      </dialog>
    </>
  );
}
