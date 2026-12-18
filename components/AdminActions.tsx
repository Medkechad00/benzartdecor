"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LogOut } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { post } from "@/lib/web";
import type { Settings } from "@/lib/db";
export function Login() {
  const [mfa, set] = useState(false),
    [uri, setUri] = useState(""),
    [busy, lock] = useState(false),
    [error, fail] = useState("");
  const reduced = useReducedMotion();
  const animateStep = mfa && !reduced;
  return <>
    <h1>{mfa ? "Vérification en deux étapes" : "Connexion à l’atelier"}</h1>
    <p className="deskAuthIntro">{mfa
      ? "Saisissez le code de votre application d’authentification."
      : "Utilisez votre compte personnel Benzart Decor."}</p>
    <motion.form
      key={mfa ? "totp" : "password"}
      className="formstack"
      initial={animateStep ? { opacity: 0, y: 6 } : false}
      animate={animateStep ? { opacity: 1, y: 0 } : undefined}
      transition={animateStep ? { duration: .18 } : undefined}
      aria-busy={busy}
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
              className="deskOtp"
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              aria-describedby={error ? "desk-login-error" : undefined}
              aria-invalid={error ? true : undefined}
              required
              autoFocus
            />
          </label>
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
              aria-describedby={error ? "desk-login-error" : undefined}
              aria-invalid={error ? true : undefined}
              required
            />
          </label>
        </>
      )}
      {error && (
        <p id="desk-login-error" role="alert" className="error">
          {error}
        </p>
      )}
      <button className="btn yellow" disabled={busy}>
        {busy ? "Vérification…" : mfa ? "Vérifier le code" : "Continuer"}
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </motion.form>
  </>;
}
export function Logout() {
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  return (
    <button
      className="quiet"
      disabled={!ready}
      onClick={async () => {
        await post("deconnexion", {});
        document.documentElement.dataset.atelierOffline = 'true';
        if (typeof BroadcastChannel !== 'undefined') { const channel=new BroadcastChannel('benzart-atelier-session'); channel.postMessage('logout'); channel.close(); }
        location.replace("/dashboard/connexion/");
      }}
    >
      <LogOut size={19} aria-hidden="true" /> Déconnexion
    </button>
  );
}
export function Transition({
  id,
  version,
  status,
  onlyClose = false,
}: {
  id: string;
  version: number;
  status: string;
  onlyClose?: boolean;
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
              ["sans_suite", "Classer sans suite"],
            ]
          : [
              ["acompte", "Confirmer l’acompte reçu"],
              ["sans_suite", "Classer sans suite"],
            ]
        ).filter(([s])=>!onlyClose||s==='sans_suite').map(([s, label]) => (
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
    [notice, setNotice] = useState<{ message: string; error?: boolean }>(),
    [busy, setBusy] = useState(false);
  return (
    <form
      className="formstack narrow"
      aria-busy={busy}
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const fields = Object.fromEntries(new FormData(e.currentTarget));
        setNotice(undefined);
        setBusy(true);
        try {
          await post("admin/contacts", { ...fields, version: s.version });
          setNotice({ message: "Coordonnées enregistrées." });
          router.refresh();
        } catch (e) {
          setNotice({ message: (e as Error).message, error: true });
        } finally {
          setBusy(false);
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
      <button className="btn yellow" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer les coordonnées"}</button>
      {notice && <p role={notice.error ? "alert" : "status"}>{notice.message}</p>}
    </form>
  );
}
export function Manual({ phone, whatsappPilot = false }: { phone: string; whatsappPilot?: boolean }) {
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
      <>
        <label>Langue du devis<select name="language" defaultValue="fr">
          <option value="fr">Français</option><option value="ar">العربية</option><option value="en">English</option>
        </select></label>
        <label>Dimensions convenues (facultatif)<input name="measurements" maxLength={200} dir="auto" /></label>
      </>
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
