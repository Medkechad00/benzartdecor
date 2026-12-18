"use client";
import { useEffect, useRef, useState } from "react";
import { post } from "@/lib/web";
import { statuses } from "@/lib/domain";
type Match = {
  reference: string;
  status: keyof typeof statuses;
  note: string;
  orders?: {id:string}|null;
  project_details?: { project_label?: string } | null;
};
export function NewWhatsAppCase({
  staff,
  current,
}: {
  staff: { user_id: string; display_name: string }[];
  current: string;
}) {
  const [result, setResult] = useState<{
    phone: string;
    rows: Match[];
    more: boolean;
    contact: { display_name: string } | null;
  }>();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [created, setCreated] = useState("");
  const key = useRef(""),
    submitted = useRef(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  async function lookup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setResult(undefined);
    key.current = "";
    try {
      setResult(
        await post("admin/recherche", {
          phone: new FormData(e.currentTarget).get("phone"),
        }),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitted.current || !result) return;
    submitted.current = true;
    setBusy(true);
    setError("");
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const distinctProject = fields.distinctProject === "on";
    delete fields.distinctProject;
    key.current ||= crypto.randomUUID();
    try {
      const r = await post<{ reference: string }>("admin/dossier", {
        key: key.current,
        phone: result.phone,
        details: fields,
        distinctProject,
      });
      setCreated(r.reference);
      location.assign("/dashboard/demandes/" + r.reference + "/");
    } catch (e) {
      setError((e as Error).message);
      submitted.current = false;
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <a className="deskBack" href="/dashboard/">
        ← Bureau
      </a>
      <header className="deskHeading">
        <div>
          <h1>Nouvelle demande WhatsApp</h1>
          <p>Saisie manuelle d’une conversation WhatsApp.</p>
        </div>
      </header>
      <form onSubmit={lookup} className="atelierCard formstack">
        <h2>1. Numéro WhatsApp</h2>
        <label>
          Numéro du client
          <input
            type="tel"
            name="phone"
            required
            placeholder="06 00 00 00 00 ou +33…"
            dir="ltr"
          />
        </label>
        <p className="atelierHint">
          Rechercher ne crée rien. Les numéros étrangers gardent leur indicatif.
        </p>
        <button className="btn yellow" disabled={busy || !ready}>
          Rechercher le contact
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {created && (
        <a href={"/dashboard/demandes/" + created + "/"}>
          Ouvrir la demande {created}
        </a>
      )}
      {result && (
        <>
          <section className="atelierCard">
            <h2>
              2.{" "}
              {result.rows.length
                ? "Contact et projets existants"
                : "Nouveau contact"}
            </h2>
            <p>
              <bdi>{result.contact?.display_name || result.phone}</bdi>
            </p>
            {result.rows.length ? (
              <ul className="atelierMatches">
                {result.rows.map((r) => (
                  <li key={r.reference}>
                    <a href={"/dashboard/demandes/" + r.reference + "/"}>
                      <strong>
                        {r.project_details?.project_label ||
                          r.note ||
                          "Projet historique"}
                      </strong>
                      <small>
                        {r.reference} · {r.orders ? 'Convertie en commande' : r.status==='acompte' ? 'Acompte historique — à rapprocher' : statuses[r.status]}
                      </small>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Aucun projet enregistré pour ce numéro.</p>
            )}
            {result.more && (
              <p>
                D’autres dossiers existent.{" "}
                <a href="/dashboard/demandes/">Consulter les demandes</a>.
              </p>
            )}
          </section>
          <form
            onSubmit={create}
            className="atelierCard formstack"
            onChange={() => {
              key.current = "";
            }}
          >
            <fieldset className="formstack" disabled={busy || !!created}>
              <h2>3. Nouveau dossier</h2>
              {result.rows.length > 0 && (
                <label className="atelierCheck">
                  <input name="distinctProject" type="checkbox" required />
                  J’ai vérifié les projets existants : il s’agit d’un projet
                  distinct.
                </label>
              )}
              <label>
                Nom du contact
                <input
                  name="display_name"
                  defaultValue={result.contact?.display_name || ""}
                  maxLength={100}
                />
              </label>
              <label>
                Modèle ou titre du projet
                <input name="project_label" required maxLength={150} />
              </label>
              <label>
                Brief du client
                <textarea name="brief" required maxLength={1500} />
              </label>
              <div className="atelierFields">
                <label>
                  Dimensions convenues
                  <input
                    name="dimensions"
                    maxLength={200}
                    placeholder="220 × 95 × 75 cm"
                  />
                </label>
                <label>
                  Finition
                  <input name="finish" maxLength={200} />
                </label>
                <label>
                  Piètement
                  <input name="base" maxLength={100} />
                </label>
                <label>
                  Pays de livraison
                  <input name="country" maxLength={100} />
                </label>
                <label>
                  Ville de livraison
                  <input name="city" maxLength={100} />
                </label>
                <label>
                  Langue du devis
                  <select name="language">
                    <option value="fr">Français</option>
                    <option value="ar">العربية</option>
                    <option value="en">English</option>
                  </select>
                </label>
              </div>
              <label>
                Responsable
                <select name="assigned_to" defaultValue={current}>
                  {staff.map((s) => (
                    <option key={s.user_id} value={s.user_id}>
                      {s.display_name}
                      {s.user_id === current ? " · moi" : ""}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Notes internes
                <textarea name="internal_notes" maxLength={1500} />
              </label>
              <p className="atelierHint">
                La destination ne détermine ni le tarif ni l’éligibilité à une
                offre. Le devis confirme les conditions.
              </p>
              <button className="btn yellow" disabled={busy || !!created}>
                {busy ? "Enregistrement…" : "Créer le dossier WhatsApp"}
              </button>
            </fieldset>
          </form>
        </>
      )}
    </>
  );
}
