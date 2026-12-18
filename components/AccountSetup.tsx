"use client";
import { useState } from "react";
import { post } from "@/lib/web";
export function AccountSetup() {
  const [error, set] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="formstack"
      aria-busy={busy}
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        set("");
        setBusy(true);
        const fields = Object.fromEntries(new FormData(e.currentTarget)),
          q = new URLSearchParams(location.hash.slice(1));
        try {
          await post("activation", {
            ...fields,
            token: q.get("token"),
            type: q.get("type"),
          });
          location.replace("/dashboard/connexion/");
        } catch (e) {
          set((e as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        Nouveau mot de passe
        <input
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={12}
          aria-describedby={error ? "desk-activation-error" : "desk-activation-hint"}
          aria-invalid={error ? true : undefined}
          required
        />
      </label>
      <p className="atelierHint" id="desk-activation-hint">12 caractères au minimum. La double authentification se configure à la première connexion.</p>
      <button className="btn yellow" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer le mot de passe"}</button>
      {error && <p id="desk-activation-error" role="alert" className="deskProblem">{error}</p>}
    </form>
  );
}
