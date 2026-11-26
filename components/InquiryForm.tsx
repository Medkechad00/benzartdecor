"use client";
import { useRef, useState } from "react";
import { ArrowRight, Check, ImagePlus } from "lucide-react";
import { ApiError, attribution, post, track, upload } from "@/lib/web";
export function InquiryForm({
  token,
  channel,
  onChanged,
}: {
  token?: string;
  channel: "catalogue" | "inspiration";
  onChanged?: () => void;
}) {
  const [reference, setReference] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [file, setFile] = useState<File | null>(null);
  const key = useRef(""),
    image = useRef<string | null>(null),
    locked = useRef(false);
  if (reference)
    return (
      <div className="success" role="status">
        <Check />
        <h3>Demande reçue</h3>
        <p>
          Nous vous contacterons sur WhatsApp pour préciser votre projet et vous
          envoyer un devis.
        </p>
        <p>
          Votre référence <strong>{reference}</strong>
        </p>
      </div>
    );
  return (
    <form
      className="formstack"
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
          if (channel === "inspiration" && !image.current) {
            if (!file) throw Error("Ajoutez une photo ou un croquis.");
            image.current = (await upload(file)).id;
          }
          key.current ||= crypto.randomUUID();
          const r = await post<{ reference: string }>("demande", {
            key: key.current,
            channel,
            token,
            image: image.current || undefined,
            phone: f.get("phone"),
            note: f.get("note"),
            measurements: f.get("measurements") || undefined,
            ...attribution(),
          });
          setReference(r.reference);
          if (!sessionStorage.getItem("bd-sent-" + r.reference)) {
            track("generate_lead", channel);
            sessionStorage.setItem("bd-sent-" + r.reference, "1");
          }
        } catch (err) {
          setError((err as Error).message);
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
      {channel === "inspiration" && (
        <>
          <label className="uploadLabel">
            <ImagePlus size={24} />
            Photo ou croquis
            <input
              aria-label="Photo ou croquis"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              required
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                image.current = null;
              }}
            />
            <small>
              JPEG, PNG ou WebP · 8 Mio et 25 mégapixels maximum. Convertissez
              les fichiers HEIC avant l’envoi.
            </small>
          </label>
          <label>
            Dimensions souhaitées (facultatif)
            <input
              name="measurements"
              maxLength={200}
              placeholder="Ex. 180 × 90 cm"
            />
          </label>
        </>
      )}
      <label>
        Votre numéro WhatsApp
        <input
          type="tel"
          autoComplete="tel"
          name="phone"
          required
          maxLength={35}
          placeholder="+212 …"
        />
      </label>
      <label>
        Une précision à ajouter ? (facultatif)
        <textarea name="note" maxLength={1500} rows={3} />
      </label>
      <small>
        Mohamed et Mehdi recevront votre demande.{" "}
        <a href="/confidentialite/">Utilisation de vos données</a>
      </small>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button
        className="btn yellow"
        disabled={busy || (channel === "catalogue" && !token)}
      >
        {busy
          ? "Envoi en cours…"
          : channel === "catalogue"
            ? "Demander un devis"
            : "Envoyer mon idée"}
        <ArrowRight size={17} />
      </button>
    </form>
  );
}
