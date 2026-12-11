export const config = { schedule: "*/5 * * * *" };

export default async function maintenance() {
  const { CRON_SECRET, SITE_URL } = process.env;
  if (!CRON_SECRET) return new Response(null, { status: 204 });
  const endpoint = new URL("/api/maintenance/?scheduled=netlify", SITE_URL);
  if (endpoint.protocol !== "https:") throw Error("An HTTPS SITE_URL is required for scheduled maintenance");
  const response = await fetch(endpoint, {
    headers: { authorization: `Bearer ${CRON_SECRET}` },
    redirect: "error",
    signal: AbortSignal.timeout(25_000),
  });
  if (!response.ok) throw Error(`Benzart maintenance returned HTTP ${response.status}`);
  return new Response(null, { status: 204 });
}
