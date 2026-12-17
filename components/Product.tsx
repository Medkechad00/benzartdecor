"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  baseMaterials,
  deliveryDestinations,
  dimsSchema,
  estimate,
  fields,
  type Model,
  type Dims,
  type Snapshot,
  type Selection,
} from "@/lib/domain";
import { readModelSelection, rememberModelSelection } from "@/lib/form-navigation";
import { post, track } from "@/lib/web";
import { paths, tablePath, guideId, translationReady, type Language } from "@/lib/languages";
import { words, priceText, photoAlt, finishName, measurements, namedRoundMeasurements, dimensionLabel } from "@/lib/words";
import { PublicLink } from "./PublicLink";
import { whatsappQuoteUrl, whatsappRequestCopy, autonomousCopy } from "@/lib/whatsapp-quote.mjs";
import { EditorialLink } from "./EditorialLink";
import { useGuideHref } from "./GuideAwareLink";
import { SplitLabel } from "./component-review/Preview";
import { ProductAction } from "./ProductAction";
import { productCopy } from "@/lib/public-request-copy";
import { productDetailCopy } from "@/lib/product-detail-copy";
import { offerCopy, startingOfferLabels, startingOfferText } from "@/lib/starting-offer";

const previewActionNote = {
  fr: "L’envoi est désactivé dans l’aperçu privé.",
  en: "Requests are disabled in the private preview.",
  ar: "إرسال الطلبات معطّل في المعاينة الخاصة.",
};

type EstimateResponse = {
  snapshot: Snapshot;
  token: string;
  deliveryLabels?: Partial<Record<Language, string>>;
};
type EstimateResult = { revision: number } & (EstimateResponse | { failed: true });

