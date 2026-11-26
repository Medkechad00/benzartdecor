import { admin, Problem } from "./db";
import { redirect } from "next/navigation";
export async function staff() {
  try {
    return await admin();
  } catch (e) {
    if (e instanceof Problem) redirect("/dashboard/connexion/");
    throw e;
  }
}
export function date(s: string) {
  return new Intl.DateTimeFormat("fr-MA", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Casablanca",
  }).format(new Date(s));
}
