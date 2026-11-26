"use client";
import { useState } from "react";
import { post } from "@/lib/web";
export function AccountSetup() {
  const [error, set] = useState("");
  return (
    <form
      className="formstack"
      onSubmit={async (e) => {
        e.preventDefault();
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
          required
        />
      </label>
      <button className="btn yellow">Enregistrer le mot de passe</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