export function Product({
  m,
  initial,
  duo,
  phone,
  estimateDeliveryLabel,
  questions,
  story = null,
  moroccoTiming,
  preview = false,
  siteOrigin = "",
  lang = "fr",
}: {
  m: Model;
  initial: Snapshot;
  duo: Model | null;
  phone: string | null;
  estimateDeliveryLabel?: string;
  questions: ReactNode;
  /** "About this table": rendered right after the configuration, before the FAQ. */
  story?: ReactNode;
  moroccoTiming: string;
  preview?: boolean;
  siteOrigin?: string;
  lang?: Language;
}) {
  const t = words[lang], copy = productCopy[lang], detail = productDetailCopy[lang];
  const sizeGuide = useGuideHref(lang, paths[lang][guideId(m.category)]);
  const priceBox = useRef<HTMLDivElement>(null);
  const c = m.config, offer = c.startingOffer, offerWords = offerCopy[lang];
  const defaults = useMemo<Selection>(() => ({
    id: m.id,
    dims: c.reference,
    finish: c.finish,
    duo: false,
    ...(offer ? { baseMaterial: offer.baseMaterial } : {}),
    ...(offer?.deliveryScope ? { deliveryDestination: offer.deliveryScope } : {}),
  }), [m.id, c.reference, c.finish, offer]);
  const [{ sel, revision, invalidFields }, setConfiguration] = useState({
    sel: defaults,
    revision: 0,
    invalidFields: {} as Partial<Record<keyof Dims, boolean>>,
  });
  const [photo, setPhoto] = useState(0);
  const [city, setCity] = useState("");
  const [interactive, setInteractive] = useState(false);
  const [result, put] = useState<EstimateResult>({ snapshot: initial, token: "", revision: 0 });
  const valid = !Object.values(invalidFields).some(Boolean) && fields[c.shape].every(key => sel.dims[key] != null) && dimsSchema.safeParse(sel.dims).success;
  const current = valid && result.revision === revision ? result : undefined;
  const error = !preview && current && "failed" in current;
  const confirmed = current && "snapshot" in current ? current : undefined;
  const snapshot = valid ? (preview ? estimate(m, sel, false, duo) : confirmed?.snapshot) : undefined;
  const token = confirmed?.token ?? "";
  const deliveryLabel = confirmed?.deliveryLabels?.[lang] ?? estimateDeliveryLabel ?? t.excluded;
  const destination = offer?.deliveryScope ? sel.deliveryDestination ?? offer.deliveryScope : undefined;
  const starting = snapshot?.startingPriceCents != null
    ? startingOfferLabels(lang, snapshot.startingPriceCents, snapshot.deliveryDestination) : null;
  const selectedMeasures = Object.keys(sel.dims).length
    ? c.shape === "ronde" && offer?.deliveryScope ? namedRoundMeasurements(sel.dims, lang) : measurements(sel.dims, lang)
    : t.dimsMissing;
  const description = lang === "fr" ? c.description : c.translations?.[lang]?.description;
  const productPath = tablePath(m, lang);
  const actionLabel = {
    fr: "Discuter de mon projet sur WhatsApp",
    en: "Discuss my project on WhatsApp",
    ar: "مناقشة مشروعي عبر واتساب",
  }[lang];

  function correctDimensions() {
    const field = priceBox.current?.closest(".productInfo")?.querySelector<HTMLInputElement>(".measureGrid input:invalid, .measureGrid input[aria-invalid=true]");
    if (field) {
      field.focus({ preventScroll: true });
      field.scrollIntoView({ block: "center", behavior: "instant" });
      field.reportValidity();
    }
  }

  function rememberGuideOrigin() {
    try {
      sessionStorage.setItem("bd-guide", JSON.stringify({ id: m.id, path: productPath, name: m.name }));
    } catch {}
  }

  useEffect(() => {
    setInteractive(true);
    if (preview) return;
    rememberGuideOrigin();
    const query = new URLSearchParams(location.search);
    if (query.has("format")) {
      const dims = Object.fromEntries(fields[c.shape].map((key) => [key, Number(query.get(key))]));
      const validated = dimsSchema.safeParse(dims);
      if (validated.success) {
        const selected = { ...defaults, dims: validated.data };
        setConfiguration({ sel: selected, revision: 1, invalidFields: {} });
        rememberModelSelection(m.version, selected);
        return;
      }
    }
    const saved = readModelSelection(m.id, m.version);
    if (saved && c.finishes.includes(saved.finish) &&
        Object.keys(saved.dims).every((key) => fields[c.shape].some((field) => field === key)) &&
        (!offer?.fixedBase || !saved.baseMaterial || saved.baseMaterial === offer.baseMaterial)) {
      const selected = { ...saved, duo: !!duo && saved.duo };
      const firstView = c.images.findIndex((im) => im.finish === selected.finish);
      setPhoto(Math.max(0, firstView));
      setConfiguration({ sel: selected, revision: 1, invalidFields: {} });
    }
  }, [m.id, m.version, m.name, productPath, c, defaults, duo, offer, preview]);

  useEffect(() => {
    if (preview || !interactive || !valid) return;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const response = await post<EstimateResponse>("estimation", sel);
        if (active) put({ ...response, revision });
      } catch {
        if (active) put({ failed: true, revision });
      }
    }, 160);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [sel, revision, preview, interactive, valid]);

  useEffect(() => {
    if (preview || !token || !priceBox.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      track("estimate_view", m.category, m.slug, lang);
      observer.disconnect();
    });
    observer.observe(priceBox.current);
    return () => observer.disconnect();
  }, [preview, token, m.category, m.slug, lang]);

  function retry() {
    setConfiguration((state) => ({ ...state, revision: state.revision + 1 }));
  }

  function change(selected: Selection, invalid = invalidFields) {
    setConfiguration({ sel: selected, revision: revision + 1, invalidFields: invalid });
    if (preview) return;
    if (!Object.values(invalid).some(Boolean) && dimsSchema.safeParse(selected.dims).success) {
      rememberModelSelection(m.version, selected);
    }
  }

  const source = (i: number) => preview
    ? "/api/admin/media/?path=" + c.images[i].path
    : "/media/" + c.images[i].path;
  const gallery = c.images[photo];
  const fixedFinish = c.finishes.length === 1;
  const fixedBase = offer?.fixedBase;
  const showSizeGuide = !!sizeGuide && !preview;
  const whatsappMessage = t.discuss + " " + m.name + " (" + selectedMeasures + ", " + finishName(sel.finish, lang, m) +
    (offer ? ", " + offerWords.base + " : " + offerWords[sel.baseMaterial ?? offer.baseMaterial] : "") +
    (destination ? ", " + offerWords.destination + " : " + offerWords[destination] : "") + ")." +
    (snapshot
      ? " " + (offer ? startingOfferText(lang, snapshot.startingPriceCents, snapshot.deliveryDestination)
        : t.estimate + " · " + priceText(snapshot.price, lang) + " · " + deliveryLabel) +
        (snapshot.price?.demo ? " · " + t.demo : "")
      : " " + autonomousCopy[lang].noPrice) +
    (snapshot && (offer ? snapshot.startingPriceCents == null : !snapshot.price)
      ? " " + autonomousCopy[lang].noPrice : "") +
    (sel.duo && duo ? " · " + t.duo + " : " + duo.name : "");
  const whatsappHref = !preview && valid ? whatsappQuoteUrl({ phone, message: whatsappMessage,
    city, lang, modelUrl: siteOrigin + productPath }) : null;

  return (
    <div className={preview ? "productDetail productPreview" : "productDetail modelConfiguration"}>
    <div className="productGrid" data-shape={c.shape}>
      <header className="productIdentity">
        <h1><span className="sectionHighlight"><bdi>{m.name}</bdi></span></h1>
      </header>

      {description && <p className="productIntro">{description}</p>}

      {gallery && (
        <figure id="galerie" tabIndex={-1} className={c.images.length > 1 ? "productGallery multiple" : "productGallery"}>
          <div className="productPhoto" data-view={photo + 1}>
            <Image
              src={source(photo)}
              alt={photoAlt(m, photo, lang)}
              fill
              sizes="(max-width: 860px) calc(100vw - 40px), (max-width: 1500px) 53vw, 780px"
              loading="eager"
              fetchPriority={photo === 0 ? "high" : "auto"}
              data-public-critical-image={photo === 0 || undefined}
              unoptimized={preview}
            />
          </div>
          <figcaption className="productViews">
            <div className="photoCaption" aria-live={c.images.length > 1 ? "polite" : undefined}>{photoAlt(m, photo, lang)}</div>
            {c.images.length > 1 && (
              <div className="thumbs" role="group" aria-label={t.views}>
                {c.images.map((im, i) => (
                  <button
                    type="button"
                    key={im.path}
                    disabled={!interactive}
                    onClick={() => setPhoto(i)}
                    aria-label={`${t.show} ${i + 1} · ${photoAlt(m, i, lang)}`}
                    aria-pressed={photo === i}
                  >
                    <Image src={source(i)} alt="" width={54} height={54} unoptimized={preview} />
                  </button>
                ))}
              </div>
            )}
          </figcaption>
        </figure>
      )}

      <div className="productInfo">
        <section className="customize" aria-labelledby="configuration">
          <h2 id="configuration">{t.configure}</h2>
          <div className="measureGrid" data-fields={fields[c.shape].length}>
            {fields[c.shape].map((key) => (
              <label key={key}>
                {dimensionLabel(key, lang)}
                <input
                  dir="ltr"
                  type="number"
                  required
                  min="0.1"
                  max="1500"
                  step="0.1"
                  value={sel.dims[key] ?? ""}
                  disabled={!interactive}
                  aria-invalid={invalidFields[key] || undefined}
                  aria-describedby={invalidFields[key] ? "configuration-measure-error" : undefined}
                  onChange={(event) => {
                    const input = event.currentTarget;
                    const dims: Dims = { ...sel.dims };
                    if (input.value === "") delete dims[key];
                    else dims[key] = input.valueAsNumber;
                    change({ ...sel, dims }, { ...invalidFields, [key]: !input.validity.valid });
                  }}
                />
              </label>
            ))}
          </div>
          <div className="productOptions">
            {!fixedFinish && <label>
              {t.finish}
              <select value={sel.finish} disabled={!interactive} onChange={(event) => {
                const finish = event.target.value;
                change({ ...sel, finish });
                setPhoto(Math.max(0, c.images.findIndex((im) => im.finish === finish)));
              }}>
                {c.finishes.map((finish) => <option key={finish} value={finish}>{finishName(finish, lang, m)}</option>)}
              </select>
            </label>}
            {offer && !fixedBase && <label>
              {offerWords.base}
              <select value={sel.baseMaterial ?? offer.baseMaterial} disabled={!interactive} onChange={(event) => {
                const baseMaterial = baseMaterials.find((option) => option === event.target.value);
                if (baseMaterial) change({ ...sel, baseMaterial });
              }}>
                {baseMaterials.map((material) => <option key={material} value={material}>{offerWords[material]}</option>)}
              </select>
            </label>}
            {destination && <label>
              {offerWords.destination}
              <select value={destination} disabled={!interactive} onChange={(event) => {
                const deliveryDestination = deliveryDestinations.find((option) => option === event.target.value);
                if (deliveryDestination) change({ ...sel, deliveryDestination });
              }}>
                {deliveryDestinations.map((option) => <option key={option} value={option}>{offerWords[option]}</option>)}
              </select>
            </label>}
            {(fixedFinish || fixedBase) && <dl className="productFixed">
              {fixedFinish && <div><dt>{t.finish}</dt><dd>{finishName(c.finish, lang, m)}</dd></div>}
              {fixedBase && <div><dt>{offerWords.base}</dt><dd>{offerWords[offer.baseMaterial]}</dd></div>}
            </dl>}
          </div>
          {duo && (
            <div className="duoChoice">
              <label><input type="checkbox" disabled={!interactive} checked={sel.duo} onChange={(e) => change({ ...sel, duo: e.target.checked })} />{t.duo}</label>
              {translationReady(duo, lang) && <EditorialLink href={tablePath(duo, lang)} lang={lang}>
                {t.partner} · <bdi>{duo.name}</bdi>
              </EditorialLink>}
            </div>
          )}
          <label className="productDeliveryCity">
            {whatsappRequestCopy[lang].city}
            <input name="wa-city" autoComplete="address-level2" dir="auto" maxLength={80}
              disabled={!interactive} value={city} onChange={event => setCity(event.target.value)} />
          </label>
        </section>

        <div id="product-estimate" tabIndex={-1} className="estimate" aria-live="polite" aria-busy={valid && !snapshot && !error} ref={priceBox}>
          {!valid ? <p id="configuration-measure-error" className="productPriceStatus">{detail.invalidDimensions}</p>
            : error ? <div className="productPriceStatus">
              <p>{detail.unavailablePrice} {autonomousCopy[lang].noPrice}</p><button type="button" onClick={retry}>{t.retry}</button>
            </div>
            : !snapshot ? <p className="productPriceStatus">{t.pending} {autonomousCopy[lang].noPrice}</p>
            : <>
              {!offer && <small>{t.estimate} · {deliveryLabel}</small>}
              <strong>{starting ? starting.amount : offer ? offerWords.onQuote : priceText(snapshot.price, lang)}</strong>
              {starting && <>
                <p>{starting.delivery.charAt(0).toLocaleUpperCase(lang) + starting.delivery.slice(1)}</p>
                <p>{starting.confirm}</p>
              </>}
              {offer && !starting && <p>{autonomousCopy[lang].noPrice}</p>}
              {!offer && !snapshot.price && snapshot.reference.price && (
                <p>{t.ref} · <bdi dir={lang === "ar" ? "ltr" : "auto"}>{measurements(c.reference, lang)}</bdi>,{" "}
                  {finishName(c.finish, lang, m)} · {priceText(snapshot.reference.price, lang)}</p>
              )}
              {(snapshot.price?.demo || snapshot.reference.price?.demo) && <small>{t.demo}</small>}
            </>}
        </div>

        <div className="productActions">
          <ProductAction summary={starting ? starting.amount + " · " + starting.delivery : snapshot?.price ? priceText(snapshot.price, lang) + " · " + deliveryLabel : !valid ? detail.invalidDimensions : autonomousCopy[lang].noPrice}>
          {whatsappHref && interactive ? <PublicLink className="reviewAction productRequestAction"
            href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-describedby="product-whatsapp-note"
            onClick={event => {
              if (!valid) { event.preventDefault(); correctDimensions(); return; }
              track("whatsapp_click", m.category, m.slug, lang);
            }}><SplitLabel lang={lang}>{actionLabel}</SplitLabel></PublicLink>
            : <button className="reviewAction productRequestAction" type="button" disabled={!interactive || preview || !phone}
              onClick={correctDimensions}
              aria-describedby={!valid ? "configuration-measure-error" : undefined}>
              <SplitLabel lang={lang}>{actionLabel}</SplitLabel>
            </button>}
          </ProductAction>
          {preview && <p>{previewActionNote[lang]}</p>}
          {!preview && <p id="product-whatsapp-note">{whatsappRequestCopy[lang].note}</p>}
          {!preview && !phone && <p role="status">{whatsappRequestCopy[lang].missing}</p>}
        </div>
      </div>
    </div>

      {story}
      {questions}

      <section className="productAfterRequest" aria-labelledby="product-after-request">
        <h2 className="sectionTitle" id="product-after-request"><span className="sectionHighlight">{detail.nextHeading}</span></h2>
        <div className="productAfterBody">
          <p>{whatsappRequestCopy[lang].after}</p>
          <p>
            {destination !== "abroad" && moroccoTiming}
            {!destination && " "}
            {destination !== "morocco" && detail.internationalTiming}
          </p>
          {!preview && <div className="productSupportLinks">
            {showSizeGuide && <EditorialLink
              className="guideLink"
              data-guide-origin={JSON.stringify({ id: m.id, path: productPath, name: m.name })}
              direction="end"
              href={sizeGuide}
              lang={lang}
              onClick={() => {
                if (valid) rememberModelSelection(m.version, sel);
                rememberGuideOrigin();
              }}
            >
              {m.category === "tables-basses" ? detail.coffeeGuideAction : detail.diningGuideAction}
            </EditorialLink>}
            <EditorialLink href={paths[lang].delivery} lang={lang}>{copy.deliveryAction}</EditorialLink>
          </div>}
        </div>
      </section>
    </div>
  );
}
