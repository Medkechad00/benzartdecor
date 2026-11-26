"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Ruler } from "lucide-react";
import {
  dimensions,
  estimate,
  fields,
  dimText,
  range,
  modelPath,
  type Model,
  type Dims,
  type Snapshot,
  type Selection,
} from "@/lib/domain";
import { post } from "@/lib/web";
import { InquiryForm } from "./InquiryForm";
import { WhatsApp } from "./PublicClient";
export function Product({
  m,
  initial,
  duo,
  phone,
  preview = false,
}: {
  m: Model;
  initial: Snapshot;
  duo: Model | null;
  phone: string | null;
  preview?: boolean;
}) {
  const c = m.config,
    defaults = { id: m.id, dims: c.reference, finish: c.finish, duo: false };
  const [sel, set] = useState<Selection>(defaults),
    [photo, setPhoto] = useState(0),
    [refresh, bump] = useState(0),
    [error, setError] = useState(""),
    [open, setOpen] = useState(false);
  const [result, put] = useState({
    snapshot: initial,
    token: "",
    forKey: JSON.stringify(defaults),
  });
  const active = JSON.stringify(sel);
  const ready = preview || result.forKey === active;
  const snapshot = preview ? estimate(m, sel, false, duo) : result.snapshot;
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("bd-selection-" + m.id);
      if (saved) {
        const v = JSON.parse(saved);
        if (v.version === m.version) set(v.sel);
      }
    } catch {}
  }, [m.id, m.version]);
  useEffect(() => {
    if (preview) return;
    let current = true;
    const timer = setTimeout(async () => {
      try {
        const r = await post<{ snapshot: Snapshot; token: string }>(
          "estimation",
          JSON.parse(active),
        );
        if (current) {
          put({ ...r, forKey: active });
          setError("");
        }
      } catch (e) {
        if (current) setError((e as Error).message);
      }
    }, 160);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [active, refresh, preview]);
  function change(s: Selection) {
    set(s);
    setOpen(false);
    sessionStorage.setItem(
      "bd-selection-" + m.id,
      JSON.stringify({ version: m.version, sel: s }),
    );
  }
  const source = (i: number) =>
    preview
      ? "/api/admin/media/?path=" + c.images[i].path
      : "/media/" + c.images[i].path;
  const gallery = c.images[photo];
  return (
    <div className="productGrid">
      <div>
        {gallery && (
          <>
            <div className="productPhoto">
              <Image
                src={source(photo)}
                alt={gallery.alt}
                fill
                sizes="(max-width:760px) 100vw,55vw"
                preload
                unoptimized={preview}
              />
            </div>
            <div className="photoCaption">
              Réalisation photographiée · {gallery.finish}
            </div>
            {c.images.length > 1 && (
              <div className="thumbs">
                {c.images.map((im, i) => (
                  <button
                    type="button"
                    key={im.path}
                    onClick={() => setPhoto(i)}
                    aria-label={"Afficher la photo " + (i + 1)}
                    aria-pressed={photo === i}
                  >
                    <Image
                      src={source(i)}
                      alt={im.alt}
                      width={74}
                      height={74}
                      unoptimized={preview}
                    />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <div className="productInfo">
        <p className="eyebrow">
          {c.wood} ·{" "}
          {m.category === "tables-basses" ? "Table basse" : "Table à manger"}
        </p>
        <h1>{m.name}</h1>
        <p>{c.description}</p>
        <div className="customize">
          <h2>Personnaliser ma table</h2>
          <div className="measureGrid">
            {fields[c.shape].map((k) => (
              <label key={k}>
                {dimensions[k]} (cm)
                <input
                  type="number"
                  min="0.1"
                  max="1500"
                  step="0.1"
                  value={sel.dims[k] ?? ""}
                  onChange={(e) => {
                    const dims: Dims = { ...sel.dims };
                    if (e.target.value === "") delete dims[k];
                    else dims[k] = Number(e.target.value);
                    change({ ...sel, dims });
                  }}
                />
              </label>
            ))}
          </div>
          <a
            className="guideLink"
            href="/guides/dimensions-table-a-manger/"
            onClick={() =>
              sessionStorage.setItem(
                "bd-guide",
                JSON.stringify({ path: modelPath(m), name: m.name }),
              )
            }
          >
            <Ruler size={16} /> M’aider à choisir le format
          </a>
          <label>
            Finition
            <select
              value={sel.finish}
              onChange={(e) => {
                const f = e.target.value;
                change({ ...sel, finish: f });
                const idx = c.images.findIndex((im) => im.finish === f);
                setPhoto(idx < 0 ? 0 : idx);
              }}
            >
              {c.finishes.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </label>
          {duo && (
            <div className="duoChoice">
              <label>
                <input
                  type="checkbox"
                  checked={sel.duo}
                  onChange={(e) => change({ ...sel, duo: e.target.checked })}
                />
                Demander le prix du duo
              </label>
              <a href={modelPath(duo)}>Voir la pièce assortie · {duo.name} ↗</a>
            </div>
          )}
        </div>
        <div className="estimate" aria-live="polite">
          <small>Votre estimation · hors livraison</small>
          <strong>{ready ? range(snapshot.price) : "Calcul en cours…"}</strong>
          {ready && (
            <>
              <span>
                {Object.keys(sel.dims).length
                  ? dimText(sel.dims)
                  : "Dimensions à préciser"}{" "}
                · {sel.finish}
              </span>
              {!snapshot.price && (
                <p>
                  Repère photographié · {dimText(c.reference)}, {c.finish} ·{" "}
                  {range(snapshot.reference.price)}
                </p>
              )}
              {(snapshot.price?.demo || snapshot.reference.price?.demo) && (
                <small>Tarif de démonstration</small>
              )}
            </>
          )}
        </div>
        {error && (
          <p className="error" role="alert">
            {error}{" "}
            <button onClick={() => bump((v) => v + 1)}>Réessayer</button>
          </p>
        )}
        {!preview &&
          (open ? (
            <InquiryForm
              channel="catalogue"
              token={ready && !error ? result.token : ""}
              onChanged={() => {
                put((r) => ({ ...r, token: "" }));
                bump((v) => v + 1);
              }}
            />
          ) : (
            <button
              className="btn dark full"
              disabled={!ready || !result.token || !!error}
              onClick={() => setOpen(true)}
            >
              Préparer ma demande <ArrowUpRight size={17} />
            </button>
          ))}
        {!preview && (
          <WhatsApp
            phone={phone}
            message={
              "Bonjour, je souhaite discuter du modèle " +
              m.name +
              " (" +
              (Object.keys(sel.dims).length
                ? dimText(sel.dims)
                : "dimensions à préciser") +
              ", " +
              sel.finish +
              ")."
            }
          >
            Discuter sur WhatsApp
          </WhatsApp>
        )}
      </div>
    </div>
  );
}
