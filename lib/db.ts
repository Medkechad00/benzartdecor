import "server-only";
import { phase } from "./flow-trace";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { unstable_cache } from "next/cache";
import { buildSnapshotRows } from "./build-snapshot";
import { translationReady } from "./languages";
import type { CatalogueModel } from "./catalogue-display";
import type { Database } from "./database";
import { localComponentReview, localReview, previewFixturesEnabled, publicModel } from "./publication";
export const review = localReview(process.env);
export const componentReview = localComponentReview(process.env);
const previewFixtures = previewFixturesEnabled(process.env);
export const live = process.env.SITE_LIVE === "true";
const previewHost = process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL;
export const origin = process.env.SITE_URL || (previewHost ? `https://${previewHost}` : "http://127.0.0.1:3000");
export const indexable = live && process.env.VERCEL_ENV !== "preview";
const uncachedFetch: typeof fetch = (input, init) => fetch(input, { ...init, cache: "no-store" });
export function db(token?: string, uncached = false) {
  return createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: token || uncached ? {
        ...(token ? { headers: { Authorization: "Bearer " + token } } : {}),
        ...(uncached ? { fetch: uncachedFetch } : {}),
      } : undefined,
    },
  );
}
export function internal(role: "intake" | "worker") {
  const key =
    role === "intake" ? process.env.INTAKE_JWT : process.env.WORKER_JWT;
  if (!key) throw Error("Missing internal identity");
  return db(key);
}
export function service(uncached = false) {
  return createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      ...(uncached ? { global: { fetch: uncachedFetch } } : {}),
    },
  );
}
export class Problem extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function admin() {
  const token = (await cookies()).get("bd-access")?.value;
  if (!token) throw new Problem(401, "Connectez-vous à l’espace atelier.");
  const client = phase("auth.client", () => db(token, true));
  const {
    data: { user },
    error,
  } = await phase("auth.user", () => client.auth.getUser(token));
  if (error || !user)
    throw new Problem(401, "Session expirée. Reconnectez-vous.");
  const role = await phase("auth.role-session", () => client.rpc("is_admin"));
  if (role.error || role.data !== true)
    throw new Problem(
      403,
      "Accès réservé aux administrateurs avec double authentification.",
    );
  return { client, user, token };
}
export async function published(): Promise<CatalogueModel[]> {
  const captured = buildSnapshotRows<CatalogueModel>("models");
  const { data, error } = captured ? { data: captured, error: null } : await db()
    .from("models")
    .select("id,category,slug,name,config,version,status,created_at,published_at")
    .eq("status", "publie")
    .order("created_at")
    .order("id");
  if (error) throw error;
  return (data as CatalogueModel[])
    .filter((m) => publicModel(m, review))
    .map((m) => ({
      ...m,
      config: {
        ...m.config,
        translations: Object.fromEntries(
          Object.entries(m.config.translations ?? {}).filter(
            ([lang]) =>
              (lang === "en" || lang === "ar") && translationReady(m, lang),
          ),
        ),
      },
    }));
}
export const catalog = unstable_cache(
  published,
  ["bz-catalog-v6", review ? "local" : previewFixtures ? "preview-recette" : "public"],
  {
    tags: ["catalogue"],
    revalidate: 60,
  },
);
export type Settings = {
  whatsapp: string | null;
  email: string;
  instagram: string | null;
  pinterest?: string | null;
  version: number;
};
export const settings = unstable_cache(
  async (): Promise<Settings> => {
    const captured = buildSnapshotRows<Settings>("site_settings");
    if (captured) { if (captured.length !== 1) throw Error("Missing snapshot settings"); return captured[0]; }
    const { data, error } = await db().from("site_settings")
      .select("whatsapp,email,instagram,pinterest,version").eq("id", 1).single();
    if (error) throw error;
    return data;
  },
  ["bz-settings-v3"],
  { tags: ["contacts"], revalidate: 60 },
);
