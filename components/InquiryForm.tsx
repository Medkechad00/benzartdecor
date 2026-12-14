"use client";
import { PublicLink } from "./PublicLink";

import { readFormState, rememberForm } from "@/lib/form-navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Check, ImagePlus } from "lucide-react";
import { ApiError, attribution, post, track, upload } from "@/lib/web";
import { phoneSchema, type Model } from "@/lib/domain";
import { words } from "@/lib/words";
import { paths, type Language } from "@/lib/languages";
import { requestCopy } from "@/lib/public-request-copy";
import { EditorialLink } from "./EditorialLink";
import { SplitLabel } from "./component-review/Preview";
import { collectionNoticeCopy } from "@/lib/collection-notice-copy";
import { PolicyText } from "./PolicyText";
export function InquiryForm({
  token,
  channel,
  onChanged,
  lang = "fr",
  model,
  phone,
  email = "contact@benzartdecor.com",
}: {
  token?: string;
  lang?: Language;
  model?: Model;
  phone?: string | null;
  email?: string;
  channel: "catalogue" | "inspiration";
  onChanged?: () => void;
}) {
  const t = words[lang];
  const copy = requestCopy[lang];
  const project = channel === "inspiration";
  const hintId = useId();
  const [reference, setReference] = useState(""),
    [error, setError] = useState<{ message: string; field?: "photo" | "phone" } | null>(null),
    [busy, setBusy] = useState(false),
    [file, setFile] = useState<File | null>(null);
  const key = useRef(""),
    image = useRef<string | null>(null),
    locked = useRef(false);
  const owner = model?.id ?? "project";
  const confirmation = useRef<HTMLHeadingElement>(null);
  const phoneInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const errorNotice = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const state = readFormState(owner);
    if (state?.reference) setReference(state.reference);
  }, [owner]);
  useEffect(() => {
    if (reference) confirmation.current?.focus();
  }, [reference]);
  useEffect(() => {
    if (!error) return;
    const target = error.field === "phone" ? phoneInput : error.field === "photo" ? photoInput : errorNotice;
    target.current?.focus();
  }, [error]);
  if (reference)
    return (
      <div className="success inquirySuccess">
        <Check aria-hidden="true" />
        <h3 ref={confirmation} tabIndex={-1}>{t.received}</h3>
        <p>{t.success}</p>
        <p>
          {t.reference} <strong dir="ltr">{reference}</strong>
        </p>
        <EditorialLink href={paths[lang].delivery} lang={lang}>{copy.deliveryAction}</EditorialLink>
      </div>
    );
  return (
    <form
      className="formstack inquiryForm"
      noValidate
      onChange={() => {
        key.current = "";
        setError(null);
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (locked.current) return;
        locked.current = true;
        setBusy(true);
        setError(null);
        const f = new FormData(e.currentTarget);
        try {
          if (!phoneSchema.safeParse(f.get("phone")).success) {
            setError({ message: t.invalidPhone, field: "phone" });
            return;
          }
          if (file && !image.current) {
            try {
              image.current = (await upload(file)).id;
            } catch {
              setError({ message: t.invalidFile, field: "photo" });
              return;
            }
          }
          key.current ||= crypto.randomUUID();
          const r = await post<{ reference: string }>("demande", {
            key: key.current,
            channel,
            language: lang,
            token,
            image: image.current || undefined,
            phone: f.get("phone"),
            note: f.get("note"),
            measurements: f.get("measurements") || undefined,
            ...attribution(),
          });
          rememberForm(owner, r.reference);
          setReference(r.reference);
          if (!sessionStorage.getItem("bd-sent-" + r.reference)) {
            track(
              "generate_lead",
              model?.category || channel,
              model?.slug,
              lang,
            );
            sessionStorage.setItem("bd-sent-" + r.reference, "1");
          }
        } catch (err) {
          setError({ message:
            err instanceof ApiError && err.status === 409
              ? t.changed
              : err instanceof ApiError && err.status === 429
                ? t.limited
                : phone ? copy.failedWithWhatsApp : copy.failed,
          });
          if (err instanceof ApiError && err.status === 409) {
            key.current = "";
            onChanged?.();
          }
          if (
            err instanceof ApiError &&
            err.status === 400 &&
            String(err.message).includes("photo")
          )
            image.current = null;
        } finally {
          locked.current = false;
          setBusy(false);
        }
      }}
    >
      <label>
        <span id={hintId + "-phone-label"}>{copy.phone}</span>
        <small id={hintId + "-phone"}>{copy.phoneHint}</small>
        <input
          ref={phoneInput}
          type="tel"
          autoComplete="tel"
          dir="ltr"
          name="phone"
          required
          maxLength={35}
          placeholder="+212 …"
          aria-labelledby={hintId + "-phone-label"}
          aria-invalid={error?.field === "phone" || undefined}
          aria-describedby={hintId + "-phone" + (error?.field === "phone" ? " " + hintId + "-error" : "")}
        />
        {error?.field === "phone" && <small role="alert" className="inquiryFieldError" id={hintId + "-error"}>{error.message}</small>}
      </label>
      <label>
        <span id={hintId + "-note-label"}>{project ? copy.projectNote : copy.modelNote}</span>
        <small id={hintId + "-note"}>{project ? copy.projectNoteHint : copy.modelNoteHint}</small>
        <textarea name="note" maxLength={1500} rows={4} aria-labelledby={hintId + "-note-label"} aria-describedby={hintId + "-note"} />
      </label>
      {project && (
        <label>
          <span id={hintId + "-dimensions-label"}>{copy.dimensions}</span>
          <small id={hintId + "-dimensions"}>{copy.dimensionsHint}</small>
          <input name="measurements" maxLength={200} aria-labelledby={hintId + "-dimensions-label"} aria-describedby={hintId + "-dimensions"} />
        </label>
      )}
      <label className="uploadLabel">
        <span><ImagePlus size={20} aria-hidden="true" /> {copy.photo}</span>
        <small id={hintId + "-photo"}>{copy.photoHint} {t.formats}</small>
        <input
          ref={photoInput}
          aria-label={t.addPhoto}
          aria-invalid={error?.field === "photo" || undefined}
          aria-describedby={hintId + "-photo" + (error?.field === "photo" ? " " + hintId + "-error" : "")}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            setFile(e.target.files?.[0] || null);
            image.current = null;
          }}
        />
        {error?.field === "photo" && <small role="alert" className="inquiryFieldError" id={hintId + "-error"}>{error.message}</small>}
      </label>
      <div className="inquiryPrivacy">
        <small><PolicyText text={collectionNoticeCopy[lang]} email={email} phone={phone} /></small>
        <EditorialLink href={paths[lang].privacy} lang={lang}>{t.privacy}</EditorialLink>
      </div>
      {error && !error.field && (
        <p role="alert" className="error" ref={errorNotice} tabIndex={-1}>
          {error.message}{" "}
          {phone ? <PublicLink href={"https://wa.me/" + phone.slice(1)}>{t.chat}</PublicLink> : <PublicLink href={paths[lang].contact}>{copy.contactAction}</PublicLink>}
        </p>
      )}
      <button
        className="reviewAction inquirySubmit"
        type="submit"
        disabled={busy || (channel === "catalogue" && !token)}
      >
        <SplitLabel lang={lang}>{busy ? t.sending : t.send}</SplitLabel>
      </button>
    </form>
  );
}
