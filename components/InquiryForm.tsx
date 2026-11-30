"use client";
import { readFormState, rememberForm } from "@/lib/form-navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ImagePlus } from "lucide-react";
import { ApiError, attribution, post, track, upload } from "@/lib/web";
import { phoneSchema, type Model } from "@/lib/domain";
import { words } from "@/lib/words";
import { paths, type Language } from "@/lib/languages";
export function InquiryForm({
  token,
  channel,
  onChanged,
  lang = "fr",
  model,
  phone,
}: {
  token?: string;
  lang?: Language;
  model?: Model;
  phone?: string | null;
  channel: "catalogue" | "inspiration";
  onChanged?: () => void;
}) {
  const t = words[lang];
  const [reference, setReference] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [file, setFile] = useState<File | null>(null);
  const key = useRef(""),
    image = useRef<string | null>(null),
    locked = useRef(false);
  const owner = model?.id ?? "project";
  useEffect(() => {
    const state = readFormState(owner);
    if (state?.reference) setReference(state.reference);
  }, [owner]);
  if (reference)
    return (
      <div className="success" role="status">
        <Check />
        <h3>{t.received}</h3>
        <p>{t.success}</p>
        <p>
          {t.reference} <strong dir="ltr">{reference}</strong>
        </p>
      </div>
    );
  return (
    <form
      className="formstack"
      noValidate
      onChange={() => {
        key.current = "";
        setError("");
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (locked.current) return;
        locked.current = true;
        setBusy(true);
        setError("");
        const f = new FormData(e.currentTarget);
        try {
          if (!phoneSchema.safeParse(f.get("phone")).success) {
            setError(t.invalidPhone);
            return;
          }
          if (file && !image.current) {
            try {
              image.current = (await upload(file)).id;
            } catch {
              setError(t.invalidFile);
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
          setError(
            err instanceof ApiError && err.status === 409
              ? t.changed
              : err instanceof ApiError && err.status === 429
                ? t.limited
                : t.failed,
          );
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
      <label className="uploadLabel">
        <ImagePlus size={24} />
        {t.addPhoto}
        <input
          aria-label={t.addPhoto}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            setFile(e.target.files?.[0] || null);
            image.current = null;
          }}
        />
        <small>{t.formats}</small>
      </label>
      {channel === "inspiration" && (
        <label>
          {t.optionalDims}
          <input name="measurements" maxLength={200} />
        </label>
      )}
      <label>
        {t.phone}
        <input
          type="tel"
          autoComplete="tel"
          dir="ltr"
          name="phone"
          required
          maxLength={35}
          placeholder="+212 …"
        />
      </label>
      <label>
        {t.note}
        <textarea name="note" maxLength={1500} rows={3} />
      </label>
      <small>
        {t.recipients} <a href={paths[lang].privacy}>{t.privacy}</a>
      </small>
      {error && (
        <p role="alert" className="error">
          {error}{" "}
          {phone && <a href={"https://wa.me/" + phone.slice(1)}>{t.chat}</a>}
        </p>
      )}
      <button
        className="btn yellow"
        disabled={busy || (channel === "catalogue" && !token)}
      >
        {busy ? t.sending : t.send}
        <ArrowRight size={17} />
      </button>
    </form>
  );
}
