"use client";
import { useState } from "react";
import { post } from "@/lib/web";
export function StaffRecovery() {
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [message, setMessage] = useState("");
  return <form className="formstack" aria-busy={busy} onSubmit={async e => {
    e.preventDefault(); if (busy) return;
    const email = new FormData(e.currentTarget).get("email");
    setBusy(true); setError("");
    try { const r = await post<{ message: string }>("recuperation", { email }); setMessage(r.message); }
    catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }}>
    <label>Adresse e-mail<input name="email" type="email" autoComplete="username" maxLength={254} required /></label>
    <button className="btn yellow" disabled={busy}>{busy ? "Envoi…" : "Recevoir le lien"}</button>
    {message && <p role="status">{message}</p>}
    {error && <p role="alert">{error}</p>}
    <a className="textlink" href="/dashboard/connexion/">Revenir à la connexion</a>
  </form>;
}
