import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { unstable_cache } from "next/cache";
import { translationReady } from "./languages";
import type { Model } from "./domain";
import { localReview, publicModel } from "./publication";
export const review = localReview(process.env);
export const live = process.env.SITE_LIVE === "true";
export const origin = process.env.SITE_URL || "http://127.0.0.1:3000";
export const indexable = live && process.env.VERCEL_ENV !== "preview";
export function db(token?: string) {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: token
        ? { headers: { Authorization: "Bearer " + token } }
        : undefined,
    },
  );
}
export function internal(role: "intake" | "worker") {
  const key =
    role === "intake" ? process.env.INTAKE_JWT : process.env.WORKER_JWT;
  if (!key) throw Error("Missing internal identity");
  return db(key);
}
export function service() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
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
  const client = db(token);
  const {
    data: { user },
    error,
  } = await client.auth.getUser(token);
  if (error || !user)
    throw new Problem(401, "Session expirée. Reconnectez-vous.");
  const role = await client.rpc("is_admin");
  if (role.error || role.data !== true)
    throw new Problem(
      403,
      "Accès réservé aux administrateurs avec double authentification.",
    );
  return { client, user, token };
}
export async function published(): Promise<Model[]> {
  const { data, error } = await db()
    .from("models")
    .select("id,category,slug,name,config,version,status")
    .eq("status", "publie")
    .order("created_at")
    .order("id");
  if (error) throw error;
  return (data as Model[])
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
  ["bz-catalog-v4", review ? "local" : "public"],
  {
    tags: ["catalogue"],
    revalidate: 60,
  },
);
export type Settings = {
  whatsapp: string | null;
  email: string;
  instagram: string | null;
  version: number;
};
export const settings = unstable_cache(
  async (): Promise<Settings> => {
    const { data, error } = await db()
      .from("site_settings")
      .select("whatsapp,email,instagram,version")
      .eq("id", 1)
      .single();
    if (error) throw error;
    return data;
  },
  ["bz-settings-v1"],
  { tags: ["contacts"], revalidate: 60 },
);
