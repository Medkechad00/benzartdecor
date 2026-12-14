import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
export const pilotRoutes = ["/tables-basses/ronde-fumee/", "/en/coffee-tables/ronde-fumee/", "/ar/tawilat-qahwa/ronde-fumee/", "/guides/devis-table-sur-mesure/", "/en/guides/custom-table-quote/", "/ar/adilla/talab-ard-sier-tawila/"];
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
export function prepareStaticPilot() {
  writeFileSync(".local/cloudflare/build-ready.json", JSON.stringify({ ready: false }));
  if (process.env.SITE_LIVE !== "false" || process.env.BENZART_DEPLOY_ENV !== "recette") throw Error("Snapshots are recipe only");
  const captured = JSON.parse(readFileSync(process.env.BENZART_PUBLIC_SNAPSHOT_FILE, "utf8"));
  if (digest(JSON.stringify(captured.data)) !== captured.revision) throw Error("Snapshot changed during build");
  const prerender = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8"));
  const routes = JSON.parse(readFileSync(".next/routes-manifest.json", "utf8"));
  const headers = routes.headers.find(row => row.source === "/:path*")?.headers;
  if (!headers?.some(row => row.key.toLowerCase() === "x-robots-tag" && row.value.includes("noindex"))) throw Error("Missing recipe security headers");
  const xml = readFileSync(".next/server/app/sitemap.xml.body", "utf8");
  const origin = new URL(process.env.SITE_URL).origin;
  const inventory = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => {
    const url = new URL(loc.replaceAll("&amp;", "&"));
    if (url.origin !== origin || /^\/(?:api|dashboard|media|_next)(?:\/|$)/.test(url.pathname)) throw Error("Non-public sitemap URL");
    return url.pathname;
  }))].sort();
  if (!inventory.length) throw Error("Empty public inventory");
  const manifest = { sha: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(), revision: captured.revision,
    headers: headers.map(({ key, value }) => [key, value]), pages: {}, inventory,
    redirects: Object.fromEntries(routes.redirects.filter(r => !r.source.includes(":" ) && r.destination.startsWith("/")).map(r => [r.source.replace(/\/$/, ""), r.destination])), assets: [] };
  const folder = ".open-next/assets/__benzart_pilot"; mkdirSync(folder, { recursive: true });
  const pack = (source, name) => { const bytes = readFileSync(source); copyFileSync(source, folder + "/" + name); return { path: "/__benzart_pilot/" + name, sha256: digest(bytes) }; };
  for (const [i, route] of inventory.entries()) {
    const key = route === "/" ? "/" : route.replace(/\/$/, "");
    const base = ".next/server/app" + (key === "/" ? "/index" : key);
    if (!prerender.routes[key] || (JSON.parse(readFileSync(base + ".meta", "utf8")).status ?? 200) !== 200) throw Error("Sitemap page is not a successful prerender: " + route);
    const html = readFileSync(base + ".html", "utf8");
    if (!html.includes('rel="canonical" href="' + origin + route + '"')) throw Error("Incorrect snapshot canonical: " + route);
    manifest.pages[route] = { status: 200, html: pack(base + ".html", i + ".html"), rsc: pack(base + ".rsc", i + ".rsc") };
  }
  const previous = existsSync(".local/cloudflare/previous-public-paths.json") ? JSON.parse(readFileSync(".local/cloudflare/previous-public-paths.json", "utf8")) : pilotRoutes;
  for (const route of previous) if (!manifest.pages[route]) manifest.pages[route] = { status: 404 };
  manifest.pages["/sitemap.xml"] = { status: 200, contentType: "application/xml; charset=utf-8", html: pack(".next/server/app/sitemap.xml.body", "sitemap.xml") };
  if (existsSync(".next/server/app/robots.txt.body")) manifest.pages["/robots.txt"] = { status: 200, contentType: "text/plain; charset=utf-8", html: pack(".next/server/app/robots.txt.body", "robots.txt") };
  const walk = (folder, prefix = "") => readdirSync(folder, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(folder + "/" + e.name, prefix + e.name + "/") : ["/" + prefix + e.name]);
  manifest.assets = walk(".open-next/assets").filter(p => !p.startsWith("/__benzart_pilot/") && /\.(?:js|css|woff2?|ttf|webp|avif|jpe?g|png|svg|ico)$/.test(p));
  const images = JSON.parse(readFileSync(".next/images-manifest.json", "utf8")).images;
  manifest.imageWidths = [...new Set([...images.deviceSizes, ...images.imageSizes])];
  writeFileSync(".open-next/pilot-manifest.mjs", "export default " + JSON.stringify(manifest) + ";\n");
  writeFileSync(".local/cloudflare/build-ready.json", JSON.stringify({ ready: true, sha: manifest.sha, revision: manifest.revision, inventory, manifestHash: digest(JSON.stringify(manifest)) }));
  console.log("Public snapshot packaged: " + inventory.length + " HTML, same-revision sitemap " + captured.revision);
  return manifest;
}
