"use client";

import { useState, type ReactNode } from "react";
import { SlidersHorizontal } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export function DeskFilters({ children, applied = false }: { children: ReactNode; applied?: boolean }) {
  const [open, setOpen] = useState(applied);
  const reduced = useReducedMotion();
  return <div className="deskFilterGroup" data-expanded={open}>
    <button type="button" className="btn light deskFilterToggle" aria-expanded={open} aria-controls="desk-filters"
      onClick={() => setOpen(!open)}><SlidersHorizontal size={18} aria-hidden="true" /> Filtres</button>
    <motion.div id="desk-filters" className="deskFilterFields" initial={false}
      animate={open && !reduced ? { opacity: [0, 1], y: [5, 0] } : { opacity: 1, y: 0 }} transition={{ duration: .18 }}>
      {children}
    </motion.div>
  </div>;
}
