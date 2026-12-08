import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { api, base, loginAs, ok, service } from "../local.mjs";
import { models } from "../../supabase/demo/catalogue.mjs";

test("Recette mobile · tarif au seuil, hors plage, WhatsApp, demande et PDF", async ({ page, context }) => {
  const admin = await loginAs("mohamed");
  const id = randomUUID();
  const source = models.find(model => model.slug === "rive-transparente");
  const finish = source.config.finish;
  const config = { ...structuredClone(source.config), related: [], duo: null };
  config.prices = [
    {
      finish, dims: { longueur: 220, largeur: 100, hauteur: 75 }, min: 1100000, max: 1300000, demo: true,
      sizeRule: { from: { longueur: 200, largeur: 100, hauteur: 75 }, to: { longueur: 240, largeur: 100, hauteur: 75 }, variablePercent: 75 },
    },
    { finish, dims: { longueur: 240, largeur: 100, hauteur: 75 }, min: 1250000, max: 1450000, demo: true },
  ];
  const model = { id, slug: "recette-devis-" + id, name: "Table de recette locale", category: source.category, config, status: "publie", version: 0 };
  const save = async () => {
    const result = await api("admin/modele", model, admin.token);
    expect(result.status, await result.text()).toBe(200);
    model.version++;
  };
  await save();
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route("https://wa.me/**", route => route.abort());
    const path = "/en/dining-tables/" + model.slug + "/";
    await page.goto(path);
    const measure = page.locator(".measureGrid input").first();
    const price = page.locator(".estimate strong");
    const request = page.locator(".productRequestAction");
    await expect(request).toBeEnabled();
    await measure.fill("239.9");
    await expect(request).toBeEnabled();
    await expect(price).toContainText("MAD");
    await expect(price).not.toHaveText("12,500 – 14,500 MAD");
    await measure.fill("240.1");
    await expect(price).not.toContainText("MAD");
    await expect(page.locator(".estimate")).toContainText("excluding delivery");
    await measure.fill("240");
    await expect(price).toHaveText("12,500 – 14,500 MAD");
    const whatsapp = page.locator("main a[href^='https://wa.me/']").first();
    const message = new URL(await whatsapp.getAttribute("href")).searchParams.get("text");
    expect(message).toContain(model.name);
    expect(message).toContain("240 × 100 × 75 cm");
    const translatedFinish = config.translations.en.finishes[finish];
    expect(message).toContain(translatedFinish);
    expect(message).toContain("12,500 – 14,500 MAD");
    expect(message).toContain("excluding delivery");
    expect(message).toMatch(/demo/i);
    expect(ok(await service.from("inquiries").select("id").eq("model_id", id))).toHaveLength(0);

    await request.click();
    await page.locator("input[name=phone]").fill("+12025550129");
    await page.locator("textarea[name=note]").fill("Recette locale · au seuil");
    await page.locator(".inquirySubmit").click();
    const ref = await page.locator(".inquirySuccess strong").innerText();
    const record = ok(await service.from("inquiries").select("id,model_id,language,snapshot").eq("reference", ref).single());
    expect(record).toMatchObject({
      model_id: id, language: "en", snapshot: {
        model: model.name, dims: { longueur: 240, largeur: 100, hauteur: 75 }, finish,
        labels: { finish: translatedFinish }, price: { min: 1250000, max: 1450000, demo: true },
        currency: "MAD", deliveryIncluded: false,
      },
    });
    await context.addCookies([{ name: "bd-access", value: admin.token, url: base }]);
    await page.goto("/dashboard/demandes/" + ref + "/");
    const facts = page.locator(".facts");
    await expect(page.locator("main h1")).toHaveText(model.name);
    await expect(facts).toContainText("EN");
    await expect(facts).toContainText("240 × 100 × 75 cm");
    await expect(facts).toContainText(finish);
    await expect(facts).toContainText(/12\D?500 à 14\D?500 MAD · excluding delivery/);
    await page.getByRole("link", { name: "Préparer le devis PDF" }).click();
    const paper = page.locator(".quotePaper");
    await expect(paper).toHaveAttribute("lang", "en");
    await expect(paper).toContainText("Demonstration quote");
    await expect(paper).toContainText(model.name);
    await expect(paper).toContainText(translatedFinish);
    await expect(paper).toContainText("240 × 100 × 75 cm");
    await expect(paper).toContainText("12,500 – 14,500 MAD");
    await expect(paper).toContainText("excluding delivery");
    await expect(paper).toContainText("To be completed");
    await page.getByLabel("Prix convenu de la table").fill("13500");
    await page.getByLabel("Frais de livraison").fill("500");
    await page.getByLabel("Destination et délai convenus").fill("Test only — Marrakech");
    await expect(paper).toContainText("14,000 MAD");
    await mkdir(".local/recette-etape-2", { recursive: true });
    await page.pdf({ path: ".local/recette-etape-2/devis-test.pdf", format: "A4" });
    console.log(JSON.stringify({ stage: "tarif", reference: ref, language: record.language, dims: record.snapshot.dims, finish, amountMAD: [12500, 14500], pdfTableMAD: 13500, pdfDeliveryMAD: 500 }));

    config.prices = [];
    await save();
    await page.goto("/tables-a-manger/" + model.slug + "/");
    await expect(request).toBeEnabled();
    await expect(page.locator(".estimate")).not.toContainText("MAD");
    await expect(price).toContainText(/devis/i);
    const withoutAmount = new URL(await whatsapp.getAttribute("href")).searchParams.get("text");
    expect(withoutAmount).toContain("sur devis");
    expect(withoutAmount).not.toContain("MAD");
    await request.click();
    await page.locator("input[name=phone]").fill("+12025550130");
    await page.locator("textarea[name=note]").fill("Recette locale · sur devis");
    await page.locator(".inquirySubmit").click();
    const noPriceRef = await page.locator(".inquirySuccess strong").innerText();
    const noPrice = ok(await service.from("inquiries").select("language,snapshot").eq("reference", noPriceRef).single());
    expect(noPrice).toMatchObject({ language: "fr", snapshot: { price: null, currency: "MAD", deliveryIncluded: false } });
    await page.goto("/dashboard/demandes/" + noPriceRef + "/");
    await expect(page.locator(".facts")).toContainText("Sur devis · hors livraison");
    await page.getByRole("link", { name: "Préparer le devis PDF" }).click();
    await expect(paper).toContainText(/devis/i);
    await expect(paper).not.toContainText(/\b0 MAD\b/);
    console.log(JSON.stringify({ stage: "sur devis", reference: noPriceRef, price: null, language: noPrice.language }));
  } finally {
    model.status = "retire";
    await save();
    execFileSync("docker", ["exec", "-i", "supabase_db_benzart-decor-v1", "psql", "-v", "ON_ERROR_STOP=1", "-U", "postgres"], {
      input: "begin; delete from public.inquiries where model_id='" + id + "'; delete from benzart.model_revisions where model_id='" + id + "'; delete from public.models where id='" + id + "'; commit;",
      stdio: ["pipe", "pipe", "pipe"],
    });
  }
});
