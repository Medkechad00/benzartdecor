// Missing-cookie denial only. A cookie's presence never authenticates its owner:
// every request carrying one still goes through fresh Auth/session/RLS checks.
export function guestMediaDenial(request, securityHeaders = []) {
  if (request.method !== "GET" || !/^\/api\/admin\/(?:image|media)\/?$/.test(new URL(request.url).pathname)) return null;
  if (/(?:^|;\s*)bd-access=[^;]+/.test(request.headers.get("cookie") || "")) return null;
  return Response.json({ error: "Connectez-vous à l’espace atelier." }, { status: 401, headers: {
    ...Object.fromEntries(securityHeaders), "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store", "CDN-Cache-Control": "no-store", "Cloudflare-CDN-Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow", "X-Benzart-Auth-Gate": "missing-cookie",
  } });
}
