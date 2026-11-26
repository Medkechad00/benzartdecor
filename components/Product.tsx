"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { ArrowUpRight, Ruler } from "lucide-react";
import {
  dimensions,
  dimensionGuides,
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
import { mobilePhotoWidths } from "@/lib/product-photo";
import { WhatsApp } from "./PublicClient";
const InquiryForm = dynamic(() => import("./InquiryForm").then((mod) => mod.InquiryForm));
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
        if (v.version === m.version) set({ ...v.sel, duo: !!duo && v.sel.duo });
      }
    } catch {}
  }, [m.id, m.version, duo]);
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
      <div className={c.images.length > 1 ? "productGallery multiple" : "productGallery"}>
        {gallery && (
          <>
            <div className="productPhoto">
              <picture>
                {!preview && (
                  <source
                    type="image/avif"
                    media="(max-width: 760px)"
                    sizes="calc(100vw - 2 * clamp(20px, 4.8vw, 80px))"
                    srcSet={mobilePhotoWidths.map((w) => source(photo) + "?mobile=" + w + " " + w + "w").join(", ")}
                  />
                )}
                <Image
                  src={source(photo)}
                  alt={gallery.alt}
                  fill
                  sizes="(max-width:760px) 100vw, 50vw"
                  loading="eager"
                  fetchPriority="high"
                  unoptimized={preview}
                />
              </picture>
            </div>
            <div className="photoCaption">
              {c.images.length > 1 && <span>{photo + 1} / {c.images.length} · </span>}
              Réalisation photographiée · {gallery.finish}
            </div>
            {c.images.length > 1 && (
              <div className="thumbs" role="group" aria-label="Vues de la réalisation">
                {c.images.map((im, i) => (
                  <button
                    type="button"
                    key={im.path}
                    onClick={() => setPhoto(i)}
                    aria-label={`Afficher la photo ${i + 1} · ${im.alt}`}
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
            href={dimensionGuides[m.category]}
            onClick={() => {
              if (preview) sessionStorage.removeItem("bd-guide");
              else sessionStorage.setItem(
                "bd-guide",
                JSON.stringify({ path: modelPath(m), name: m.name }),
              );
            }}
          >
            <Ruler size={16} /> Guide des dimensions · {m.category === "tables-basses" ? "table basse" : "table à manger"}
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
