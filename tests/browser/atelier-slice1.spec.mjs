import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { base, service, client, loginAs, api, ok } from "../local.mjs";
import fs from "node:fs/promises";
test("Real staff intake, public closure, history, concurrency and responsive review", async ({
  page,
  context,
  browser,
}, info) => {
  const actor = await loginAs("mohamed"),
    ordinary = await loginAs("visiteur");
  await service
    .from("admin_members")
    .update({ display_name: "Mohamed" })
    .eq("user_id", actor.id)
    .eq("display_name", "Membre atelier");
  const suffix = randomUUID().slice(0, 8),
    phone = "+212600000099";
  const details = {
    display_name: "Samira — recette " + suffix,
    project_label: "Rive transparente — recette " + suffix,
    brief: "Table pour la salle à manger",
    dimensions: "220 × 95 × 75 cm",
    finish: "Résine transparente",
    base: "Métal",
    country: "Maroc",
    city: "Rabat",
    internal_notes: "Livraison au rez-de-chaussée",
    assigned_to: actor.id,
    language: "fr",
  };
  const legacy = ok(
    await service
      .from("inquiries")
      .insert({
        channel: "inspiration",
        phone,
        note: "Historique " + suffix,
        snapshot: { dimensions: "Ancien projet" },
        source: "instagram",
        landing_path: "/projet-sur-mesure/",
      })
      .select()
      .single(),
  );
  const created = [];
  try {
    const countsBefore = {
      cases: ok(await service.from("inquiries").select("id")),
      contacts: ok(await service.from("contacts").select("id")),
    };
    expect(
      (
        await api("demande", {
          channel: "inspiration",
          phone,
          note: "Must not create",
          key: randomUUID(),
        })
      ).status,
    ).toBe(410);
    expect(ok(await service.from("inquiries").select("id"))).toEqual(
      countsBefore.cases,
    );
    expect(ok(await service.from("contacts").select("id"))).toEqual(
      countsBefore.contacts,
    );
    for (const token of [
      undefined,
      ordinary.token,
      (await loginAs("mehdi", { totp: false })).token,
    ]) {
      expect([401, 403]).toContain(
        (
          await api(
            "admin/dossier",
            { key: randomUUID(), phone, details },
            token,
          )
        ).status,
      );
      expect(
        (
          await client(undefined, token).rpc("create_whatsapp_case", {
            p_key: randomUUID(),
            p_phone: phone,
            p_details: details,
            p_distinct: true,
          })
        ).error,
      ).toBeTruthy();
      expect(
        (await client(undefined, token).from("contacts").select("id")).data ||
          [],
      ).toEqual([]);
    }
    expect(
      (
        await client().rpc("create_whatsapp_case", {
          p_key: randomUUID(),
          p_phone: phone,
          p_details: details,
          p_distinct: true,
        })
      ).error,
    ).toBeTruthy();
    const key = randomUUID();
    const attempt = () =>
      api(
        "admin/dossier",
        {
          key,
          phone,
          details,
          distinctProject: true,
          channel: "catalogue",
          created_by: ordinary.id,
        },
        actor.token,
      );
    const two = await Promise.all([attempt(), attempt()]);
    expect(two.map((r) => r.status)).toEqual([200, 200]);
    const refs = await Promise.all(two.map((r) => r.json()));
    expect(refs[0].reference).toBe(refs[1].reference);
    created.push(refs[0].reference);
    const saved = ok(
      await service
        .from("inquiries")
        .select("*")
        .eq("reference", refs[0].reference)
        .single(),
    );
    expect(saved.channel).toBe("whatsapp");
    expect(saved.created_by).toBe(actor.id);
    expect(saved.project_details.city).toBe("Rabat");
    expect(saved.contact_id).toBeTruthy();
    expect(
      (
        await api(
          "admin/dossier",
          {
            key,
            phone,
            details: { ...details, city: "Paris" },
            distinctProject: true,
          },
          actor.token,
        )
      ).status,
    ).toBe(409);
    expect(
      (
        await api(
          "admin/dossier",
          { key: randomUUID(), phone, details },
          actor.token,
        )
      ).status,
    ).toBe(409);
    // A genuinely new contact can be created without claiming a distinct existing project.
    const freshPhone = "+2126" + String(Date.now()).slice(-8),
      freshKey = randomUUID();
    const fresh = await Promise.all(
      [1, 2].map(() =>
        api(
          "admin/dossier",
          { key: freshKey, phone: freshPhone, details },
          actor.token,
        ),
      ),
    );
    expect(fresh.map((r) => r.status)).toEqual([200, 200]);
    const freshRefs = await Promise.all(fresh.map((r) => r.json()));
    expect(freshRefs[0].reference).toBe(freshRefs[1].reference);
    created.push(freshRefs[0].reference);
    for (const input of [
      "06 00 00 00 99",
      "00212600000099",
      "+212 (0)6 00 00 00 99",
      "+٢١٢٦٠٠٠٠٠٠٩٩",
    ]) {
      const r = await api("admin/recherche", { phone: input }, actor.token);
      expect(r.status).toBe(200);
      const data = await r.json();
      expect(data.phone).toBe(phone);
      expect(data.rows.some((r) => r.reference === saved.reference)).toBe(true);
      expect(data.rows.some((r) => r.reference === legacy.reference)).toBe(
        true,
      );
    }
    await context.addCookies([
      { name: "bd-access", value: actor.token, url: base },
    ]);
    await page.goto(base + "/dashboard/demandes/nouvelle/");
    await page
      .getByLabel("Numéro du client", { exact: true })
      .fill("06 00 00 00 99");
    await page
      .getByRole("button", { name: "Rechercher le contact", exact: true })
      .click();
    await expect(
      page.getByRole("link", { name: new RegExp(legacy.reference) }),
    ).toBeVisible();
    await page
      .getByLabel("il s’agit d’un projet distinct", { exact: false })
      .check();
    await page
      .getByLabel("Nom du contact", { exact: true })
      .fill(details.display_name);
    await page
      .getByLabel("Modèle ou titre du projet")
      .fill(details.project_label + " · deuxième");
    await page
      .getByLabel("Brief du client")
      .fill("Un projet réellement distinct");
    await page.getByLabel("Dimensions convenues").fill(details.dimensions);
    await page.getByLabel("Finition", { exact: true }).fill(details.finish);
    await page.getByLabel("Ville de livraison").fill("Rabat");
    await page.getByLabel("Notes internes").fill(details.internal_notes);
    await page
      .getByRole("button", { name: "Créer le dossier WhatsApp", exact: true })
      .click();
    await expect(page).toHaveURL(/\/dashboard\/demandes\/BD-/);
    const reference = page.url().split("/").filter(Boolean).at(-1);
    created.push(reference);
    await page.reload();
    await expect(
      page
        .getByText(details.project_label + " · deuxième", { exact: true })
        .first(),
    ).toBeVisible();
    await expect(
      page.locator('.atelierProse').filter({hasText:details.internal_notes}),
    ).toBeVisible();
    const second = ok(
      await service
        .from("inquiries")
        .select("*")
        .eq("reference", reference)
        .single(),
    );
    expect(second.contact_id).toBe(saved.contact_id);
    await page.goto(
      base + "/dashboard/?q=" + encodeURIComponent("06 00 00 00 99"),
    );
    await page
      .locator('a[href="/dashboard/demandes/' + reference + '/"]')
      .click();
    await expect(page).toHaveURL(new RegExp(reference));
    await page.goto(
      base + "/dashboard/demandes/?q=" + encodeURIComponent(suffix),
    );
    await page
      .locator('a[href^="/dashboard/demandes/' + reference + '/"]')
      .click();
    await expect(
      page.locator('.atelierProse').filter({hasText:details.internal_notes}),
    ).toBeVisible();
    await context.route("https://wa.me/**", (r) =>
      r.fulfill({ status: 200, body: "Intercepted; no message sent" }),
    );
    const before = ok(await service.from("inquiries").select("id"));
    const chat = page.getByRole("link", {
      name: "Ouvrir WhatsApp",
      exact: false,
    });
    expect(new URL(await chat.getAttribute("href")).pathname).toBe(
      "/212600000099",
    );
    const popup = page.waitForEvent("popup");
    await chat.click();
    await (await popup).close();
    expect(ok(await service.from("inquiries").select("id"))).toEqual(before);
    await page.goto(base + "/dashboard/demandes/" + legacy.reference + "/");
    await page.getByText("Historique et origine", { exact: true }).click();
    await expect(page.getByText("inspiration", { exact: true })).toBeVisible();
    await expect(page.getByText("instagram", { exact: true })).toBeVisible();
    await fs.mkdir(".local/atelier-review", { recursive: true });
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [name, path] of [
        ["bureau", "/dashboard/"],
        ["dossier", "/dashboard/demandes/" + saved.reference + "/"],
      ]) {
        await page.goto(base + path);
        await expect(page.getByRole('heading',{level:1})).toBeVisible();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        if (width !== 320)
          await page.screenshot({
            path: ".local/atelier-review/" + name + "-" + width + ".png",
            fullPage: true,
          });
      }
    }
    // Real password + TOTP entry still works, not merely a forged client-side role.
    const anon = await browser.newContext();
    const login = await anon.newPage();
    const { keys } = await import("../local.mjs");
    const { TOTP } = await import("otpauth");
    await login.goto(base + "/dashboard/connexion/");
    await login.getByLabel("Adresse e-mail").fill(keys.users.mehdi.email);
    await login.getByLabel("Mot de passe").fill(keys.users.mehdi.password);
    await login.getByRole("button", { name: "Continuer", exact: true }).click();
    await login
      .getByLabel("Code d’authentification à 6 chiffres")
      .fill(new TOTP({ secret: keys.users.mehdi.secret }).generate());
    await login
      .getByRole("button", { name: "Vérifier le code", exact: true })
      .click();
    await expect(login).toHaveURL(base + "/dashboard/");
    await anon.close();
    ok(
      await service
        .from("admin_members")
        .update({ active: false })
        .eq("user_id", actor.id),
    );
    try {
      expect([401, 403]).toContain(
        (
          await api(
            "admin/dossier",
            { key: randomUUID(), phone, details, distinctProject: true },
            actor.token,
          )
        ).status,
      );
      expect(
        (
          await actor.db.rpc("create_whatsapp_case", {
            p_key: randomUUID(),
            p_phone: phone,
            p_details: details,
            p_distinct: true,
          })
        ).error,
      ).toBeTruthy();
      expect(ok(await actor.db.from("contacts").select("id"))).toEqual([]);
    } finally {
      ok(
        await service
          .from("admin_members")
          .update({ active: true })
          .eq("user_id", actor.id),
      );
    }
  } finally {
    for (const ref of created)
      await service.from("inquiries").delete().eq("reference", ref);
    await service.from("inquiries").delete().eq("id", legacy.id);
  }
});

for (const [lang, path] of [
  ["fr", "/projet-sur-mesure/"],
  ["en", "/en/custom-project/"],
  ["ar", "/ar/mashrou-khas/"],
])
  test("Public WhatsApp only · " + lang, async ({ page, context }) => {
    const cases = ok(await service.from("inquiries").select("id")),
      contacts = ok(await service.from("contacts").select("id"));
    await context.route("https://wa.me/**", (r) =>
      r.fulfill({ status: 200, body: "No real message" }),
    );
    await page.goto(base + path);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(
      page.locator("input[type=file],input[name=phone]"),
    ).toHaveCount(0);
    const chat = page.locator("[data-whatsapp-pilot] .productRequestAction");
    await expect(chat).toHaveAttribute("href", /^https:\/\/wa.me\/\d+\?text=/);
    const popup = page.waitForEvent("popup");
    await chat.click();
    await (await popup).close();
    expect(ok(await service.from("inquiries").select("id"))).toEqual(cases);
    expect(ok(await service.from("contacts").select("id"))).toEqual(contacts);
  });
