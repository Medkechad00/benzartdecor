import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { api, base, client, loginAs, ok, service } from "../local.mjs";
import { models } from "../../supabase/demo/catalogue.mjs";

const rive = models.find((m) => m.slug === "rive-transparente");
const ronde = models.find((m) => m.slug === "ronde-fumee");
const productUrl = (m) => "/" + m.category + "/" + m.slug + "/";
const duoOption = (page) => page.getByRole("checkbox", { name: "Demander le prix du duo" });
const publishedModel = async ({ slug, category }) => ok(await client().from("models")
  .select("config").eq("category", category).eq("slug", slug).eq("status", "publie").single());

for (const width of [390, 1440]) {
  test.describe("Galerie " + width + " px", () => {
    const mobile = width === 390;
    test.use({
      viewport: { width, height: mobile ? 844 : 900 },
      isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1,
    });
    test("trois vues réelles, sélection et retour à la première", async ({ page }, info) => {
      const model = await publishedModel(rive);
      await page.goto(productUrl(rive));
      const hero = page.locator(".productPhoto img");
      const group = page.getByRole("group", { name: "Vues de la réalisation" });
      const buttons = group.getByRole("button");
      await expect(buttons).toHaveCount(3);
      const signatures = new Set();
      for (const i of [0, 1, 2, 0]) {
        const button = buttons.nth(i);
        if (mobile) await button.tap();
        else if (i === 2) { await button.focus(); await page.keyboard.press("Enter"); }
        else await button.click();
        const photo = model.config.images[i];
        await expect(button).toHaveAttribute("aria-pressed", "true");
        await expect(group.locator('[aria-pressed="true"]')).toHaveCount(1);
        await expect(hero).toHaveAttribute("alt", photo.alt);
        await expect.poll(() => hero.evaluate((img) => {
          if (!img.currentSrc) return null;
          const url = new URL(img.currentSrc);
          return new URL(url.searchParams.get("url") || url.href, location.origin).pathname;
        })).toBe("/media/" + photo.path);
        const signature = await hero.evaluate(async (img) => {
          await img.decode();
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 12;
          // A full-page screenshot can change Chrome's GPU readback path.
          // CPU readback keeps the exact-pixel comparison deterministic.
          canvas.getContext("2d", { willReadFrequently: true }).drawImage(img, 0, 0, 12, 12);
          return canvas.toDataURL();
        });
        if (i === 0 && signatures.size) expect(signatures.has(signature)).toBe(true);
        signatures.add(signature);
        if (i === (mobile ? 2 : 1)) {
          await page.evaluate(() => document.fonts.ready);
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
          const height = await page.locator(".productGrid").evaluate((el) => Math.ceil(el.getBoundingClientRect().bottom + scrollY + 12));
          await page.screenshot({
            path: info.outputPath("rive-" + width + ".png"), scale: "css", fullPage: true,
            clip: { x: 0, y: 0, width, height },
          });
        }
      }
      expect(signatures.size).toBe(3);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await expect(duoOption(page)).toHaveCount(0);
      await page.getByRole("link", { name: "Vérifier la place pour ma table et mes chaises" }).click();
      await expect(page).toHaveURL(/\/guides\/dimensions-table-a-manger\/$/);
      await page.getByRole("link", { name: "Reprendre ma configuration" }).click();
      await expect(page).toHaveURL(new RegExp(productUrl(rive) + "$"));
    });
  });
}

