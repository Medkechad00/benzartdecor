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
export function publicModel(m: Model, review: boolean) {
  return (
    m.status === "publie" &&
    (review ||
      (!m.id.startsWith("bd000000-0000-4000-8000-") &&
        !m.config.prices.some((p) => p.demo)))
  );
}
