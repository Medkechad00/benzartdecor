"use client";
import { useEffect, useRef, useState } from "react";
import { post } from "@/lib/web";
export function AccountSetup() {
  const started = useRef(false);
  const [error, setError] = useState(""), [ready, setReady] = useState(false), [mfa, setMfa] = useState(false), [busy, setBusy] = useState(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const hash = new URLSearchParams(location.hash.slice(1));
    const token = hash.get("token_hash") || hash.get("token"), type = hash.get("type");
    history.replaceState(null, "", location.pathname);
    const request = token ? post<{ mfaRequired: boolean }>("activation/lien", { token, type }) : post<{ mfaRequired: boolean }>("activation/session", {});
    request.then(r => { setMfa(r.mfaRequired); setReady(true); }).catch(e => setError((e as Error).message));
  }, []);
  return <form className="formstack" aria-busy={busy || !ready && !error} onSubmit={async e => {
    e.preventDefault(); if (busy || !ready) return;
    setError(""); setBusy(true);
    try { await post("activation", Object.fromEntries(new FormData(e.currentTarget))); location.replace("/dashboard/connexion/?motDePasse=modifie"); }
    catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }}>
    {!ready && !error && <p role="status">Vérification du lien…</p>}
    {ready && <>
      <label>Nouveau mot de passe<input type="password" name="password" autoComplete="new-password" minLength={12} maxLength={200} required /></label>
      <p className="atelierHint">12 caractères au minimum. Après l’enregistrement, reconnectez-vous et validez la double authentification.</p>
      {mfa && <label>Code d’authentification à 6 chiffres<input name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required /></label>}
      <button className="btn yellow" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer le mot de passe"}</button>
    </>}
    {error && <p role="alert" className="deskProblem">{error}</p>}
    <a className="textlink" href="/dashboard/mot-de-passe-oublie/">Demander un nouveau lien</a>
    <a className="textlink" href="/dashboard/connexion/">Revenir à la connexion</a>
  </form>;
}
