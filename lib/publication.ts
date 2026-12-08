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
export function previewFixturesEnabled(env: NodeJS.ProcessEnv) {
  return env.VERCEL_ENV === "preview" && env.SITE_LIVE === "false" &&
    env.BENZART_PREPROD_FIXTURES === "true";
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
    (review || (!seeded && (!demo || (previewFixtures && m.slug.startsWith("recette-")))))
  );
}
