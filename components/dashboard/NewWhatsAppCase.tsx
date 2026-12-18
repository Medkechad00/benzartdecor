"use client";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { post } from "@/lib/web";
import type { statuses } from "@/lib/domain";
import { BackLink, Chevron, DeskTitle, inquiryStatus } from "./Workshop";
import { Problem, failure, type Failure } from "./Problem";

type Match = {
  reference: string;
  status: keyof typeof statuses;
  note: string;
  orders?: { id: string } | null;
  project_details?: { project_label?: string } | null;
};

export function NewWhatsAppCase({ staff, current }: { staff: { user_id: string; display_name: string }[]; current: string }) {
  const [result, setResult] = useState<{ phone: string; rows: Match[]; more: boolean; contact: { display_name: string } | null }>();
  const [busy, setBusy] = useState<"" | "lookup" | "create">("");
  const [problem, setProblem] = useState<{ at: "lookup" | "create"; value: Failure }>();
  const [created, setCreated] = useState("");
  const [ready, setReady] = useState(false);
  const key = useRef(""), submitted = useRef(false);
  useEffect(() => setReady(true), []);

  async function lookup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const phone = new FormData(e.currentTarget).get("phone");
    setBusy("lookup");
    setProblem(undefined);
    setResult(undefined);
    key.current = "";
    try {
      setResult(await post("admin/recherche", { phone }));
    } catch (error) {
      setProblem({ at: "lookup", value: failure(error) });
    } finally {
      setBusy("");
    }
  }

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitted.current || !result) return;
    submitted.current = true;
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const distinctProject = fields.distinctProject === "on";
    delete fields.distinctProject;
    setBusy("create");
    setProblem(undefined);
    key.current ||= crypto.randomUUID();
    try {
      const r = await post<{ reference: string }>("admin/dossier", { key: key.current, phone: result.phone, details: fields, distinctProject });
      setCreated(r.reference);
      location.assign("/dashboard/demandes/" + r.reference + "/");
    } catch (error) {
      setProblem({ at: "create", value: failure(error) });
      submitted.current = false;
    } finally {
      setBusy("");
    }
  }

  return <>
    <BackLink href="/dashboard/">Bureau</BackLink>
    <DeskTitle title="Nouvelle demande WhatsApp" lede="Vérifiez d’abord le numéro : le contact a peut-être déjà un projet." />
    <div className="deskIntake">
      <form onSubmit={lookup} className="atelierCard formstack" aria-busy={busy === "lookup"}>
        <h2>1. Numéro WhatsApp</h2>
        <div className="deskLookup">
          <label>Numéro du client
            <input type="tel" name="phone" required placeholder="06 00 00 00 00 ou +33…" dir="ltr" autoComplete="off" aria-describedby="intake-phone" />
          </label>
          <button className={result ? "btn light" : "btn yellow"} disabled={!!busy || !ready}><Search size={17} aria-hidden="true" /> Rechercher le contact</button>
        </div>
        <p className="atelierHint" id="intake-phone">La recherche ne crée rien. Pour un numéro étranger, gardez l’indicatif.</p>
        {problem?.at === "lookup" && <Problem value={problem.value} />}
      </form>
      {result && <>
        <section className="atelierCard" aria-live="polite">
          <h2>2. {result.rows.length ? "Contact et projets existants" : "Nouveau contact"}</h2>
          <p>{result.contact?.display_name && <><bdi>{result.contact.display_name}</bdi> · </>}<bdi dir="ltr">{result.phone}</bdi></p>
          {result.rows.length ? <>
            <p className="atelierHint">Si la conversation concerne un de ces projets, ouvrez-le.</p>
            <div className="atelierGroup"><ul className="deskRows">{result.rows.map((r) => <li key={r.reference}><a className="deskRow" href={"/dashboard/demandes/" + r.reference + "/"}>
              <span className="deskRowMain"><strong dir="auto" className="deskClamp">{r.project_details?.project_label || r.note || "Projet historique"}</strong><span>{r.reference} · {inquiryStatus(r.status, !!r.orders)}</span></span><span /><Chevron />
            </a></li>)}</ul></div>
          </> : <p className="atelierHint">Aucun projet enregistré pour ce numéro.</p>}
          {result.more && <p className="atelierHint">D’autres dossiers existent. <a className="textlink" href={"/dashboard/demandes/?q=" + encodeURIComponent(result.phone)}>Voir tous les projets de ce numéro</a></p>}
        </section>
        <form onSubmit={create} className="atelierCard" aria-busy={busy === "create"} onChange={() => { key.current = ""; }}>
          <fieldset className="formstack" disabled={!!busy || !!created}>
            <h2>3. Nouveau dossier</h2>
            {result.rows.length > 0 && <label className="atelierCheck">
              <input name="distinctProject" type="checkbox" required />
              <span>J’ai vérifié les projets existants : il s’agit d’un projet distinct.</span>
            </label>}
            <div className="deskFormPart">
              <div className="atelierFields">
                <label>Nom du contact<input name="display_name" defaultValue={result.contact?.display_name || ""} maxLength={100} dir="auto" autoComplete="off" /></label>
                <label>Modèle ou titre du projet<input name="project_label" required maxLength={150} dir="auto" /></label>
              </div>
              <label>Brief du client<textarea name="brief" required maxLength={1500} dir="auto" /></label>
            </div>
            <div className="deskFormPart">
              <h3>Configuration, si elle est déjà convenue</h3>
              <div className="atelierFields">
                <label>Dimensions convenues<input name="dimensions" maxLength={200} placeholder="220 × 95 × 75 cm" /></label>
                <label>Finition<input name="finish" maxLength={200} dir="auto" /></label>
                <label>Piètement<input name="base" maxLength={100} dir="auto" /></label>
                <label>Langue du devis<select name="language"><option value="fr">Français</option><option value="ar">العربية</option><option value="en">English</option></select></label>
                <label>Ville de livraison<input name="city" maxLength={100} dir="auto" /></label>
                <label>Pays de livraison<input name="country" maxLength={100} dir="auto" /></label>
              </div>
              <p className="atelierHint">La destination ne fixe aucun tarif. Le devis confirme les conditions.</p>
            </div>
            <div className="deskFormPart">
              <h3>Suivi interne</h3>
              <label>Responsable<select name="assigned_to" defaultValue={current}>{staff.map((s) => <option key={s.user_id} value={s.user_id}>{s.display_name}{s.user_id === current ? " · moi" : ""}</option>)}</select></label>
              <label>Notes internes<textarea name="internal_notes" maxLength={1500} dir="auto" /></label>
            </div>
            <button className="btn yellow" disabled={!!busy || !!created}>{busy === "create" ? "Enregistrement…" : "Créer le dossier WhatsApp"}</button>
          </fieldset>
          {problem?.at === "create" && <Problem value={problem.value} onReload={() => location.reload()} />}
          {created && <p role="status" className="deskDone">Dossier créé. <a className="textlink" href={"/dashboard/demandes/" + created + "/"}>Ouvrir {created}</a></p>}
        </form>
      </>}
    </div>
  </>;
}
