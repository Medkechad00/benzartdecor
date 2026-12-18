import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { base, client, loginAs, ok, service } from "../local.mjs";

const quotePath = (reference) => `/dashboard/demandes/${reference}/devis/`;
const dossierPath = (reference) => `/dashboard/demandes/${reference}/`;
const total = (page, label) => page.locator(".quotePaper dl > div").filter({
  has: page.getByText(label, { exact: true }),
}).locator("dd");

async function fixture(language, price) {
  const snapshot = {
    model: "Table de recette", finish: "Résine transparente", wood: "Noyer",
    dims: { longueur: 240, largeur: 100, hauteur: 75 },
    price, currency: "MAD", deliveryIncluded: false,
  };
  return ok(await service.from("inquiries").insert({
    id: randomUUID(), language, snapshot, channel: "catalogue", phone: "+12025550137",
    note: "Recette locale devis", source: "direct", landing_path: "/",
    created_at: "2026-11-20T10:00:00Z",
  }).select("*").single());
}

async function session(browser, name, width) {
  const { token } = await loginAs(name);
  // This recipe deliberately aborts JS to inspect pre-hydration HTML. The PWA
  // worker's own fetches bypass Playwright routing; exercise that worker separately.
  const context = await browser.newContext({ baseURL: base, viewport: { width, height: 844 }, serviceWorkers: 'block' });
  await context.addCookies([{ name: "bd-access", value: token, url: base }]);
  return context;
}

async function saveDraft(page) {
  await page.getByRole("button", { name: "Enregistrer le brouillon" }).click();
  await expect(page.getByRole("status")).toHaveText("Enregistré");
}

test("Devis · brouillon partagé, conflit et réimpression de V1 après V2", async ({ browser, request }, info) => {
  test.setTimeout(160000);
  const inquiry = await fixture("en", { min: 1250000, max: 1450000, demo: true });
  const [mohamed, mehdi] = await Promise.all([session(browser, "mohamed", 390), session(browser, "mehdi", 1440)]);
  try {
    const path = quotePath(inquiry.reference);
    const mobile = await mohamed.newPage(), second = await mehdi.newPage();
    await mobile.goto(dossierPath(inquiry.reference));
    await mobile.getByRole("link", { name: "Préparer le devis PDF" }).click();
    await expect(mobile.getByRole("status")).toHaveText("Aucun brouillon enregistré");
    await expect(mobile.locator(".quoteHistory")).toHaveCount(0);
    await second.goto(path);
    const schedule = "Marrakech — delivery in five weeks";
    await mobile.getByLabel("Prix convenu de la table").fill("13500");
    await mobile.getByLabel("Frais de livraison").fill("500");
    await mobile.getByLabel("Destination et délai convenus").fill(schedule);
    await mobile.getByLabel("Désignation et précisions").fill("240 × 100 × 75 cm · Clear resin");
    await expect(mobile.getByRole("status")).toHaveText("Modifications non enregistrées");
    await saveDraft(mobile);

    await second.getByLabel("Prix convenu de la table").fill("9999");
    await second.getByRole("button", { name: "Enregistrer le brouillon" }).click();
    await expect(second.locator(".deskQuoteFields").getByRole("alert")).toContainText("Un autre compte a enregistré ce devis");
    await expect(second.getByLabel("Prix convenu de la table")).toHaveValue("9999");
    await second.reload();
    await expect(second.getByRole("status")).toHaveText("Enregistré");
    await expect(second.getByLabel("Frais de livraison")).toHaveValue("500");
    await expect(second.getByLabel("Destination et délai convenus")).toHaveValue(schedule);
    await expect(second.getByLabel("Désignation et précisions")).toHaveValue("240 × 100 × 75 cm · Clear resin");
    await expect(total(second, "Total")).toHaveText("14,000 MAD");
    await expect(second.locator(".quotePaper")).toContainText("12,500 – 14,500 MAD · excluding delivery");

    await second.getByRole("button", { name: "Finaliser V1" }).click();
    await expect(second).toHaveURL(base + path + "?version=1");
    const v1 = second.locator(".quotePaper");
    await expect(v1).toHaveAttribute("lang", "en");
    await expect(v1.locator("header")).toContainText(/V1 · .+/);
    const originalPaper = await v1.innerText();
    await second.getByRole("link", { name: "Ouvrir le brouillon" }).click();
    await expect(second.getByRole("button", { name: "Finaliser V2" })).toBeDisabled();
    await second.getByLabel("Prix convenu de la table").fill("14500");
    await saveDraft(second);
    await second.getByRole("button", { name: "Finaliser V2" }).click();
    await expect(second).toHaveURL(base + path + "?version=2");
    await expect(total(second, "Total")).toHaveText("15,000 MAD");
    await second.getByRole("navigation", { name: "Versions finalisées" }).getByRole("link", { name: /^V1/ }).click();
    await expect(second).toHaveURL(base + path + "?version=1");
    await expect(total(second, "Total")).toHaveText("14,000 MAD");
    await expect(second.locator(".quotePaper")).toHaveText(originalPaper, { useInnerText: true });
    const scripts = /\/_next\/static\/.*\.js(?:\?|$)/;
    await second.route(scripts, (route) => route.abort());
    await second.reload({ waitUntil: "domcontentloaded" });
    await expect(second.getByRole("button", { name: "Imprimer ou enregistrer en PDF" })).toBeDisabled();
    await expect(v1).toHaveText(originalPaper, { useInnerText: true });
    await second.unroute(scripts);
    await second.reload();
    await second.evaluate(() => { window.print = () => { document.body.dataset.printed = "true"; }; });
    await second.getByRole("button", { name: "Imprimer ou enregistrer en PDF" }).click();
    await expect(second.locator("body")).toHaveAttribute("data-printed", "true");
    await second.emulateMedia({ media: "print" });
    await expect(second.getByRole("navigation", { name: "Versions finalisées" })).toBeHidden();
    await expect(total(second, "Total")).toBeVisible();
    await second.pdf({ path: info.outputPath("devis-v1.pdf"), format: "A4", preferCSSPageSize: true });

    const after = ok(await service.from("inquiries").select("snapshot,status").eq("id", inquiry.id).single());
    expect(after).toEqual({ snapshot: inquiry.snapshot, status: "nouvelle" });
    expect((await request.get(path + "?version=1", { maxRedirects: 0 })).status()).toBe(307);
    expect((await request.get(path, { maxRedirects: 0 })).status()).toBe(307);
    expect((await client().from("inquiry_quote_versions").select("*").eq("inquiry_id", inquiry.id)).error).toBeTruthy();
  } finally {
    await Promise.all([mohamed.close(), mehdi.close()]);
    ok(await service.from("inquiries").delete().eq("id", inquiry.id));
  }
});

