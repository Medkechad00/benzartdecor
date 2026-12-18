"use client";
import type { CaseDetails } from "@/lib/atelier";
import { MutationForm } from "./AtelierForms";
export function EditAtelierCase({ inquiry, revision, details, staff }: { inquiry:string;revision:number;details:CaseDetails;staff:{user_id:string;display_name:string}[] }) {
  return <details className="atelierCard atelierDisclosure"><summary>Modifier le projet et les notes</summary>
    <MutationForm key={revision} action="admin/atelier/dossier" payload={f=>({inquiry,expected:revision,details:Object.fromEntries(f)})} label="Enregistrer le projet">
      <div className="atelierFields">{([['display_name','Nom du contact',100],['project_label','Modèle ou titre du projet',150],['dimensions','Dimensions convenues',200],['finish','Finition',200],['base','Piètement',100],['country','Pays de livraison',100],['city','Ville de livraison',100]] as const).map(([k,label,max])=><label key={k}>{label}<input name={k} maxLength={max} required={k==='project_label'} dir="auto" defaultValue={details[k]}/></label>)}</div>
      <label>Brief du client<textarea dir="auto" name="brief" maxLength={1500} required defaultValue={details.brief}/></label>
      <label>Notes internes<textarea dir="auto" name="internal_notes" maxLength={1500} defaultValue={details.internal_notes}/></label>
      <label>Langue du devis<select name="language" defaultValue={details.language}><option value="fr">Français</option><option value="en">English</option><option value="ar">العربية</option></select></label>
      <label>Responsable<select name="assigned_to" defaultValue={details.assigned_to}><option value="">Non affecté</option>{details.assigned_to&&!staff.some(s=>s.user_id===details.assigned_to)&&<option value={details.assigned_to}>Membre inactif — réaffecter</option>}{staff.map(s=><option value={s.user_id} key={s.user_id}>{s.display_name}</option>)}</select></label>
      <p className="atelierHint">L’origine de la demande et les devis finalisés restent inchangés.</p>
    </MutationForm>
  </details>;
}
