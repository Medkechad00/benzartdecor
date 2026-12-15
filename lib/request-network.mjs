import { isIP } from "node:net";

/**
 * Only deployment-owned headers are trusted, and only on that deployment platform.
 * Missing/invalid addresses use the shared bounded quota in http.ts.
 * @param {Request} request
 * @param {NodeJS.ProcessEnv} environment
 */
export function trustedRequestAddress(request, environment = process.env) {
  const value = environment.VERCEL === "1"
    ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
      : undefined;
  return value && isIP(value) ? value : undefined;
}
