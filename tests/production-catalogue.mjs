// Contrôle du build SITE_LIVE=true servi localement, avec la base isolée de recette.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import { models } from "../supabase/demo/catalogue.mjs";
import { client, ok } from "./local.mjs";
const published = ok(await client().from("models").select("id,category,slug,config").eq("status", "publie"));
const currentExamples = [...readFileSync("lib/home-testimonials-copy.ts", "utf8")
  .matchAll(/^\s+(?:fr|en|ar):\s*("(?:[^"\\]|\\.)*")\s*,?$/gm)].map(match => JSON.parse(match[1]));
assert.ok(currentExamples.length >= 3, "Les exemples éditoriaux actuels doivent être contrôlés");
const origin = "http://127.0.0.1:3105";
// Lancer uniquement le build local à tester et fermer ce processus en fin de vérification.
assert.equal(
  await fetch(origin).then(
    () => true,
    () => false,
  ),
  false,
  "Le port de recette doit être libre.",
);
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3105"],
  {
    env: { ...process.env, SITE_LIVE: "true", SITE_URL: origin },
    windowsHide: true,
    stdio: "inherit",
  },
);
try {
  for (let i = 0; i < 50; i++) {
    if (server.exitCode !== null)
      throw Error("Le serveur de recette s’est arrêté.");
    if (
      await fetch(origin + "/robots.txt").then(
        (r) => r.ok,
        () => false,
      )
    )
      break;
    await pause(200);
  }
  const get = (path) => fetch(origin + path);
  // Les exemples locaux doivent rester hors du HTML, du flux React et du JavaScript public.
  const sampleText =
    /Sur la photo, je n’arrivais|I couldn’t quite picture|من الصورة، لم|On tenait à garder|We really wanted to keep|أردنا أن نحتفظ|الصالون عندنا شوية ضيق|Notre salon est un peu étroit|Our living room’s a bit narrow/;
  const chunks = ".next/static/chunks";
  for (const file of readdirSync(chunks, { recursive: true })) {
    if (file.endsWith(".js"))
      {
        const body = readFileSync(join(chunks, file), "utf8");
        assert.doesNotMatch(body, sampleText, file);
        assert.ok(currentExamples.every(text => !body.includes(text)), "Exemple fictif dans " + file);
      }
  }
  for (const path of ["/", "/en/", "/ar/"]) {
    const home = await get(path);
    assert.equal(home.status, 200);
    const publicHTML = await home.clone().text();
    assert.ok(currentExamples.every(text => !publicHTML.includes(text)), "Exemple fictif dans " + path);
    const markup = await home.text();
    assert.doesNotMatch(markup, sampleText);
    const rsc = await fetch(origin + path, { headers: { RSC: "1" } });
    assert.match(rsc.headers.get("content-type") ?? "", /text\/x-component/);
    assert.doesNotMatch(await rsc.text(), sampleText);
    assert.doesNotMatch(
      markup,
      /previewLabel|Témoignages de démonstration|Demo testimonials|آراء تجريبية/,
    );
    const section = markup.match(
      /<section id="chez-nos-clients"[^>]*>([\s\S]*?)<\/section>/,
    );
    if (section) assert.match(section[1], /<(?:article|blockquote)[\s>]/);
    assert.match(markup, /class="homePhotoHero"/);
    console.log(
      path,
      section
        ? "Contenu éditorial publié"
        : "Étapes puis guides, sans section client",
    );
  }
  if (process.argv.includes("--temoignages")) {
    const { verifyLiveStory } = await import("./production-temoignage.mjs");
    await verifyLiveStory(origin);
  }
  const collection = await get("/tables-a-manger/");
  assert.equal(collection.status, 200);
  assert.equal(collection.headers.get("x-robots-tag"), null);
  const html = await collection.text();
  assert.ok(html.includes('href="' + origin + '/tables-a-manger/"'));
  const sitemap = await (await get("/sitemap.xml")).text();
  for (const m of models) {
    const path = "/" + m.category + "/" + m.slug + "/";
    const commercial = published.find(row => row.slug === m.slug && row.category === m.category && row.id !== m.id &&
      !row.id.startsWith("bd000000-") && !row.config.prices.some(price => price.demo));
    assert.ok(!html.includes(m.id), "Un identifiant de démonstration ne doit pas être rendu");
    if (commercial) assert.ok(sitemap.includes(origin + path));
    else assert.ok(!sitemap.includes(path) && !html.includes(path));
    assert.equal((await get(path)).status, commercial ? 200 : 404);
    const quote = await fetch(origin + "/api/estimation/", {
      method: "POST",
      headers: { "Content-Type": "application/json", origin },
      body: JSON.stringify({
        id: m.id,
        dims: m.config.reference,
        finish: m.config.finish,
        duo: false,
      }),
    });
    assert.equal(quote.status, 409);
  }
  for (const p of [
    "/en/dining-tables/bords-naturels/",
    "/ar/tawilat-taam/bords-naturels/",
  ])
    assert.equal((await get(p)).status, 404);
  assert.match(html, /hrefLang="en"/i);
  const budget = await (await get("/guides/prix-table-noyer/")).text();
  assert.ok(!budget.includes("?format=") && !budget.includes("200 × 95"));
  console.log(
    "Production simulée · identités et estimations démo refusées, publications commerciales conservées, collections, guide budget et sitemap contrôlés.",
  );
} finally {
  server.kill();
}
