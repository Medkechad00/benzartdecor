"use client";

import { useActionState } from "react";
import type { Database } from "@/lib/database";
import { saveGuidePlacements, saveGuidePosition } from "./actions";

export function GuidePosition({ id, position, title }: { id: string; position: number; title: string }) {
  const [state, action, pending] = useActionState(saveGuidePosition, {});
  return <form action={action} className="guideRank">
    <input type="hidden" name="id" value={id} />
    <label>Rang<input name="position" type="number" min={0} max={9999} defaultValue={position} required aria-label={`Rang · ${title}`} /></label>
    <button className="btn light" disabled={pending} aria-label={`Enregistrer le rang · ${title}`}>Enregistrer</button>
    {(state.error || state.message) && <p role={state.error ? "alert" : "status"}>{state.error || state.message}</p>}
  </form>;
}

const slots = [
  ["home_first", "Accueil · premier guide"], ["home_second", "Accueil · deuxième guide"],
  ["dining", "Collection · Tables à manger"], ["coffee", "Collection · Tables basses"],
] as const;

export function GuidePlacements({ placement, options }: {
  placement: Database["public"]["Tables"]["guide_placements"]["Row"];
  options: { id: string; title: string }[];
}) {
  const [state, action, pending] = useActionState(saveGuidePlacements, {});
  return <form action={action} className="formstack">
    <input type="hidden" name="version" value={state.version ?? placement.version} />
    {slots.map(([key, label]) => <label key={key}>{label}
      <select name={key} defaultValue={placement[key] ?? ""}>
        <option value="">Aucun guide</option>
        {options.map((option) => <option key={option.id} value={option.id}>{option.title}</option>)}
      </select>
    </label>)}
    <button className="btn dark" disabled={pending}>Enregistrer les emplacements</button>
    {(state.error || state.message) && <p role={state.error ? "alert" : "status"}>{state.error || state.message}</p>}
  </form>;
}
