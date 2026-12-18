"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { post } from "@/lib/web";
export function StaffInvitations() {
  const router = useRouter(), key = useRef("");
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [state, setState] = useState("");
  return <form className="formstack" aria-busy={busy} onChange={() => { key.current = ""; }} onSubmit={async e => {
    e.preventDefault(); if (busy) return;
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    key.current ||= crypto.randomUUID();
    setBusy(true); setError(""); setState("");
    try {
      const r = await post<{ state: string }>("admin/equipe/inviter", { key: key.current, email: fields.email, name: fields.name, confirmed: fields.confirmed === "on", resend: fields.resend === "on" });
      setState(r.state === "delivery_failed" ? "L’envoi a échoué. Vérifiez le service e-mail puis réessayez." : r.state === "expired" ? "Invitation expirée. Cochez le renouvellement pour envoyer un nouveau lien." : r.state === "sending" ? "Envoi en cours. Actualisez la liste avant de réessayer." : "Invitation enregistrée. Consultez son état dans la liste.");
      router.refresh();
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }}>
    <label>Nom du membre<input name="name" maxLength={100} required autoComplete="off" /></label>
    <label>Adresse e-mail confirmée<input name="email" type="email" maxLength={254} required autoComplete="off" /></label>
    <label className="check"><input name="confirmed" type="checkbox" required />Je confirme le destinataire de cette invitation.</label>
    <label className="check"><input name="resend" type="checkbox" />Renvoyer ou renouveler une invitation existante</label>
    <p className="atelierHint">L’invitation donne accès après le choix d’un mot de passe et la double authentification. Elle ne donne pas le droit d’inviter d’autres membres.</p>
    <button className="btn yellow" disabled={busy}>{busy ? "Envoi…" : "Inviter un admin"}</button>
    {error && <p role="alert">{error}</p>}{state && <p role="status">{state}</p>}
  </form>;
}
