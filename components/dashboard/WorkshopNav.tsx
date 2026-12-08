"use client";

import { usePathname } from "next/navigation";
import { LayoutDashboard, Inbox, Images, BookOpen, MessageSquareQuote, Settings } from "lucide-react";

const links = [
  { label: "Bureau", path: "/dashboard/", Icon: LayoutDashboard },
  { label: "Demandes", path: "/dashboard/demandes/", Icon: Inbox },
  { label: "Catalogue", path: "/dashboard/catalogue/", Icon: Images },
  { label: "Guides", path: "/dashboard/guides/", Icon: BookOpen },
  { label: "Témoignages", path: "/dashboard/temoignages/", Icon: MessageSquareQuote },
  { label: "Réglages", path: "/dashboard/reglages/", Icon: Settings },
];

export function WorkshopNav() {
  const path = usePathname();
  return <nav className="deskNav" aria-label="Espace atelier">
    <p className="deskNavLabel">Espace atelier</p>
    <div className="deskNavLinks">{links.map(({ label, path: href, Icon }, index) => {
      const exact = path.replace(/\/$/, "") === href.replace(/\/$/, "");
      const active = exact || (index > 0 && path.startsWith(href));
      return <a key={href} href={href} data-active={active || undefined} aria-current={exact ? "page" : active ? "location" : undefined}>
        <Icon size={18} aria-hidden="true" />{label}
      </a>;
    })}</div>
  </nav>;
}
