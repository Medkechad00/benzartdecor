import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { api, base, loginAs, ok, service, keys } from "../local.mjs";
import { demoCatalogue } from "../catalogue-fixtures.mjs";
import { TOTP } from "otpauth";
import { whatsappRequestCopy, autonomousCopy } from "../../lib/whatsapp-quote.mjs";

const roots = { fr: "/tables-basses/", en: "/en/coffee-tables/", ar: "/ar/tawilat-qahwa/" };
const text = async page => new URL(await page.locator(".productRequestAction").getAttribute("href")).searchParams.get("text");
let fixtures, staff;
test.beforeAll(async () => {
  staff = await loginAs("mohamed");
  fixtures = await demoCatalogue(["ronde-fumee", "ronde-fumee"], staff.token);
  const offer = fixtures.models[1];
  offer.name = "Offre locale WhatsApp";
  offer.config.prices = [];
  offer.config.startingOffer = { amountCents: 700000, baseMaterial: "metal", deliveryScope: "morocco" };
  const r = await api("admin/modele", { ...offer, version: 1 }, staff.token);
  expect(r.status, await r.text()).toBe(200);
});
test.afterAll(async () => { await fixtures?.cleanup(); });

for (const lang of ["fr", "en", "ar"]) test("WhatsApp unique, ville, destination et clavier · " + lang, async ({ page, context }, info) => {
  const [standard, offer] = fixtures.models;
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto(roots[lang] + standard.slug + "/");
  const city = page.locator("input[name=wa-city]"), action = page.locator(".productRequestAction");
  await expect(city).not.toHaveAttribute("required");
  await expect(city).toHaveAttribute("dir", "auto");
  await expect(action).toHaveAttribute("href", /https:\/\/wa.me\/212660203060\?/);
  await expect(page.locator(".productInfo a[href^='https://wa.me/']")).toHaveCount(1);
  await expect(page.locator(".productInfo form")).toHaveCount(0);
  await expect(page.locator(".estimate strong")).toContainText("MAD");
  await city.fill("طنجة & Paris ? # +");
  const message = await text(page);
  expect(message).toContain(standard.name);
  expect(message).toContain("طنجة & Paris ? # +");
  expect(message).toContain(base + roots[lang] + standard.slug + "/");
  expect(message).toContain(await page.locator(".estimate strong").innerText());
  const before = ok(await service.from("inquiries").select("id"));
  const requests = [];
  page.on("request", r => { if (r.method() === "POST") requests.push(new URL(r.url()).pathname); });
  await context.route("https://wa.me/**", r => r.fulfill({ status: 200, body: "Intercepted locally; no message sent" }));
  await action.focus();
  const popup = page.waitForEvent("popup");
  await page.keyboard.press("Enter");
  await (await popup).close();
  expect(requests).not.toContain("/api/demande/");
  expect(ok(await service.from("inquiries").select("id"))).toEqual(before);
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 740 });
    await city.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const box = await city.boundingBox(), price = await page.locator(".estimate").boundingBox(), cta = await action.boundingBox();
    expect(box.y + box.height).toBeLessThanOrEqual(price.y);
    expect(price.y + price.height).toBeLessThanOrEqual(cta.y);
  }
  await page.screenshot({ path: info.outputPath("inline-" + lang + ".png"), fullPage: true });
  await page.goto(roots[lang] + offer.slug + "/");
  const destination = page.locator("select").filter({ has: page.locator('option[value="abroad"]') });
  await expect(page.locator(".estimate strong")).toContainText(new Intl.NumberFormat(lang).format(7000));
  await page.locator("input[name=wa-city]").fill("Paris");
  await expect(destination).toHaveValue("morocco");
  await expect(page.locator(".estimate strong")).toContainText(new Intl.NumberFormat(lang).format(7000));
  await destination.selectOption("abroad");
  await expect.poll(() => text(page)).not.toContain(new Intl.NumberFormat(lang).format(7000));
  expect(await text(page)).toContain(autonomousCopy[lang].noPrice);
  await expect(page.locator(".estimate strong")).not.toContainText(new Intl.NumberFormat(lang).format(7000));
  await page.locator(".measureGrid input").first().fill("");
  await expect(action).toBeDisabled();
  await expect(page.locator(".productInfo a[href^='https://wa.me/']")).toHaveCount(0);
  await page.locator(".measureGrid input").first().fill("0.15");
  await expect(action).toBeDisabled();
  await page.locator(".measureGrid input").first().fill("75");
  await expect(action).toHaveAttribute("href", /wa.me/);
});

