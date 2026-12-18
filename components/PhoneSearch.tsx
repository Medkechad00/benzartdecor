"use client";
import { useEffect, useState } from "react";
import { post } from "@/lib/web";
import { statuses } from "@/lib/domain";
import { Manual } from "./AdminActions";
type Match = {
  id: string;
  reference: string;
  status: keyof typeof statuses;
  snapshot: { model?: string };
  note: string;
  orders?: {id:string}|null;
};
export function PhoneSearch({ whatsappPilot = false }: { whatsappPilot?: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  const [result, set] = useState<{
      phone: string;
      rows: Match[];
      more: boolean;
    } | null>(null),
    [error, fail] = useState("");
  async function search(phone: string, offset = 0) {
    try {
      const r = await post<{ phone: string; rows: Match[]; more: boolean }>(
        "admin/recherche",
        { phone, offset },
      );
      set((prev) => ({
        ...r,
        rows: offset && prev ? [...prev.rows, ...r.rows] : r.rows,
      }));
      fail("");
    } catch (e) {
      fail((e as Error).message);
    }
  }
  return (
    <section className="noteBlock" data-whatsapp-pilot={whatsappPilot} data-phone-search-ready={ready}>
      <h2>Contact WhatsApp reçu</h2>
      <p>
        Vérifiez les projets associés au numéro avant d’en ouvrir un nouveau.
      </p>
      <form
        className="filters"
        onSubmit={(e) => {
          e.preventDefault();
          search(String(new FormData(e.currentTarget).get("phone")));
        }}
      >
        <label>
          Numéro WhatsApp
          <input required name="phone" type="tel" onChange={() => set(null)} />
        </label>
        <button className="btn light" disabled={!ready}>Rechercher le numéro</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {result && (
        <>
          <p>
            {result.rows.length
              ? "Projets déjà enregistrés"
              : "Aucun projet enregistré pour ce numéro."}
          </p>
          {result.rows.map((q) => (
            <a
              key={q.id}
              className="adminRow"
              href={"/dashboard/demandes/" + q.reference + "/"}
            >
              {q.reference} · {q.snapshot.model || q.note || "Inspiration"} ·{" "}
              {q.orders ? 'Convertie en commande' : q.status==='acompte' ? 'Acompte historique — à rapprocher' : statuses[q.status]}
            </a>
          ))}
          {result.more && (
            <button onClick={() => search(result.phone, result.rows.length)}>
              Voir les projets suivants
            </button>
          )}
          <Manual key={result.phone} phone={result.phone} whatsappPilot={whatsappPilot} />
        </>
      )}
    </section>
  );
}
