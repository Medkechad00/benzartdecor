import { track as vercelTrack } from "@vercel/analytics";
import type { Language } from "./languages";
import { allowedPath } from "./domain";
import { audienceMeasurementAllowed } from "./audience-consent";
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function post<T = Record<string, unknown>>(
  path: string,
  data: unknown,
): Promise<T> {
  const r = await fetch("/api/" + path + "/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const j = await r
    .json()
    .catch(() => ({ error: "Connexion interrompue. Réessayez." }));
  if (!r.ok)
    throw new ApiError(r.status, j.error || "Réessayez dans un instant.");
  return j;
}
export function attribution() {
  try {
    const saved = sessionStorage.getItem("bd-entry");
    if (saved) return JSON.parse(saved);
    const q =
      new URLSearchParams(location.search).get("utm_source")?.toLowerCase() ||
      "";
    let host = "";
    if (document.referrer) host = new URL(document.referrer).hostname;
    const source =
      /^instagram$/.test(q) || /(^|\.)instagram\.com$/.test(host)
        ? "instagram"
        : q === "google" || /(^|\.)google\.[a-z.]+$/.test(host)
          ? "google"
          : !host && !q
            ? "direct"
            : "autre";
    const value = {
      source,
      landing: allowedPath(location.pathname) ? location.pathname : "/",
    };
    sessionStorage.setItem("bd-entry", JSON.stringify(value));
    return value;
  } catch {
    return { source: "inconnue", landing: "/" };
  }
}
export function track(
  name: "view_item" | "estimate_view" | "whatsapp_click" | "generate_lead",
  category?: string,
  model?: string,
  language: Language = "fr",
) {
  if (!audienceMeasurementAllowed()) return;
  const w = window as Window & { gtag?: (...args: unknown[]) => void };
  const params = {
    language,
    ...(category ? { item_category: category } : {}),
    ...(model ? { item_id: model } : {}),
  };
  w.gtag?.("event", name, params);
  if (
    process.env.NEXT_PUBLIC_VERCEL_ANALYTICS === "true"
  )
    vercelTrack(name, params);
}
export async function upload(file: File, isAdmin = false, storyId?: string) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 8388608
  )
    throw Error("Choisissez un JPEG, PNG ou WebP de 8 Mio maximum.");
  const prefix = storyId
    ? "admin/temoignage/photo/"
    : (isAdmin ? "admin/" : "") + "photo/";
  const { url, ticket } = await post<{ url: string; ticket: string }>(
    prefix + "reserver",
    { type: file.type, size: file.size, storyId },
  );
  const put = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": file.type, "x-upsert": "false" },
    body: file,
  });
  if (!put.ok) throw Error("La photo n’a pas été transférée. Réessayez.");
  return post<{ id: string; path: string; width: number; height: number }>(
    prefix + "valider",
    { ticket },
  );
}
