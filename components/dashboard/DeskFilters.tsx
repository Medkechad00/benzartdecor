"use client";

import { useState, type ReactNode } from "react";
import { Search, SlidersHorizontal } from "lucide-react";

/** Search field shared by every list screen. */
export function DeskSearch({ value, label = "Nom, téléphone ou référence" }: { value?: string; label?: string }) {
  return <label className="deskSearch">
    <span className="deskScreenReader">{label}</span>
    <Search size={17} aria-hidden="true" />
    <input name="q" type="search" placeholder={label} defaultValue={value} enterKeyHint="search" />
  </label>;
}

/** Inline on tablet and desktop; folded behind one button on phones. */
export function DeskFilters({ children, applied = 0 }: { children: ReactNode; applied?: number }) {
  const [open, setOpen] = useState(applied > 0);
  return <div className="deskFilterGroup" data-expanded={open}>
    <button type="button" className="btn light deskFilterToggle" aria-expanded={open} aria-controls="desk-filters"
      onClick={() => setOpen(!open)}><SlidersHorizontal size={17} aria-hidden="true" /> Filtres{applied > 0 && ` · ${applied}`}</button>
    <div id="desk-filters" className="deskFilterFields">{children}</div>
  </div>;
}
