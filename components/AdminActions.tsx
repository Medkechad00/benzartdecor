"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { post } from "@/lib/web";
import { Problem, failure, type Failure } from "./dashboard/Problem";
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
          fail(failure(err).message);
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
        <p id="desk-login-error" role="alert" className="deskProblem">
          {error}
        </p>
      )}
      <button className="btn yellow" disabled={busy}>
        {busy ? "Vérification…" : mfa ? "Vérifier le code" : "Continuer"}
      </button>
    </motion.form>
    {!mfa && <a className="textlink" href="/dashboard/mot-de-passe-oublie/">Mot de passe oublié ?</a>}
  </>;
}
export function Logout() {
  const [ready, setReady] = useState(false), [failed, setFailed] = useState(false);
  useEffect(() => { setReady(true); }, []);
  return (<>
    <button
      className="quiet"
      disabled={!ready}
      onClick={async () => {
        setFailed(false);
        try {
          await post("deconnexion", {});
        } catch {
          setFailed(true);
          return;
        }
        document.documentElement.dataset.atelierOffline = 'true';
        if (typeof BroadcastChannel !== 'undefined') { const channel=new BroadcastChannel('benzart-atelier-session'); channel.postMessage('logout'); channel.close(); }
        location.replace("/dashboard/connexion/");
      }}
    >
      <LogOut size={19} aria-hidden="true" /> Déconnexion
    </button>
    {failed && <p role="alert" className="atelierHint deskLogoutFailed">La déconnexion a échoué : la session est encore ouverte. Réessayez.</p>}
  </>  );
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
    [error, fail] = useState<Failure>();
  if (!["devis", "nouvelle"].includes(status)) return null;
  return (
    <div className="stack">
      <div className="deskActions">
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
              fail(undefined);
              try {
                await post("admin/statut", { id, version, status: s });
                router.refresh();
              } catch (e) {
                fail(failure(e));
              } finally {
                set(false);
              }
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <Problem value={error} />
    </div>
  );
}
export function Contacts({ settings: s }: { settings: Settings }) {
  const router = useRouter(),
    [notice, setNotice] = useState<{ message?: string; error?: Failure }>(),
    [busy, setBusy] = useState(false);
  return (
    <form
      className="formstack"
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
          setNotice({ error: failure(e) });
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
      <Problem value={notice?.error} />
      {notice?.message && <p role="status" className="deskDone">{notice.message}</p>}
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
    [msg, set] = useState(""), [error, fail] = useState<Failure>(), [busy, lock] = useState(false);
  return (
    <div className="deskContactDate">
      <button
        className="quiet"
        disabled={busy}
        onClick={async () => {
          if (busy) return;
          lock(true);
          fail(undefined);
          try {
            await post("admin/echange", { id, version });
            set("Date du dernier échange enregistrée.");
            r.refresh();
          } catch (e) {
            fail(failure(e));
          } finally {
            lock(false);
          }
        }}
      >
        Consigner un échange avec le client aujourd’hui
      </button>
      <p role="status" className="atelierHint">{msg}</p>
      <Problem value={error} />
    </div>
  );
}
