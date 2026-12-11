"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { post } from "@/lib/web";
import type { Settings } from "@/lib/db";
export function Login() {
  const [mfa, set] = useState(false),
    [uri, setUri] = useState(""),
    [busy, lock] = useState(false),
    [error, fail] = useState("");
  return (
    <form
      key={mfa ? "totp" : "password"}
      className="formstack"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        lock(true);
        fail("");
        const f = Object.fromEntries(new FormData(e.currentTarget));
        try {
          if (mfa) {
            await post("verification", f);
            location.replace("/dashboard/");
          } else {
            const r = await post<{ uri?: string }>("connexion", f);
            set(true);
            setUri(r.uri || "");
          }
        } catch (err) {
          fail((err as Error).message);
        } finally {
          lock(false);
        }
      }}
    >
      {mfa ? (
        <>
          {uri && (
            <div>
              <p>
                Dans Google Authenticator, ajoutez un compte avec la clé de
                configuration ci-dessous et choisissez « Basé sur l’heure ».
              </p>
              <a className="textlink" href={uri}>
                Enregistrer le compte TOTP
              </a>
              <p>
                Clé de configuration{" "}
                <code>{new URL(uri).searchParams.get("secret")}</code>
              </p>
            </div>
          )}
          <label>
            Code d’authentification à 6 chiffres
            <input
              name="code"
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              aria-describedby="totp-help"
              required
              autoFocus
            />
          </label>
          <p id="totp-help">Saisissez le code affiché par votre application.</p>
        </>
      ) : (
        <>
          <label>
            Adresse e-mail
            <input type="email" name="email" autoComplete="username" required />
          </label>
          <label>
            Mot de passe
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
            />
          </label>
        </>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button className="btn yellow" disabled={busy}>
        {mfa ? "Vérifier le code" : "Continuer"}
      </button>
    </form>
  );
}
export function Logout() {
  return (
    <button
      className="quiet"
      onClick={async () => {
        await post("deconnexion", {});
        location.replace("/dashboard/connexion/");
      }}
    >
      Déconnexion
    </button>
  );
}
export function Transition({
  id,
  version,
  status,
}: {
  id: string;
  version: number;
  status: string;
}) {
  const router = useRouter();
  const [busy, set] = useState(false),
    [error, fail] = useState("");
  if (!["devis", "nouvelle"].includes(status)) return null;
  return (
    <div className="stack">
      <div className="inlineLinks">
        {(status === "nouvelle"
          ? [
              ["devis", "Marquer le devis PDF envoyé"],
              ["sans_suite", "Classer sans suite"],
            ]
          : [
              ["acompte", "Confirmer l’acompte reçu"],
              ["sans_suite", "Classer sans suite"],
            ]
        ).map(([s, label]) => (
          <button
            className={"btn " + (s === "sans_suite" ? "light" : "yellow")}
            disabled={busy}
            key={s}
            onClick={async () => {
              set(true);
              fail("");
              try {
                await post("admin/statut", { id, version, status: s });
                router.refresh();
              } catch (e) {
                fail((e as Error).message);
              } finally {
                set(false);
              }
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
export function Contacts({ settings: s }: { settings: Settings }) {
  const router = useRouter(),
    [msg, set] = useState("");
  return (
    <form
      className="formstack narrow"
      onSubmit={async (e) => {
        e.preventDefault();
        const fields = Object.fromEntries(new FormData(e.currentTarget));
        try {
          await post("admin/contacts", { ...fields, version: s.version });
          set("Coordonnées enregistrées.");
          router.refresh();
        } catch (e) {
          set((e as Error).message);
        }
      }}
    >
      <label>
        Téléphone professionnel et WhatsApp
        <input
          name="whatsapp"
          defaultValue={s.whatsapp || ""}
          required
          type="tel"
        />
      </label>
      <label>
        E-mail public
        <input name="email" type="email" defaultValue={s.email} required />
      </label>
      <label>
        Profil Instagram confirmé (facultatif)
        <input name="instagram" type="url" defaultValue={s.instagram || ""} />
      </label>
      <label>
        Profil Pinterest confirmé (facultatif)
        <input name="pinterest" type="url" defaultValue={s.pinterest || ""} />
      </label>
      <button className="btn yellow">Enregistrer les coordonnées</button>
      <p role="status">{msg}</p>
    </form>
  );
}
export function Manual({ phone }: { phone: string }) {
  const key = useRef("");
  const [msg, set] = useState(""),
    [busy, lock] = useState(false),
    [ref, done] = useState("");
  return ref ? (
    <a className="textlink" href={"/dashboard/demandes/" + ref + "/"}>
      Ouvrir la demande {ref} ↗
    </a>
  ) : (
    <form
      className="formstack narrow"
      onChange={() => {
        key.current = "";
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        lock(true);
        const f = Object.fromEntries(new FormData(e.currentTarget));
        try {
          key.current ||= crypto.randomUUID();
          const r = await post<{ reference: string }>("admin/manuelle", {
            ...f,
            key: key.current,
            channel: "whatsapp",
            phone,
            landing: "/",
            source: "inconnue",
          });
          done(r.reference);
        } catch (e) {
          set((e as Error).message);
        } finally {
          lock(false);
        }
      }}
    >
      <label>
        Projet reçu sur WhatsApp
        <textarea required name="note" maxLength={1500} />
      </label>
      <button className="btn yellow" disabled={busy}>
        Créer un projet distinct
      </button>
      <p role="alert">{msg}</p>
    </form>
  );
}

export function ContactDate({ id, version }: { id: string; version: number }) {
  const r = useRouter(),
    [msg, set] = useState("");
  return (
    <div>
      <button
        className="quiet"
        onClick={async () => {
          try {
            await post("admin/echange", { id, version });
            set("Date du dernier échange enregistrée.");
            r.refresh();
          } catch (e) {
            set((e as Error).message);
          }
        }}
      >
        Consigner un échange avec le client aujourd’hui
      </button>
      <p role="status">{msg}</p>
    </div>
  );
}

export function InquiryRetention({
  id,
  version,
  preserve,
  disputed,
}: {
  id: string;
  version: number;
  preserve: boolean;
  disputed: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <form className="stack" onSubmit={async (event) => {
      event.preventDefault();
      if (busy) return;
      const fields = new FormData(event.currentTarget);
      setBusy(true);
      setMessage("");
      try {
        await post("admin/conservation", {
          id, version, preserve: fields.has("preserve"), disputed: fields.has("disputed"),
        });
        setMessage("Conservation mise à jour.");
        router.refresh();
      } catch (e) {
        setMessage((e as Error).message);
      } finally {
        setBusy(false);
      }
    }}>
      <fieldset disabled={busy}>
        <legend>Protection contre la purge</legend>
        <p>Une case cochée conserve la demande, ses photos et ses devis.</p>
        <div className="inlineLinks">
          <label><input type="checkbox" name="preserve" defaultChecked={preserve} /> Pièces à conserver</label>
          <label><input type="checkbox" name="disputed" defaultChecked={disputed} /> Dossier litigieux</label>
        </div>
      </fieldset>
      <button className="btn light" disabled={busy}>Enregistrer la protection</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}