test("Devis · estimation sur devis et frais de livraison inconnus ou à zéro", async ({ browser }) => {
  const inquiry = await fixture("ar", null);
  const atelier = await session(browser, "mohamed", 390);
  try {
    const page = await atelier.newPage();
    await page.goto(quotePath(inquiry.reference));
    await page.getByLabel("Prix convenu de la table").fill("8000");
    await page.getByLabel("Destination et délai convenus").fill("مراكش خلال أربعة أسابيع");
    await saveDraft(page);
    await page.reload();
    await expect(page.getByLabel("Frais de livraison")).toHaveValue("");
    await expect(total(page, "التوصيل")).toHaveText("يُستكمل لاحقاً");
    await expect(page.getByRole("button", { name: "Finaliser V1" })).toBeDisabled();
    await page.getByLabel("Frais de livraison").fill("0");
    await saveDraft(page);
    await page.reload();
    await expect(page.getByLabel("Frais de livraison")).toHaveValue("0");
    await page.getByRole("button", { name: "Finaliser V1" }).click();
    await expect(page).toHaveURL(base + quotePath(inquiry.reference) + "?version=1");
    await expect(page.locator(".quotePaper")).toHaveAttribute("lang", "ar");
    await expect(page.locator(".quotePaper")).toHaveAttribute("dir", "rtl");
    await expect(total(page, "التوصيل")).toHaveText(new Intl.NumberFormat("ar").format(0) + " MAD");
    await expect(total(page, "المجموع")).toHaveText(new Intl.NumberFormat("ar").format(8000) + " MAD");
    await expect(total(page, "المجموع").locator('bdi')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator(".quotePaper")).toContainText("مراكش خلال أربعة أسابيع");
    await page.emulateMedia({ media: "print" });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: ".local/editorial-audit/devis-ar.pdf", format: "A4", preferCSSPageSize: true });
    await page.emulateMedia({ media: "screen" });
    expect(ok(await service.from("inquiries").select("snapshot").eq("id", inquiry.id).single()).snapshot).toEqual(inquiry.snapshot);
    await page.goto(dossierPath(inquiry.reference));
    await expect(page.locator(".deskEstimate")).toContainText("Sur devis");
  } finally {
    await atelier.close();
    ok(await service.from("inquiries").delete().eq("id", inquiry.id));
  }
});
