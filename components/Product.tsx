"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { ArrowUpRight, Ruler } from "lucide-react";
import {
  estimate,
  fields,
  type Model,
  type Dims,
  type Snapshot,
  type Selection,
} from "@/lib/domain";
import { readFormState, forgetForm, rememberForm } from "@/lib/form-navigation";
import { post, track } from "@/lib/web";
import {
  paths,
  tablePath,
  guideId,
  translationReady,
  type Language,
} from "@/lib/languages";
import {
  words,
  priceText,
  photoAlt,
  finishName,
  measurements,
} from "@/lib/words";
import { mobilePhotoWidths } from "@/lib/product-photo";
import { WhatsApp } from "./PublicClient";
const InquiryForm = dynamic(() =>
  import("./InquiryForm").then((mod) => mod.InquiryForm),
);
export function Product({
  m,
  initial,
  duo,
  phone,
  preview = false,
  lang = "fr",
}: {
  m: Model;
  initial: Snapshot;
  duo: Model | null;
  phone: string | null;
  preview?: boolean;
  lang?: Language;
}) {
  const t = words[lang];
  const priceBox = useRef<HTMLDivElement>(null);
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
      if (!preview && readFormState(m.id)) setOpen(true);
      const query = new URLSearchParams(location.search);
      if (query.has("format")) {
        const dims = Object.fromEntries(
          fields[c.shape].map((k) => [k, Number(query.get(k))]),
        );
        if (
          Object.values(dims).every(
            (n) => n > 0 && n <= 1500 && Number.isInteger(n * 10),
          )
        ) {
          const selected = { ...defaults, dims };
          set(selected);
          sessionStorage.setItem(
            "bd-selection-" + m.id,
            JSON.stringify({ version: m.version, sel: selected }),
          );
          return;
        }
      }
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
  useEffect(() => {
    if (preview || !ready || !result.token || !priceBox.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      track("estimate_view", m.category, m.slug, lang);
      observer.disconnect();
    });
    observer.observe(priceBox.current);
    return () => observer.disconnect();
  }, [preview, ready, result.token, m.category, m.slug, lang]);
  function change(s: Selection) {
    set(s);
    setOpen(false);
    forgetForm();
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
      <div
        className={
          c.images.length > 1 ? "productGallery multiple" : "productGallery"
        }
      >
        {gallery && (
          <>
            <div className="productPhoto">
              <picture>
                {!preview && (
                  <source
                    type="image/avif"
                    media="(max-width: 760px)"
                    sizes="calc(100vw - 2 * clamp(20px, 4.8vw, 80px))"
                    srcSet={mobilePhotoWidths
                      .map(
                        (w) => source(photo) + "?mobile=" + w + " " + w + "w",
                      )
                      .join(", ")}
                  />
                )}
                <Image
                  src={source(photo)}
                  alt={photoAlt(m, photo, lang)}
                  fill
                  sizes="(max-width:760px) 100vw, 50vw"
                  loading="eager"
                  fetchPriority="high"
                  unoptimized={preview}
                />
              </picture>
            </div>
            <div className="photoCaption">
              {c.images.length > 1 && (
                <span>
                  {photo + 1} / {c.images.length} ·{" "}
                </span>
              )}
              {photoAlt(m, photo, lang)} · {finishName(gallery.finish, lang, m)}
            </div>
            {c.images.length > 1 && (
              <div className="thumbs" role="group" aria-label={t.views}>
                {c.images.map((im, i) => (
                  <button
                    type="button"
                    key={im.path}
                    onClick={() => setPhoto(i)}
                    aria-label={`${t.show} ${i + 1} · ${photoAlt(m, i, lang)}`}
                    aria-pressed={photo === i}
                  >
                    <Image
                      src={source(i)}
                      alt={photoAlt(m, i, lang)}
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
          {lang === "fr" ? c.wood : c.translations?.[lang]?.wood} ·{" "}
          {m.category === "tables-basses" ? t.coffee : t.dining}
        </p>
        <h1>{m.name}</h1>
        <p>
          {lang === "fr" ? c.description : c.translations?.[lang]?.description}
        </p>
        <div className="customize">
          <h2>{t.configure}</h2>
          <p>{t.measure}</p>
          <div className="measureGrid">
            {fields[c.shape].map((k) => (
              <label key={k}>
                {t.dimensions[k]} ({t.cm})
                <input
                  dir="ltr"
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
            href={paths[lang][guideId(m.category)]}
            onClick={() => {
              if (preview) sessionStorage.removeItem("bd-guide");
              else
                sessionStorage.setItem(
                  "bd-guide",
                  JSON.stringify({
                    id: m.id,
                    path: tablePath(m, lang),
                    name: m.name,
                  }),
                );
            }}
          >
            <Ruler size={16} />{" "}
            {m.category === "tables-basses" ? t.guideLow : t.guide}
          </a>
          <label>
            {t.finish}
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
                <option key={f} value={f}>
                  {finishName(f, lang, m)}
                </option>
              ))}
            </select>
          </label>
          {duo && (
            <div className="duoChoice">
              <p>
                {m.name} ·{" "}
                {lang === "fr"
                  ? "table seule"
                  : lang === "ar"
                    ? "طاولة منفردة"
                    : "single table"}
              </p>
              <label>
                <input
                  type="checkbox"
                  checked={sel.duo}
                  onChange={(e) => change({ ...sel, duo: e.target.checked })}
                />
                {t.duo}
              </label>
              {translationReady(duo, lang) && (
                <a href={tablePath(duo, lang)}>
                  {t.partner} · {duo.name}
                  {lang === "fr" ? " seule" : ""} ↗
                </a>
              )}
            </div>
          )}
        </div>
        <div className="estimate" aria-live="polite" ref={priceBox}>
          <small>
            {t.estimate} · {t.excluded}
          </small>
          <strong>{ready ? priceText(snapshot.price, lang) : t.pending}</strong>
          <p>{t.pdf}</p>
          {ready && (
            <>
              <span>
                {Object.keys(sel.dims).length
                  ? measurements(sel.dims, lang)
                  : t.dimsMissing}{" "}
                · {finishName(sel.finish, lang, m)}
              </span>
              {!snapshot.price && snapshot.reference.price && (
                <p>
                  {t.ref} · {measurements(c.reference, lang)},{" "}
                  {finishName(c.finish, lang, m)} ·{" "}
                  {priceText(snapshot.reference.price, lang)}
                </p>
              )}
              {(snapshot.price?.demo || snapshot.reference.price?.demo) && (
                <small>{t.demo}</small>
              )}
            </>
          )}
        </div>
        {error && (
          <p className="error" role="alert">
            {lang === "fr" ? error : t.estimateError}{" "}
            <button onClick={() => bump((v) => v + 1)}>{t.retry}</button>
          </p>
        )}
        {!preview &&
          (open ? (
            <InquiryForm
              channel="catalogue"
              lang={lang}
              model={m}
              phone={phone}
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
              onClick={() => {
                rememberForm(m.id, "");
                setOpen(true);
              }}
            >
              {t.ask} <ArrowUpRight size={17} />
            </button>
          ))}
        {!preview && (phone || lang === "fr") && (
          <WhatsApp
            phone={phone}
            lang={lang}
            model={m.slug}
            category={m.category}
            message={
              t.discuss +
              " " +
              m.name +
              " (" +
              (Object.keys(sel.dims).length
                ? measurements(sel.dims, lang)
                : t.dimsMissing) +
              ", " +
              finishName(sel.finish, lang, m) +
              ")."
            }
          >
            {t.chat}
          </WhatsApp>
        )}
      </div>
    </div>
  );
}
