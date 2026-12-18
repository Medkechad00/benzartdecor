"use client";

import { useEffect, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { WorkshopPhoto } from "@/components/dashboard/WorkshopPhoto";
import type { DisplaySlot } from "@/lib/catalogue-display";
import type { Photo } from "@/lib/domain";
import { saveDisplay } from "./actions";

type Card = { id: string; name: string; photo?: Photo };
type Mutation = { ids: string[] | null } | { photo: { modelId: string; path: string } | null };

function useDisplaySave(slot: DisplaySlot, initialVersion: number) {
  const [ready, setReady] = useState(false);
  const [version, setVersion] = useState(initialVersion);
  const [result, setResult] = useState<{ text: string; error?: true }>();
  const [pending, start] = useTransition();
  useEffect(() => { setReady(true); }, []);
  function persist(value: Mutation, onSuccess?: () => void) {
    setResult(undefined);
    start(async () => {
      try {
        const response = await saveDisplay({ slot, version, ...value });
        if ("error" in response && response.error) { setResult({ text: response.error, error: true }); return; }
        if (response.version === undefined) return;
        setVersion(response.version);
        onSuccess?.();
        setResult({ text: "Réglage enregistré." });
      } catch {
        setResult({ text: "Le réglage n’a pas été enregistré. Rechargez la page avant de réessayer.", error: true });
      }
    });
  }
  return { persist, disabled: !ready || pending, result, clear: () => setResult(undefined) };
}

function Notice({ result }: { result?: { text: string; error?: true } }) {
  return <p className={result ? "displayNotice" : undefined} role={result?.error ? "alert" : "status"}>{result?.text}</p>;
}

export function RankedModels({ slot, label, models, ids, version, automatic, unavailable = {} }: {
  slot: "home" | "dining-order" | "coffee-order"; label: string; models: Card[]; ids: string[];
  version: number; automatic: boolean; unavailable?: Record<string, string>;
}) {
  const isHome = slot === "home";
  const [selection, setSelection] = useState(ids);
  const [auto, setAuto] = useState(automatic);
  const [candidate, setCandidate] = useState("");
  const save = useDisplaySave(slot, version);
  const byId = new Map(models.map((model) => [model.id, model]));
  const remaining = models.filter((model) => !selection.includes(model.id));
  const edit = (value: string[]) => { setSelection(value); save.clear(); };
  const move = (from: number, offset: number) => {
    const to = from + offset;
    const next = [...selection];
    [next[from], next[to]] = [next[to], next[from]];
    edit(next);
  };
  return <form aria-label={label} className="displayForm" onSubmit={(event) => {
    event.preventDefault();
    save.persist(isHome && auto ? nullOrder : { ids: selection }, () => { if (!isHome) setAuto(false); });
  }}>
    <fieldset className="displayFields" disabled={save.disabled}>
      {isHome && <fieldset className="displayModes">
        <legend>Mode de sélection</legend>
        <label><input type="radio" name="home-display" checked={auto} onChange={() => { setAuto(true); save.clear(); }} /> Automatique</label>
        <label><input type="radio" name="home-display" checked={!auto} onChange={() => { setAuto(false); save.clear(); }} /> Manuelle</label>
      </fieldset>}
      {!isHome && <p className="displayAside">{auto ? "Ordre automatique" : "Ordre personnalisé"}</p>}
      {isHome && auto && <p>L’accueil utilise la sélection automatique actuelle.</p>}
      {(!isHome || !auto) && <>
        {isHome && <div className="displayPicker">
          <label>Modèle à ajouter
            <select value={candidate} onChange={(event) => setCandidate(event.target.value)} disabled={selection.length >= 6}>
              <option value="">Choisir un modèle publié</option>
              {remaining.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <button type="button" className="btn light" disabled={!candidate || selection.length >= 6}
            onClick={() => { edit([...selection, candidate]); setCandidate(""); }}>Ajouter</button>
        </div>}
        {isHome && <p className="displayAside">{selection.length} / 6 · Une sélection manuelle vide masque cette section de l’accueil.</p>}
        {!isHome && !selection.length && <p>Aucun modèle publié dans cette collection.</p>}
        <ol className="displayRanks">
          {selection.map((id, index) => {
            const model = byId.get(id);
            const name = model?.name ?? unavailable[id] ?? "Modèle indisponible";
            return <li key={id} data-model={id}>
              <span className="displayPosition">{index + 1}</span>
              <span className="displayThumbnail"><WorkshopPhoto path={model?.photo?.path} alt="" lazy publicPhoto /></span>
              <div className="displayModelName">{name}{!model && <small>Indisponible sur le site</small>}</div>
              <div className="displayMove">
                <button type="button" aria-label={`Monter ${name}`} disabled={!index} onClick={() => move(index, -1)}><ArrowUp size={17} aria-hidden="true" /></button>
                <button type="button" aria-label={`Descendre ${name}`} disabled={index === selection.length - 1} onClick={() => move(index, 1)}><ArrowDown size={17} aria-hidden="true" /></button>
                {isHome && <button type="button" aria-label={`Retirer ${name}`} onClick={() => edit(selection.filter((item) => item !== id))}><X size={17} aria-hidden="true" /></button>}
              </div>
            </li>;
          })}
        </ol>
      </>}
      <div className="deskActions">
        <button className="btn yellow">{isHome ? "Enregistrer la sélection" : "Enregistrer l’ordre"}</button>
        {!isHome && !auto && <button type="button" className="quiet" onClick={() => save.persist(nullOrder, () => {
          setAuto(true); setSelection(models.map((model) => model.id));
        })}>Rétablir l’ordre automatique</button>}
      </div>
    </fieldset>
    <Notice result={save.result} />
  </form>;
}

const nullOrder = { ids: null };
const photoKey = (modelId: string, path: string) => `${modelId}:${path}`;

export function CollectionPhoto({ slot, label, models, preference, visible }: {
  slot: "dining-photo" | "coffee-photo"; label: string;
  models: { id: string; name: string; images: Photo[] }[];
  preference: { version: number; photo_model_id: string | null; photo_path: string | null };
  visible: boolean;
}) {
  const initial = visible && preference.photo_model_id && preference.photo_path
    ? photoKey(preference.photo_model_id, preference.photo_path) : "";
  const [value, setValue] = useState(initial);
  const [unavailable, setUnavailable] = useState(Boolean(preference.photo_path && !visible));
  const save = useDisplaySave(slot, preference.version);
  const photos = models.flatMap((model) => model.images.map((image) => ({ modelId: model.id, image })));
  const chosen = photos.find(({ modelId, image }) => photoKey(modelId, image.path) === value);
  return <form className="displayForm" aria-label={`Photo · ${label}`} onSubmit={(event) => {
    event.preventDefault();
    save.persist({ photo: chosen ? { modelId: chosen.modelId, path: chosen.image.path } : null }, () => setUnavailable(false));
  }}>
    <fieldset className="displayFields" disabled={save.disabled}>
      {unavailable && <p>La photo enregistrée est indisponible. L’accueil utilise le repli automatique.</p>}
      <label>Photo publique
        <select value={value} onChange={(event) => { setValue(event.target.value); save.clear(); }}>
          <option value="">Choix automatique</option>
          {models.filter((model) => model.images.length).map((model) => <optgroup key={model.id} label={model.name}>
            {model.images.map((image, index) => <option key={image.path} value={photoKey(model.id, image.path)}>
              {index + 1} · {image.alt || image.path}
            </option>)}
          </optgroup>)}
        </select>
      </label>
      {chosen && <div className="displayPhoto"><WorkshopPhoto path={chosen.image.path} alt={chosen.image.alt} publicPhoto /></div>}
      <button className="btn yellow">Enregistrer la photo</button>
    </fieldset>
    <Notice result={save.result} />
  </form>;
}
