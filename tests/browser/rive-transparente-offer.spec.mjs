import { historicalCatalogue } from "../catalogue-request.mjs";
import { autonomousCopy } from "../../lib/whatsapp-quote.mjs";
import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { api, base, loginAs, ok, service, localContainer } from "../local.mjs";

const draftId = "e6a09852-d95d-48ee-a55a-43bb0d6051d9";
const privateIds = [];
test.afterEach(async () => {
  for (const id of privateIds.splice(0)) execFileSync("docker", ["exec", "-i", localContainer, "psql", "-v", "ON_ERROR_STOP=1", "-U", "postgres"], {
    input: `begin; delete from benzart.model_revisions where model_id='${id}'; delete from public.models where id='${id}'; commit;`, stdio: ["pipe", "pipe", "pipe"],
  });
});
const dimensions = { longueur: 220, largeur: 85, hauteur: 75 };
const format = (lang, n) => new Intl.NumberFormat(lang).format(n);
const frenchOffer = /À partir de 17\s000 MAD, livraison comprise/;
const versions = [
  { lang: "fr", route: "/tables-a-manger/", baseLabel: "Piètement", metal: "Métal", wood: "Bois", ask: "Demander un devis", noPrice: "Sur devis", amount: /À partir de 17\s000 MAD/, from: frenchOffer, note: "confirme le prix final" },
  { lang: "en", route: "/en/dining-tables/", baseLabel: "Leg material", metal: "Metal", wood: "Wood", ask: "Request a quote", noPrice: "On request", amount: /From 17,000 MAD/, from: /From 17,000 MAD, including delivery/, note: "confirm the final price" },
  { lang: "ar", route: "/ar/tawilat-taam/", baseLabel: "مادة الأرجل", metal: "معدن", wood: "خشب", ask: "اطلب عرض سعر", noPrice: "السعر حسب عرض السعر", amount: /ابتداءً من .+ درهم مغربي/, from: /ابتداءً من .+ درهم مغربي، شامل التوصيل/, note: "السعر النهائي" },
];
const configurationCopy = {
  fr: ["Indiquez vos dimensions et choisissez vos pieds pour demander un devis à l’atelier.", "Envoyez-nous ces dimensions et votre ville de livraison. L’atelier vous préparera un devis personnalisé."],
  en: ["Enter your dimensions and choose a leg material to request a quote from the workshop.", "Send us these dimensions and your delivery city. The workshop will prepare a quote for your table."],
  ar: ["أدخل المقاسات التي تريدها واختر مادة الأرجل لتطلب عرض سعر من الورشة.", "أرسل لنا هذه المقاسات ومدينة التوصيل. ستعدّ لك الورشة عرض سعر يناسب طلبك."],
};
test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

const loadDraft = async () => ok(await service.from("models").select("*").eq("id", draftId).single());

