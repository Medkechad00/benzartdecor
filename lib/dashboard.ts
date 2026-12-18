import { admin, Problem } from "./db";
import { redirect } from "next/navigation";
import { statuses, phoneSchema } from "./domain";
import { cache } from "react";
export const staff = cache(async () => {
  try {
    return await admin();
  } catch (e) {
    if (e instanceof Problem) redirect("/dashboard/connexion/");
    throw e;
  }
});
const deskDate = new Intl.DateTimeFormat("fr-MA", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Casablanca",
  });
export function date(s: string) {
  return deskDate.format(new Date(s));
}

export const sources = ["google", "instagram", "direct", "autre", "inconnue"];
// Keep name punctuation such as “Samira — recette”; exclude filter delimiters.
export const searchTerm=(value:string)=>value.trim().slice(0,80).replace(/[^\p{L}\p{N} +\p{Pd}’']/gu,'');

export async function deskInquiries(client: Awaited<ReturnType<typeof staff>>["client"], filters: Record<string, string | undefined>) {
  let query = client.from("inquiries").select("id,reference,status,created_at,snapshot,project_details,orders(id)")
    .order("created_at", { ascending: false }).order("id", { ascending: false }).limit(26);
  const params = new URLSearchParams();
  if(filters.canal==='whatsapp')query=query.eq('channel','whatsapp').not('created_by','is',null);
  const search = (filters.q||'').trim().slice(0,80);
  if (search) {
    params.set('q', search);
    const phone = phoneSchema.safeParse(search);
    if(phone.success) query=query.eq('phone',phone.data);
    else {
      const safe=searchTerm(search);
      if(safe) query=query.or(`reference.ilike.%${safe}%,note.ilike.%${safe}%,project_details->>display_name.ilike.%${safe}%,project_details->>project_label.ilike.%${safe}%`);
      else query=query.eq('reference','');
    }
  }
  if(filters.responsable && /^[a-f0-9-]{36}$/i.test(filters.responsable)) {params.set('responsable',filters.responsable);query=query.eq('assigned_to',filters.responsable);}
  if (filters.statut && Object.hasOwn(statuses, filters.statut)) {
    params.set("statut", filters.statut);
    query = query.eq("status", filters.statut);
  }
  if (filters.source && sources.includes(filters.source)) {
    params.set("source", filters.source);
    query = query.eq("source", filters.source);
  }
  if (filters.apres && filters.id && /^[\dT:.+Z-]+$/.test(filters.apres) && /^[\da-f-]{36}$/.test(filters.id)) {
    params.set("apres", filters.apres);
    params.set("id", filters.id);
    query = query.or(`created_at.lt.${filters.apres},and(created_at.eq.${filters.apres},id.lt.${filters.id})`);
  }
  const { data, error } = await query;
  if (error) throw error;
  const rows = data.slice(0, 25);
  return { rows, params, hasNext: data.length > rows.length };
}
