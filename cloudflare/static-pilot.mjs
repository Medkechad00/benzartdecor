// Only anonymous, build-time public snapshots belong in this manifest.
// Keep this ahead of OpenNext: no server render or database read on this path.
export async function staticPilot(request, env, manifest) {
  const url = new URL(request.url);
  if (!["GET", "HEAD"].includes(request.method)) return null;
  const redirect = manifest.redirects?.[url.pathname.replace(/\/$/, "")];
  if (redirect) return new Response(null, { status: 308, headers: { Location: redirect + url.search, "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "private, no-store" } });
  if (!url.pathname.endsWith("/") && manifest.pages[url.pathname + "/"]) return new Response(null, { status: 308, headers: { Location: url.pathname + "/" + url.search, "Cache-Control": "private, no-store" } });
  const publicDocument = manifest.inventory && !/^\/(?:api|dashboard|media|photos-clients|_next|__benzart_pilot|fonts)(?:\/|$)/.test(url.pathname) && !url.pathname.includes(".");
  const page = manifest.pages[url.pathname] ?? (publicDocument ? { status: 404 } : null);
  if (!page) return null;
  const rsc = request.headers.get("rsc") === "1";
  const file = rsc ? page.rsc : page.html;
  const headers = new Headers(manifest.headers);
  headers.set("Cache-Control", "private, no-store");
  headers.set("CDN-Cache-Control", "no-store");
  headers.set("Cloudflare-CDN-Cache-Control", "no-store");
  headers.set("X-Benzart-Render", "static-asset");
  headers.set("X-Benzart-Snapshot", manifest.sha);
  if (manifest.revision) headers.set("X-Benzart-Data-Revision", manifest.revision);
  headers.set("Vary", "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Url");
  if (!file || page.status === 404) {
    headers.set("Content-Type", "text/html; charset=utf-8");
    return new Response(request.method === "HEAD" ? null : "<!doctype html><title>404</title><h1>404</h1>", { status: 404, headers });
  }
  const asset = await env.ASSETS.fetch(new Request(new URL(file.path, url), { method: request.method }));
  // Fail closed if packaging is incomplete; never silently fall back to SSR.
  if (asset.status !== 200) return new Response(null, { status: 503, headers });
  headers.set("Content-Type", rsc ? "text/x-component; charset=utf-8" : page.contentType || "text/html; charset=utf-8");
  headers.set("X-Benzart-Asset-SHA256", file.sha256);
  return new Response(asset.body, { status: 200, headers });
}
