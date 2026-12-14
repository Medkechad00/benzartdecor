import type { Model } from "./domain";
export function localReview(env: NodeJS.ProcessEnv) {
  const local = (url?: string) => {
    try {
      return ["127.0.0.1", "localhost", "[::1]"].includes(
        new URL(url || "").hostname,
      );
    } catch {
      return false;
    }
  };
  return (
    !env.VERCEL_ENV &&
    env.SITE_LIVE !== "true" &&
    local(env.SITE_URL) &&
    local(env.SUPABASE_URL)
  );
}
export function localComponentReview(env: NodeJS.ProcessEnv) {
  return env.BENZART_COMPONENT_REVIEW === "true" && localReview(env);
}
function cloudflareRecette(env: NodeJS.ProcessEnv) {
  if (env.BENZART_RUNTIME !== "cloudflare" || env.BENZART_DEPLOY_ENV !== "recette" ||
      env.SITE_LIVE !== "false" || env.NETLIFY || env.VERCEL_ENV) return false;
  const ref = env.BENZART_RECETTE_SUPABASE_REF;
  if (!ref || !/^[a-z]{20}$/.test(ref) || ref === "payfkahfedzyojexgbck") return false;
  try {
    const site = new URL(env.SITE_URL || ""), data = new URL(env.SUPABASE_URL || "");
    return site.protocol === "https:" && site.hostname.endsWith(".workers.dev") &&
      !site.username && !site.password && data.protocol === "https:" &&
      data.hostname === ref + ".supabase.co" && !data.username && !data.password;
  } catch { return false; }
}
export function previewFixturesEnabled(env: NodeJS.ProcessEnv) {
  return env.BENZART_PREPROD_FIXTURES === "true" &&
    ((env.VERCEL_ENV === "preview" && env.SITE_LIVE === "false") || cloudflareRecette(env));
}
export function publicModel(
  m: Model,
  review: boolean,
  previewFixtures = previewFixturesEnabled(process.env),
) {
  const seeded = m.id.startsWith("bd000000-0000-4000-8000-");
  const demo = m.config.prices.some((p) => p.demo);
  return (
    m.status === "publie" &&
    (review || (previewFixtures && cloudflareRecette(process.env)) ||
      (!seeded && (!demo || (previewFixtures && m.slug.startsWith("recette-")))))
  );
}