test("Rive transparente · aperçu privé trilingue et deux captures", async ({ page, context, request }, info) => {
  page.setDefaultTimeout(20_000);
  page.setDefaultNavigationTimeout(test.info().project.use.navigationTimeout ?? 20_000);
  const { token } = await loginAs("mohamed");
  const model = { ...(await loadDraft()), id: randomUUID(), status: "brouillon", version: 0 };
  model.slug = "recette-rive-privee-" + model.id;
  privateIds.push(model.id);
  expect((await api("admin/modele", model, token)).status).toBe(200);
  const draftPath = `/dashboard/catalogue/${model.id}/apercu/`;
  expect(model.status).toBe("brouillon");
  expect(model.config.reference).toEqual(dimensions);
  expect(model.config.prices).toEqual([]);
  expect(model.config.images.map(({ path }) => path)).toEqual(["rive-transparente.webp", "rive-face.webp", "rive-detail.webp"]);
  expect((await request.get(draftPath, { maxRedirects: 0 })).status()).toBe(307);
  await context.addCookies([{ name: "bd-access", value: token, url: base }]);
  for (const v of versions) {
    const response = await page.goto(draftPath + `?lang=${v.lang}`);
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
    const preview = page.locator(".productPreview");
    await expect(preview.locator("..")).toHaveAttribute("dir", v.lang === "ar" ? "rtl" : "ltr");
    const [instructions, quoteAdvice] = configurationCopy[v.lang];
    await expect(preview.locator(".customize .measureGrid input")).toHaveCount(3);
    const skip = page.locator(".skip");
    await expect(skip).toHaveCSS("opacity", "0");
    await page.keyboard.press("Tab");
    await expect(skip).toBeFocused();
    await expect(skip).toHaveCSS("opacity", "1");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#contenu$/);
    const photo = preview.locator(".productPhoto img");
    const views = preview.locator(".thumbs button");
    for (const [index, image] of model.config.images.entries()) {
      if (index) await views.nth(index).click();
      const alt = v.lang === "fr" ? image.alt : model.config.translations[v.lang].alts[image.path];
      await expect(photo).toHaveAttribute("alt", alt);
      await expect(preview.locator(".photoCaption")).toContainText(alt);
      await expect.poll(() => photo.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    }
    await views.nth(0).click();
    const price = preview.locator(".estimate strong");
    const baseChoice = preview.getByRole("combobox", { name: v.baseLabel, exact: true });
    const width = preview.locator(".measureGrid input").nth(1);
    await expect(price).toHaveText(v.amount);
    await expect(preview.locator(".estimate")).not.toContainText(quoteAdvice);
    await expect(preview.locator(".productRequestAction")).toBeDisabled();
    if (v.lang === "fr") await page.screenshot({ path: info.outputPath("rive-transparente-a-partir-de.png"), fullPage: true });
    await width.tap();
    await expect(skip).toHaveCSS("opacity", "0");
    await expect(skip).toHaveCSS("pointer-events", "none");
    await width.fill("86");
    await expect(price).toHaveText(v.noPrice);
    await expect(preview.locator(".estimate")).toContainText(autonomousCopy[v.lang].noPrice);
    await expect(preview.locator(".estimate")).not.toContainText("MAD");
    if (v.lang === "fr") {
      await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
      await page.screenshot({ path: info.outputPath("rive-transparente-sur-devis.png"), fullPage: true });
    }
    await width.fill("85");
    await baseChoice.selectOption("wood");
    await expect(price).toHaveText(v.noPrice);
    await baseChoice.selectOption("metal");
    await expect(price).toHaveText(v.amount);
    await expect(preview.locator(".estimate")).not.toContainText(quoteAdvice);
  }
});

test("Rive transparente · configurateur, WhatsApp, demandes et total saisi dans le devis", async ({ page, browser }) => {
  test.setTimeout(360_000);
  page.setDefaultTimeout(20_000);
  page.setDefaultNavigationTimeout(test.info().project.use.navigationTimeout ?? 20_000);
  const [model, { token }] = await Promise.all([loadDraft(), loginAs("mohamed")]);
  const id = randomUUID();
  const fixture = { ...model, id, slug: `recette-rive-${id}`, name: "Table de recette Rive", version: 0, status: "publie" };
  const save = await api("admin/modele", fixture, token);
  expect(save.status, await save.text()).toBe(200);
  const staff = await browser.newContext({ baseURL: base, viewport: { width: 390, height: 844 } });
  await staff.addCookies([{ name: "bd-access", value: token, url: base }]);
  const dossier = await staff.newPage();
  await page.route("https://wa.me/**", (route) => route.abort());

  try {
    const response = await api("estimation", { id, dims: { ...dimensions, largeur: 86 }, finish: model.config.finish,
      duo: false, baseMaterial: "metal", startingPriceCents: 1700000, deliveryIncluded: true });
    expect(response.status).toBe(200);
    expect((await response.json()).snapshot).toMatchObject({ price: null, startingPriceCents: null, deliveryIncluded: false });

    for (const v of versions) {
      const path = v.route + fixture.slug + "/";
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", v.lang);
      await expect(page.locator("html")).toHaveAttribute("dir", v.lang === "ar" ? "rtl" : "ltr");
      const price = page.locator(".estimate strong");
      const width = page.locator(".measureGrid input").nth(1);
      const material = page.getByRole("combobox", { name: v.baseLabel, exact: true });
      const cta = page.locator(".productRequestAction");
      const whatsapp = page.locator(".productInfo a[href^='https://wa.me/']");

      for (const [selectedWidth, selectedMaterial] of [[85, "metal"], [86, "metal"], [85, "wood"]]) {
        if (await width.inputValue() !== String(selectedWidth)) await width.fill(String(selectedWidth));
        if (await material.inputValue() !== selectedMaterial) await material.selectOption(selectedMaterial);
        const included = selectedWidth === 85 && selectedMaterial === "metal";
        await expect(price).toHaveText(included ? v.amount : v.noPrice);
        await expect(cta).toBeEnabled();
        const message = new URL(await whatsapp.getAttribute("href")).searchParams.get("text");
        expect(message).toContain([220, selectedWidth, 75].map((n) => format(v.lang, n)).join(" × "));
        expect(message).toContain(selectedMaterial === "metal" ? v.metal : v.wood);
        if (included) {
          expect(message).toMatch(v.from);
          expect(message).toContain(v.note);
          await expect(page.locator(".estimate")).toContainText(v.note);
        } else {
          expect(message).toContain(v.noPrice);
          expect(message).not.toContain(format(v.lang, 17000));
          await expect(page.locator(".estimate")).not.toContainText(format(v.lang, 17000));
        }
        const reference = await historicalCatalogue({id,dims:{...dimensions,largeur:selectedWidth},finish:model.config.finish,duo:false,baseMaterial:selectedMaterial},{phone:"+12025550129",note:"Recette locale API offre",language:v.lang});
        const record = ok(await service.from("inquiries").select("language,snapshot").eq("reference", reference).single());
        expect(record).toMatchObject({ language: v.lang, snapshot: {
          dims: { ...dimensions, largeur: selectedWidth }, baseMaterial: selectedMaterial, price: null,
          startingPriceCents: included ? 1700000 : null, currency: "MAD", deliveryIncluded: included,
        } });
        await dossier.goto(`/dashboard/demandes/${reference}/`);
        await expect(dossier.locator(".deskCaseDimensions")).toContainText(`220 × ${selectedWidth} × 75 cm`);
        await expect(dossier.locator(".deskFacts").getByText(selectedMaterial === "metal" ? "Métal" : "Bois", { exact: true })).toBeVisible();
        await expect(dossier.locator(".deskEstimate")).toContainText(included ? frenchOffer : "Sur devis");
        if (included && v.lang === "fr") {
          await dossier.getByRole("link", { name: "Préparer le devis PDF" }).click();
          const paper = dossier.locator(".quotePaper");
          await expect(paper).toContainText(frenchOffer);
          await expect(paper).toContainText("Piètement : Métal");
          await expect(dossier.getByLabel("Prix convenu de la table")).toHaveValue("");
          await expect(dossier.getByLabel("Frais de livraison")).toHaveValue("");
          // Independent fictional amounts agreed for this PDF, unrelated to the historical sale.
          await dossier.getByLabel("Prix convenu de la table").fill("16000");
          await dossier.getByLabel("Frais de livraison").fill("1000");
          await dossier.getByLabel("Destination et délai convenus").fill("Marrakech · recette locale");
          await dossier.getByRole("button", { name: "Finaliser V1" }).click();
          await expect(dossier).toHaveURL(/\?version=1$/);
          await expect(paper.locator("dl dd")).toHaveText([16000, 1000, 17000, 8500, 8500].map((n) => format("fr", n) + " MAD"));
        }
      }
      await material.selectOption("metal");
      await expect(price).toHaveText(v.amount);
      await expect(cta).toBeEnabled();
    }
  } finally {
    await staff.close();
    const retired = await api("admin/modele", { ...fixture, version: 1, status: "retire" }, token);
    expect(retired.status, await retired.text()).toBe(200);
    execFileSync("docker", ["exec", "-i", localContainer, "psql", "-v", "ON_ERROR_STOP=1", "-U", "postgres"], {
      input: `begin; delete from public.inquiries where model_id='${id}'; delete from benzart.model_revisions where model_id='${id}'; delete from public.models where id='${id}'; commit;`,
      stdio: ["pipe", "pipe", "pipe"],
    });
  }
});
