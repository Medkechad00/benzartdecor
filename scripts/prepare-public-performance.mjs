import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import sharp from "sharp";
import wawoff2 from "wawoff2";
const digest = b => createHash("sha256").update(b).digest("hex");
const dir = ".local/cloudflare/";
export async function preparePublicPerformance() {
  mkdirSync(dir, { recursive: true });
  const map = {};
  // Only existing immutable public filesystem images. Never Supabase/media URLs.
  for (const name of readdirSync("public/photos/sections")) if (/\.(?:webp|png|jpe?g|avif)$/i.test(name)) {
    const src = "/photos/sections/" + name;
    map[src] = digest(readFileSync("public" + src)).slice(0, 20);
  }
  writeFileSync(dir + "public-image-sources.json", JSON.stringify(map));
  let css = "";
  const fonts = [];
  if (process.env.NEXT_PUBLIC_LICENSED_FONTS === "true") {
    for (const [name, weight] of [["regular", 400], ["bold", 700]]) {
      const source = readFileSync(`public/fonts/champagne-${name}.ttf`);
      const compressed = Buffer.from(await wawoff2.compress(source));
      const hash = digest(compressed), file = `champagne-${name}-${hash.slice(0, 16)}.woff2`;
      writeFileSync("public/fonts/" + file, compressed);
      css += `@font-face{font-family:BenzartWeb;src:url('/fonts/${file}') format('woff2');font-weight:${weight};font-style:normal;font-display:swap}\n`;
      fonts.push({ file, sourceBytes: source.length, bytes: compressed.length, sha256: hash });
    }
  }
  writeFileSync(dir + "public-fonts.css", css);
  writeFileSync(dir + "public-fonts.json", JSON.stringify(fonts));
  console.log("Public build font conversion: " + fonts.map(f => f.sourceBytes + " -> " + f.bytes).join(", "));
}
export async function finishPublicPerformance() {
  const config = JSON.parse(readFileSync(".next/images-manifest.json", "utf8")).images;
  const widths = [...new Set([...config.deviceSizes, ...config.imageSizes])];
  const sources = JSON.parse(readFileSync(dir + "public-image-sources.json", "utf8"));
  const output = ".open-next/assets/__benzart_images"; mkdirSync(output, { recursive: true });
  const rows = [];
  const inputs = Object.entries(sources).map(([src, key]) => ({ file: "public" + src, key }));
  const media = ".open-next/assets/_next/static/media";
  if (existsSync(media)) for (const name of readdirSync(media)) if (/\.(?:webp|png|jpe?g|avif)$/i.test(name)) inputs.push({ file: media + "/" + name, key: name });
  for (const { file, key } of inputs) {
    const info = await sharp(file).metadata();
    for (const width of widths) for (const quality of [75, 85]) {
      const target = output + `/${key}.w${width}.q${quality}.webp`;
      await sharp(file).rotate().resize({ width: Math.min(width, info.width), withoutEnlargement: true }).webp({ quality }).toFile(target);
      rows.push({ source: file, width, quality, bytes: readFileSync(target).length });
    }
  }
  const fonts = JSON.parse(readFileSync(dir + "public-fonts.json", "utf8"));
  const headers = JSON.parse(readFileSync(".next/routes-manifest.json", "utf8")).headers.find(h => h.source === "/:path*")?.headers || [];
  let rules = "/*\n" + headers.map(h => `  ${h.key}: ${h.value}`).join("\n") + "\n";
  for (const path of ["/_next/static/*", "/__benzart_images/*", "/type/*.woff2", ...fonts.map(f => "/fonts/" + f.file)])
    rules += `\n${path}\n  Cache-Control: public, max-age=31536000, immutable\n  X-Benzart-Render: static-direct\n`;
  writeFileSync(".open-next/assets/_headers", rules);
  writeFileSync(dir + "public-image-build.json", JSON.stringify({ inputs: inputs.length, variants: rows.length, widths, rows }));
  console.log(`Immutable public images prepared: ${inputs.length} sources, ${rows.length} WebP variants; no catalogue/private cache.`);
}
