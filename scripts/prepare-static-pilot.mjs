import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

// Deliberately fixed to this six-page recipe pilot. No full-site export.
export const pilotRoutes = [
  "/tables-basses/ronde-fumee/",
  "/en/coffee-tables/ronde-fumee/",
  "/ar/tawilat-qahwa/ronde-fumee/",
  "/guides/devis-table-sur-mesure/",
  "/en/guides/custom-table-quote/",
  "/ar/adilla/talab-ard-sier-tawila/",
];

export function prepareStaticPilot() {
  if (process.env.SITE_LIVE !== "false" || process.env.BENZART_DEPLOY_ENV !== "recette") throw Error("Static pilot is recipe only");
  const prerender = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8"));
  const routes = JSON.parse(readFileSync(".next/routes-manifest.json", "utf8"));
  const headers = routes.headers.find(row => row.source === "/:path*")?.headers;
  if (!headers?.some(row => row.key.toLowerCase() === "x-robots-tag" && row.value.includes("noindex"))) throw Error("Missing recipe security headers");
  const manifest = {
    sha: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
    headers: headers.map(({ key, value }) => [key, value]),
    pages: {},
  };
  const folder = ".open-next/assets/__benzart_pilot";
  mkdirSync(folder, { recursive: true });
  for (const [i, route] of pilotRoutes.entries()) {
    const key = route.replace(/\/$/, "");
    const status = prerender.routes[key]
      ? JSON.parse(readFileSync(".next/server/app" + key + ".meta", "utf8")).status ?? 200
      : 404;
    if (status === 404) {
      // A removed publication is absent from generateStaticParams. Keep an
      // explicit tombstone so this URL cannot fall through to dynamic SSR.
      manifest.pages[route] = { status: 404 };
      continue;
    }
    if (status !== 200) throw Error("Unexpected snapshot status: " + route);
    const page = { status: 200 };
    for (const extension of ["html", "rsc"]) {
      const source = ".next/server/app" + key + "." + extension;
      const bytes = readFileSync(source);
      if (extension === "html" && !bytes.includes(Buffer.from('rel="canonical"'))) throw Error("Snapshot lacks canonical: " + route);
      const name = i + "." + extension;
      copyFileSync(source, folder + "/" + name);
      page[extension] = { path: "/__benzart_pilot/" + name, sha256: createHash("sha256").update(bytes).digest("hex") };
    }
    manifest.pages[route] = page;
  }
  writeFileSync(".open-next/pilot-manifest.mjs", "export default " + JSON.stringify(manifest) + ";\n");
  console.log("Static recipe pilot packaged: " + Object.values(manifest.pages).filter(p => p.status === 200).length + "/6 published snapshots");
  return manifest;
}
