import { admin, Problem } from "./db";
import { redirect } from "next/navigation";
import { statuses } from "./domain";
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

export async function deskInquiries(client: Awaited<ReturnType<typeof staff>>["client"], filters: Record<string, string | undefined>) {
  let query = client.from("inquiries").select("id,reference,status,created_at,snapshot")
    .order("created_at", { ascending: false }).order("id", { ascending: false }).limit(26);
  const params = new URLSearchParams();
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
