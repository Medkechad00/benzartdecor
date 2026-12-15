const privateHeaders = { "Cache-Control": "private, no-store", "CDN-Cache-Control": "no-store", "Cloudflare-CDN-Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex, nofollow", "X-Benzart-Media-Engine": "direct-images" };
const reply = (status, body = null, type) => new Response(body, { status, headers: { ...privateHeaders, ...(type ? { "Content-Type": type } : {}) } });
const cataloguePath = /^\/media\/([\w-]+\.webp)\/?$/;

async function publicSource(path, env) {
  const origin = new URL(env.SUPABASE_URL);
  const loopback = u => u.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(u.hostname);
  const local = loopback(origin) && loopback(new URL(env.SITE_URL));
  if (!local && (origin.protocol !== "https:" || origin.hostname === "payfkahfedzyojexgbck.supabase.co" || origin.hostname !== env.BENZART_RECETTE_SUPABASE_REF + ".supabase.co")) throw Error("Unsafe media project");
  const response = await fetch(new URL("/rest/v1/rpc/bz_catalogue_media_visibility", origin), {
    method: "POST", headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: "Bearer " + env.SUPABASE_ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p_path: path }), cache: "no-store", signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error("Media authorization unavailable");
  const visible = await response.json();
  const recipe = (local && env.SITE_LIVE === "false") || (env.BENZART_DEPLOY_ENV === "recette" && env.SITE_LIVE === "false" && env.BENZART_PREPROD_FIXTURES === "true");
  if (visible.guide !== true && !visible.models?.some(m => recipe || (!m.id.startsWith("bd000000-0000-4000-8000-") && !m.demo))) return null;
  const stored = await fetch(new URL("/storage/v1/object/authenticated/catalogue/" + path, origin), {
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY, "Cache-Control": "no-cache" },
    cache: "no-store", signal: AbortSignal.timeout(20000),
  });
  if (stored.status === 400 || stored.status === 404) return null;
  if (!stored.ok) throw Error("Media bytes unavailable");
  if (Number(stored.headers.get("content-length")) > 8388608) { await stored.body?.cancel(); throw Error("Media size limit"); }
  return stored;
}

function supports(header, format) {
  return (header || "").toLowerCase().split(",").some(v => { const [type, ...params] = v.trim().split(";"); return type === format && !params.some(p => /^\s*q\s*=/.test(p) && Number(p.split("=")[1]) === 0); });
}

// No Next renderer, client JWT download, signed private URL, Cache API or shared
// transformed-byte cache. Fresh publication authorization precedes every read.
export async function fastPublicMedia(request, env, manifest) {
  const url = new URL(request.url), optimizer = url.pathname === "/_next/image/" || url.pathname === "/_next/image";
  if (!optimizer && !url.pathname.startsWith("/media/")) return null;
  if (!["GET", "HEAD"].includes(request.method)) return reply(405);
  try {
    let sourceURL = url, width, quality = 40, ratio;
    if (optimizer) {
      const source = url.searchParams.get("url");
      if (!source?.startsWith("/") || source.startsWith("//") || source.includes("\\")) return reply(400);
      sourceURL = new URL(source, url);
      if (/^\/photos-clients\/[a-f0-9-]{36}\/[a-f0-9-]{36}\/?$/i.test(sourceURL.pathname)) return null;
      width = Number(url.searchParams.get("w")); quality = Number(url.searchParams.get("q"));
      if (sourceURL.origin !== url.origin || !manifest.imageWidths?.includes(width) || ![75, 85].includes(quality) || sourceURL.search) return reply(400);
    } else {
      if (url.searchParams.has("hero")) return reply(404); // Component-review crop stays disabled on recipe.
      const mobile = url.searchParams.get("mobile");
      if (mobile !== null) { width = Number(mobile); ratio = 4 / 3; if (![400, 720, 1080, 1440].includes(width)) return reply(400); }
    }
    const match = cataloguePath.exec(sourceURL.pathname);
    let source;
    if (match) source = await publicSource(match[1], env);
    else if (optimizer && manifest.assets?.includes(sourceURL.pathname) && /\.(?:jpe?g|png|webp|avif)$/.test(sourceURL.pathname)) source = await env.ASSETS.fetch(new Request(sourceURL));
    else return reply(404);
    if (!source || source.status !== 200 || !source.body) return reply(404);
    if (request.method === "HEAD") { await source.body.cancel(); return reply(200, null, width ? (optimizer ? "image/webp" : "image/avif") : "image/webp"); }
    if (!width) return reply(200, request.method === "HEAD" ? null : source.body, "image/webp");
    const [metadata, pixels] = source.body.tee();
    const info = await env.IMAGES.info(metadata);
    if (!Number.isInteger(info.width) || !Number.isInteger(info.height) || info.width < 1 || info.height < 1 || info.width * info.height > 25000000) { await pixels.cancel(); return reply(400); }
    const transform = ratio ? { width: Math.min(width, info.width, Math.floor(info.height * ratio)), fit: "cover" } : { width: Math.min(width, info.width), fit: "scale-down" };
    if (ratio) transform.height = Math.max(1, Math.round(transform.width / ratio));
    const format = !optimizer ? "image/avif" : supports(request.headers.get("accept"), "image/webp") ? "image/webp" : supports(request.headers.get("accept"), "image/avif") ? "image/avif" : "image/png";
    const output = await env.IMAGES.input(pixels).transform(transform).output({ format, quality, anim: false });
    const encoded = output.response();
    if (!encoded.ok) return reply(503);
    const result = reply(200, request.method === "HEAD" ? null : encoded.body, format); result.headers.set("Vary", "Accept"); return result;
  } catch { return reply(503); }
}

export async function fastPublicAsset(request, env, manifest) {
  if (!["GET", "HEAD"].includes(request.method) || !manifest.assets?.includes(new URL(request.url).pathname)) return null;
  const headers = new Headers(request.headers); headers.delete("cookie"); headers.delete("authorization");
  const response = await env.ASSETS.fetch(new Request(request, { headers }));
  const result = new Response(response.body, response);
  result.headers.set("X-Benzart-Render", "static-file");
  for (const [key, value] of manifest.headers || []) result.headers.set(key, value);
  if (request.headers.has("cookie") || request.headers.has("authorization")) for (const key of ["Cache-Control", "CDN-Cache-Control", "Cloudflare-CDN-Cache-Control"]) result.headers.set(key, privateHeaders[key]);
  return result;
}