test("Recalcul lent, réponses inversées et échec : aucun montant périmé", async ({ page }) => {
  await page.goto(roots.en + fixtures.models[0].slug + "/");
  await expect(page.locator(".estimate strong")).toContainText("MAD");
  const requests = [];
  await page.route("**/api/estimation/", r => requests.push(r));
  const diameter = page.locator(".measureGrid input").first();
  await diameter.fill("85");
  await expect.poll(() => requests.length).toBe(1);
  expect(await text(page)).toContain(autonomousCopy.en.noPrice);
  expect(await text(page)).not.toContain("MAD");
  await diameter.fill("90");
  await expect.poll(() => requests.length).toBe(2);
  const response = await requests[1].fetch();
  await requests[1].fulfill({ response });
  await expect(page.locator(".estimate strong")).toContainText("MAD");
  const latest = await text(page);
  await requests[0].fulfill({ response: await requests[0].fetch() });
  expect(await text(page)).toBe(latest);
  await diameter.fill("95");
  await expect.poll(() => requests.length).toBe(3);
  await requests[2].fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "Local test outage" }) });
  await expect(page.locator(".estimate")).toContainText("couldn’t calculate");
  expect(await text(page)).not.toContain("MAD");
  expect(await text(page)).toContain(autonomousCopy.en.noPrice);
  await expect(page.locator(".productRequestAction")).toHaveAttribute("href", /wa.me/);
});

test("Atelier : mot de passe + TOTP, saisie manuelle AR, PDF et archive protégée", async ({ page, browser }, info) => {
  const phone = "+12025550183", note = "Projet fictif local " + randomUUID();
  let inquiry;
  try {
    await page.goto("/dashboard/");
    await expect(page).toHaveURL(/connexion/);
    await page.getByLabel("Adresse e-mail").fill(keys.users.mohamed.email);
    await page.getByLabel("Mot de passe").fill(keys.users.mohamed.password);
    await page.getByRole("button", { name: "Continuer", exact: true }).click();
    await page.getByLabel("Code d’authentification").fill(new TOTP({ secret: keys.users.mohamed.secret }).generate());
    await page.getByRole("button", { name: "Vérifier le code" }).click();
    await expect(page).toHaveURL(base + "/dashboard/");
    await page.goto("/dashboard/demandes/");
    await page.getByLabel("Numéro WhatsApp", { exact: true }).fill(phone);
    await page.getByRole("button", { name: "Rechercher le numéro" }).click();
    await page.getByLabel("Projet reçu sur WhatsApp").fill(note);
    await page.getByLabel("Langue du devis").selectOption("ar");
    await page.getByLabel("Dimensions convenues").fill("قطر ٨٥ سم وارتفاع ٤٠ سم");
    await page.getByRole("button", { name: "Créer un projet distinct" }).click();
    await page.getByRole("link", { name: /Ouvrir la demande/ }).click();
    inquiry = ok(await service.from("inquiries").select("*").eq("note", note).single());
    expect(inquiry).toMatchObject({ channel: "whatsapp", language: "ar", snapshot: { dimensions: "قطر ٨٥ سم وارتفاع ٤٠ سم" } });
    await page.getByRole("link", { name: "Préparer le devis PDF" }).click();
    await page.getByLabel("Prix convenu de la table").fill("8000");
    await page.getByLabel("Frais de livraison").fill("0");
    await page.getByLabel("Destination et délai convenus").fill("طنجة خلال خمسة أسابيع");
    await page.getByRole("button", { name: "Finaliser V1" }).click();
    await expect(page).toHaveURL(/\?version=1$/);
    const archived = page.url();
    await expect(page.locator(".quotePaper")).toHaveAttribute("dir", "rtl");
    await expect(page.locator(".quotePaper")).toHaveAttribute("lang", "ar");
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: info.outputPath("manual-ar.pdf"), format: "A4", preferCSSPageSize: true });
    await page.reload();
    await expect(page.locator(".quotePaper")).toContainText("طنجة خلال خمسة أسابيع");
    const anon = await browser.newContext();
    try {
      const r = await anon.request.get(archived, { maxRedirects: 0 });
      expect(r.status()).toBe(307);
      expect(r.headers()["cache-control"]).toContain("no-store");
      expect((await anon.request.post(base + "/api/admin/manuelle/", { headers: { origin: base }, data: {} })).status()).toBe(401);
    } finally { await anon.close(); }
  } finally {
    if (inquiry) ok(await service.from("inquiries").delete().eq("id", inquiry.id));
  }
});
