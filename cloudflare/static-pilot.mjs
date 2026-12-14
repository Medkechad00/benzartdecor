// Only anonymous, build-time public snapshots belong in this manifest.
// Keep this ahead of OpenNext: no server render or database read on this path.
export async function staticPilot(request, env, manifest) {
  const url = new URL(request.url);
  const page = manifest.pages[url.pathname];
  if (!page || !["GET", "HEAD"].includes(request.method)) return null;
  const rsc = request.headers.get("rsc") === "1";
  const file = rsc ? page.rsc : page.html;
  const headers = new Headers(manifest.headers);
  headers.set("Cache-Control", "private, no-store");
  headers.set("CDN-Cache-Control", "no-store");
  headers.set("Cloudflare-CDN-Cache-Control", "no-store");
  headers.set("X-Benzart-Render", "static-asset");
  headers.set("X-Benzart-Snapshot", manifest.sha);
  headers.set("Vary", "RSC");
  if (!file || page.status === 404) {
    headers.set("Content-Type", "text/html; charset=utf-8");
    return new Response(request.method === "HEAD" ? null : "<!doctype html><title>404</title><h1>404</h1>", { status: 404, headers });
  }
  const asset = await env.ASSETS.fetch(new Request(new URL(file.path, url), { method: request.method }));
  // Fail closed if packaging is incomplete; never silently fall back to SSR.
  if (asset.status !== 200) return new Response(null, { status: 503, headers });
  headers.set("Content-Type", rsc ? "text/x-component; charset=utf-8" : "text/html; charset=utf-8");
  headers.set("X-Benzart-Asset-SHA256", file.sha256);
  return new Response(asset.body, { status: 200, headers });
}
