"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight, BookOpenText, Ellipsis, Images, Inbox,
  LayoutDashboard, MessageSquareQuote, Settings, X,
  Package,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const links = [
  { label: "Bureau", href: "/dashboard/", Icon: LayoutDashboard },
  { label: "Demandes", href: "/dashboard/demandes/", Icon: Inbox },
  { label: "Commandes", href: "/dashboard/commandes/", Icon: Package },
  { label: "Catalogue", href: "/dashboard/catalogue/", Icon: Images },
  { label: "Guides", href: "/dashboard/guides/", Icon: BookOpenText },
  { label: "Témoignages", href: "/dashboard/temoignages/", Icon: MessageSquareQuote },
  { label: "Réglages", href: "/dashboard/reglages/", Icon: Settings },
];

export function WorkshopNav({ brand, logout }: { brand: ReactNode; logout: ReactNode }) {
  const path = usePathname().replace(/\/?$/, "/");
  const page = links.find(({ href }, index) => index > 0 && path.startsWith(href)) ?? links[0];
  const nested = path !== page.href;
  const moreActive = links.slice(3).includes(page);
  const panel = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 761px)");
    const closeOnDesktop = () => { if (desktop.matches) panel.current?.close(); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  function link({ href, label, Icon }: (typeof links)[number]) {
    return <a key={href} href={href} aria-current={href === page.href ? nested ? "location" : "page" : undefined}>
      <Icon size={19} strokeWidth={1.7} aria-hidden="true" /><span>{label}</span>
    </a>;
  }

  const utilities = <div className="deskUtility">
    <a className="deskPublicLink" href="/"><ArrowUpRight size={19} aria-hidden="true" /> Voir le site</a>
    {logout}
  </div>;

  return <>
    <aside className="deskRail">
      <div className="deskRailBrand">{brand}</div>
      <nav className="deskNav" aria-label="Espace atelier">{links.slice(0,3).map(link)}<details><summary>Plus</summary>{links.slice(3).map(link)}</details></nav>
      {utilities}
    </aside>
    <header className="deskMobileHeader">
      {brand}
      <span>Espace atelier</span>
    </header>
    <nav className="deskBottomNav" aria-label="Espace atelier">
      {links.slice(0, 3).map(link)}
      <button ref={trigger} type="button" aria-haspopup="dialog" aria-expanded={open}
        aria-controls="desk-more" aria-current={moreActive ? "location" : undefined} onClick={() => {
          panel.current?.showModal();
          setOpen(true);
        }}>
        <Ellipsis size={21} aria-hidden="true" /><span>Plus</span>
      </button>
    </nav>
    <dialog id="desk-more" ref={panel} className="deskMoreDialog" aria-labelledby="desk-more-title"
      onClose={() => { setOpen(false); trigger.current?.focus(); }}
      onClick={(event) => { if (event.target === event.currentTarget) panel.current?.close(); }}>
      {open && <motion.div className="deskMoreContent"
        initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }} transition={{ duration: .18, ease: "easeOut" }}>
        <header>
          <h2 id="desk-more-title">Espace atelier</h2>
          <button type="button" className="deskIconButton" aria-label="Fermer le menu"
            onClick={() => panel.current?.close()} autoFocus><X size={22} aria-hidden="true" /></button>
        </header>
        <nav aria-label="Autres rubriques de l’atelier">{links.slice(3).map(link)}</nav>
        {utilities}
      </motion.div>}
    </dialog>
  </>;
}
