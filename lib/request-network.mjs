import { isIP } from "node:net";

/** NETLIFY is a build flag; Functions expose SITE_ID, SITE_NAME and URL instead.
 * @param {NodeJS.ProcessEnv} environment
 */
export function netlifyRuntime(environment = process.env) {
  if (environment.NETLIFY === "true") return true;
  if (!/^[a-f0-9-]{36}$/i.test(environment.SITE_ID || "") || !environment.SITE_NAME) return false;
  try { return new URL(environment.URL || "").protocol === "https:"; } catch { return false; }
}

/**
 * Only deployment-owned headers are trusted, and only on that deployment platform.
 * Missing/invalid addresses use the shared bounded quota in http.ts.
 * @param {Request} request
 * @param {NodeJS.ProcessEnv} environment
 */
export function trustedRequestAddress(request, environment = process.env) {
  const value = environment.BENZART_RUNTIME === "cloudflare"
    ? request.headers.get("x-benzart-worker-ip")?.trim()
    : environment.VERCEL === "1"
    ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    : netlifyRuntime(environment)
      ? request.headers.get("x-nf-client-connection-ip")?.trim()
      : undefined;
  return value && isIP(value) ? value : undefined;
}