test("Ronde fumée, une photo et un guide pour le salon", async ({ page }) => {
  const model = await publishedModel(ronde);
  expect(model.config.images.map((im) => im.path)).toEqual(["ronde-fumee.webp"]);
  await page.goto(productUrl(ronde));
  await expect(page.locator(".thumbs")).toHaveCount(0);
  await expect(page.locator(".productPhoto img")).toHaveAttribute("alt", model.config.images[0].alt);
  await expect(duoOption(page)).toHaveCount(0);
  await page.getByLabel("Diamètre (cm)").fill("82");
  await page.getByRole("link", { name: "Vérifier la place devant mon canapé" }).click();
  await expect(page).toHaveURL(/\/guides\/dimensions-table-basse\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("canapé");
  await page.getByRole("link", { name: "Reprendre ma configuration" }).click();
  await expect(page.getByLabel("Diamètre (cm)")).toHaveValue("82");
  await page.goto("/guides/dimensions-table-a-manger/");
  await expect(page.locator('main a[href="/tables-a-manger/"]').first()).toBeVisible();
});

test("Duo validé en gestion, estimation, mémorisation et retrait", async ({ page }) => {
  const staff = await loginAs("mehdi");
  const fixture = (label) => {
    const id = randomUUID();
    return { ...ronde, id, slug: "duo-" + id, name: "Essai duo " + label, version: 0, config: { ...ronde.config, related: [] } };
  };
  const a = fixture("A"), b = fixture("B");
  const selection = { id: a.id, dims: a.config.reference, finish: a.config.finish, duo: true };
  const save = async (m) => {
    expect((await api("admin/modele", m, staff.token)).status).toBe(200);
    m.version++;
  };
  let reference;
  try {
    a.config.duo = b.id;
    await save(b);
    await save(a);
    await page.goto(productUrl(a));
    await expect(duoOption(page)).toHaveCount(0);
    expect((await api("estimation", selection)).status).toBe(409);
    b.config.duo = a.id;
    await save(b);
    for (const m of [b, a]) {
      await page.goto(productUrl(m));
      await expect(duoOption(page)).toBeVisible();
    }
    await duoOption(page).check();
    await expect(page.locator(".estimate")).toContainText("chiffrer cette configuration sur devis");
    for (const lang of ["ar", "en", "fr"]) {
      const languageMenu = page.locator(".reviewHeaderActions > .langMenu:visible");
      await languageMenu.locator("summary").click();
      await languageMenu.locator("a[lang=" + lang + "]").click();
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator(".duoChoice input")).toBeChecked();
      await expect(page.locator("h1")).toHaveText(a.name);
    }
    const response = await api("estimation", selection);
    expect(response.status).toBe(200);
    const { snapshot, token, deliveryLabels } = await response.json();
    expect(snapshot).toMatchObject({ duoId: b.id, duoName: b.name, price: null });
    const request = { channel: "catalogue", phone: "+12025550133", note: "Essai duo", token };
    const submitted = await api("demande", { ...request, key: randomUUID() });
    expect(submitted.status).toBe(410);
    // Realistic historical snapshot is seeded only in the isolated local database.
    reference=ok(await service.from('inquiries').insert({channel:'catalogue',model_id:a.id,phone:request.phone,note:'Historical duo fixture',snapshot:{...snapshot,deliveryLabel:deliveryLabels.fr},source:'direct',landing_path:'/'}).select('reference').single()).reference;
    const saved=ok(await service.from('inquiries').select('snapshot').eq('reference',reference).single());
    expect(saved.snapshot).toEqual({...snapshot,deliveryLabel:deliveryLabels.fr});
    b.config.duo = null;
    await save(b);
    await page.reload();
    await expect(duoOption(page)).toHaveCount(0);
    await expect(page.locator(".productRequestAction")).toBeEnabled();
    expect((await api("demande", { ...request, key: randomUUID() })).status).toBe(410);
    const intake = client(undefined, process.env.INTAKE_JWT);
    const stale = await intake.rpc("submit_inquiry", {
      p_key: randomUUID(), p_digest: "ancien-duo", p_data: {
        ...request, model_id: a.id, version: a.version, snapshot, source: "direct", landing_path: "/",
      }, p_image: null, p_owner: null,
    });
    expect(stale.error?.message).toContain("public_intake_closed");
    b.config.duo = a.id;
    b.status = "retire";
    await save(b);
    expect((await api("estimation", selection)).status).toBe(409);
    await page.goto(base + productUrl(a));
    await expect(duoOption(page)).toHaveCount(0);
  } finally {
    if (reference) ok(await service.from("inquiries").delete().eq("reference", reference));
    for (const m of [a, b]) {
      if (m.version && m.status !== "retire") { m.status = "retire"; await save(m); }
    }
  }
});
