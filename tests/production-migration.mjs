import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { setTimeout as pause } from "node:timers/promises";
import { chromium, expect } from "@playwright/test";
import { loginAs, ok, service } from "./local.mjs";
import { models } from "../supabase/demo/catalogue.mjs";

const origin = "http://127.0.0.1:3105";
assert.equal(await fetch(origin).then(() => true, () => false), false, "Le port 3105 doit être libre.");
const fixtureId = randomUUID();
const photoPath = fixtureId + ".webp";
const heroPhotoPath = "/photos/sections/home-hero.webp";
const slug = "recette-migration-" + fixtureId;
const name = "Pièce de recette locale";
const source = models.find(model => model.slug === "rive-transparente");
const originalPhoto = source.config.images[0];
const config = {
  ...structuredClone(source.config),
  title: "Pièce de recette locale — table à manger",
  description: "Configuration de recette locale pour vérifier la publication et le retrait.",
  images: [{ ...originalPhoto, path: photoPath }],
  prices: [],
  related: [],
  duo: null,
  translations: {
    en: {
      ...source.config.translations.en,
      title: "Local test dining table",
      description: "Local test configuration used to verify publishing and withdrawal.",
      alts: { [photoPath]: "Walnut dining table used for local testing" },
    },
  },
};
const locales = [
  { lang: "fr", home: "/", collection: "/tables-a-manger/" },
  { lang: "en", home: "/en/", collection: "/en/dining-tables/" },
  { lang: "ar", home: "/ar/", collection: "/ar/tawilat-taam/" },
].map(locale => ({ ...locale, model: locale.collection + slug + "/" }));
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3105"], {
  env: { ...process.env, SITE_URL: origin, SITE_LIVE: "true", BENZART_COMPONENT_REVIEW: "false" },
  windowsHide: true,
  stdio: "inherit",
});
const get = path => fetch(origin + path, { redirect: "manual" });
let uploaded = false;
let saved = false;
let browser;
let token;
async function post(path, data, access) {
  return fetch(origin + "/api/" + path + "/", {
    method: "POST",
    headers: { origin, "content-type": "application/json", ...(access ? { cookie: "bd-access=" + access } : {}) },
    body: JSON.stringify(data),
  });
}
async function save(status) {
  const previous = ok(await service.from("models").select("version").eq("id", fixtureId).maybeSingle());
  const response = await post("admin/modele", {
    id: fixtureId, category: source.category, slug, name, status, config, version: previous?.version ?? 0,
  }, token);
  assert.equal(response.status, 200, await response.text());
  saved = true;
}
function links(html, path) {
  return html.includes('href="' + path + '"');
}
async function checkState(label, available) {
  // A route previously cached as 404 must become visible, and a cached 200 must vanish.
  const started = Date.now();
  const sitemap = await (await get("/sitemap.xml")).text();
  for (const locale of locales) {
    const visible = available.includes(locale.lang);
    const [home, collection, direct] = await Promise.all([get(locale.home), get(locale.collection), get(locale.model)]);
    assert.equal(home.status, 200, locale.home);
    assert.equal(home.headers.get("x-robots-tag"), null, "Le build simulé doit être indexable");
    assert.equal(collection.status, 200, locale.collection);
    assert.equal(direct.status, visible ? 200 : 404, label + " " + locale.model);
    const [homeHtml, collectionHtml, detail] = await Promise.all([home.text(), collection.text(), direct.text()]);
    assert.match(homeHtml, /class="homePhotoHero"/);
    assert.match(homeHtml, new RegExp('<html lang="' + locale.lang + '" dir="' + (locale.lang === "ar" ? "rtl" : "ltr") + '"'));
    assert.doesNotMatch(homeHtml, /Client fictif|Fictional customer|عميل افتراضي|<section id="chez-nos-clients"/);
    assert.equal(links(homeHtml, locale.model), visible, label + " lien accueil " + locale.lang);
    assert.equal(links(collectionHtml, locale.model), visible, label + " lien collection " + locale.lang);
    assert.equal(sitemap.includes("<loc>" + origin + locale.model + "</loc>"), visible, label + " sitemap " + locale.lang);
    assert.equal(homeHtml.includes('id="materiaux"'), visible);
    assert.match(homeHtml, /collection-dining\.webp/);
    assert.match(homeHtml, /collection-coffee\.webp/);
    if (!visible) continue;
    assert.doesNotMatch(homeHtml, /Découvrez six modèles|Explore six designs/);
    assert.ok(detail.includes('rel="canonical" href="' + origin + locale.model + '"'));
    for (const other of locales) {
      assert.equal(new RegExp('hreflang="' + other.lang + '" href="' + origin + other.model + '"', "i").test(detail),
        available.includes(other.lang), label + " alternates " + locale.lang + "/" + other.lang);
    }
  }
  console.log(label + " · FR/EN/AR, 200/404, maillage, alternates et sitemap · " + (Date.now() - started) + " ms");
}
async function heroRun() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  try {
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 80, downloadThroughput: 200000, uploadThroughput: 93750 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const media = new Map();
    page.on("response", response => {
      if (new URL(response.url()).searchParams.get("url") === heroPhotoPath) media.set(response.url(), response);
    });
    await page.addInitScript(() => {
      new PerformanceObserver(list => {
        const entry = list.getEntries().at(-1);
        window.heroLcp = { ms: Math.round(entry.startTime), hero: entry.element?.classList.contains("homePhotoHeroImage") };
      }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    await page.goto(origin, { waitUntil: "load" });
    const hero = page.locator(".homeHeroVisual img");
    await hero.evaluate(image => image.decode());
    await page.waitForTimeout(1500);
    const result = await hero.evaluate(image => {
      const entry = performance.getEntriesByName(image.currentSrc).at(-1);
      return { src: image.currentSrc, start: Math.round(entry.startTime), end: Math.round(entry.responseEnd), bytes: entry.encodedBodySize, lcp: window.heroLcp };
    });
    const res = media.get(result.src);
    assert.equal(res?.status(), 200);
    assert.equal(result.lcp?.hero, true, "La photo doit être l’élément LCP");
    return { ...result, cache: res.headers()["x-nextjs-cache"] ?? null };
  } finally {
    await context.close();
  }
}

try {
  for (let i = 0; i < 80; i++) {
    if (server.exitCode !== null) throw Error("Arrêt de Next.js");
    if (await get("/robots.txt").then(r => r.ok, () => false)) break;
    await pause(250);
  }
  const robots = await (await get("/robots.txt")).text();
  assert.match(robots, /Disallow: \/dashboard\//);
  assert.doesNotMatch(robots, /^Disallow: \/$/m);
  const dashboard = await get("/dashboard/");
  assert.equal(dashboard.status, 307);
  assert.match(dashboard.headers.get("location"), /\/dashboard\/connexion\//);
  assert.match(dashboard.headers.get("x-robots-tag"), /noindex/);
  assert.equal((await post("admin/modele", {})).status, 401);
  const redirect = await get("/en/coffee-table-dimensions/?source=recette");
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get("location"), "/en/guides/coffee-table-dimensions/?source=recette");
  for (const [from, to] of [
    ["/en/dining-table-dimensions/", "/en/guides/dining-table-dimensions/"],
    ["/ar/maqasat/", "/ar/adilla/maqasat/"],
    ["/ar/maqasat-tawilat-qahwa/", "/ar/adilla/maqasat-tawilat-qahwa/"],
    ["/dimensions-table-a-manger/", "/guides/dimensions-table-a-manger/"],
    ["/dimensions-table-basse/", "/guides/dimensions-table-basse/"],
  ]) {
    const response = await get(from);
    assert.equal(response.status, 308);
    assert.equal(response.headers.get("location"), to);
    assert.equal((await get(to)).status, 200);
  }

  ({ token } = await loginAs("mohamed"));
  const bytes = await readFile("supabase/demo/photos/" + originalPhoto.path);
  ok(await service.storage.from("catalogue").upload(photoPath, bytes, { contentType: "image/webp" }));
  uploaded = true;
  await save("brouillon");
  await checkState("Brouillon", []);
  for (const model of models) {
    assert.equal((await get("/" + model.category + "/" + model.slug + "/")).status, 404);
    assert.equal((await post("estimation", { id: model.id, dims: model.config.reference, finish: model.config.finish, duo: false })).status, 409);
  }
  await save("publie");
  await checkState("Publication FR/EN", ["fr", "en"]);

  config.translations.ar = {
    ...source.config.translations.ar,
    title: "طاولة اختبار محلي",
    description: "قطعة اختبار محلية للتحقق من النشر والسحب.",
    alts: { [photoPath]: "طاولة من خشب الجوز للاختبار المحلي" },
  };
  await save("publie");
  await checkState("Ajout de la traduction AR", ["fr", "en", "ar"]);
  const quote = await post("estimation", { id: fixtureId, dims: config.reference, finish: config.finish, duo: false });
  assert.equal(quote.status, 200);
  assert.equal((await quote.json()).snapshot.price, null);
  browser = await chromium.launch({ channel: "chrome" });
  const initial = await heroRun();
  const warm = [await heroRun(), await heroRun(), await heroRun()];
  assert.ok(["MISS", "HIT", "STALE"].includes(initial.cache));
  assert.ok(warm.every(run => run.cache === "HIT"));
  console.log("Hero mobile · " + JSON.stringify({ chrome: browser.version(), initial, warm }));
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  for (const locale of locales) {
    await page.goto(origin + locale.home);
    await expect(page.locator(".homeSelectionGrid .reviewCard")).toHaveCount(1);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  }
  await page.goto(origin + locales[1].model + "?format=compare&longueur=215&largeur=95&hauteur=75");
  await expect(page.locator(".measureGrid input").first()).toHaveValue("215");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", origin + locales[1].model);
  await page.locator(".langMenu summary").first().click();
  await expect(page.locator('.langMenu a[lang="ar"]').first()).toHaveAttribute("href", locales[2].model);
  await save("retire");
  await checkState("Retrait", []);
  await page.goto(origin + "/ar/");
  await expect(page.locator(".homeCollectionStage img")).toHaveCount(2);
  await expect(page.locator(".homeSelectionGrid")).toHaveCount(0);
  await page.locator(".homeHeroVisual img").evaluate(image => image.decode());
  assert.equal((await post("estimation", { id: fixtureId, dims: config.reference, finish: config.finish, duo: false })).status, 409);
} finally {
  await browser?.close();
  server.kill();
  if (saved) {
    execFileSync("docker", ["exec", "-i", "supabase_db_benzart-decor-v1", "psql", "-v", "ON_ERROR_STOP=1", "-U", "postgres"], {
      input: "begin; delete from benzart.model_revisions where model_id='" + fixtureId + "'; delete from public.models where id='" + fixtureId + "'; commit;",
      stdio: ["pipe", "pipe", "pipe"],
    });
  }
  if (uploaded) ok(await service.storage.from("catalogue").remove([photoPath]));
}
