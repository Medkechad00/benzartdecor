import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import { api, base, service, loginAs, ok } from "../local.mjs";
const day = (now) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Casablanca",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
const safeName = "Samira — recette tranche 2";
test("Samira: frozen V1, explicit sending, due follow-up, V2 and preserved PDF", async ({
  page,
  context,
}) => {
  test.setTimeout(180000);
  const actor = await loginAs("mehdi"),
    other = await loginAs("mohamed");
  ok(
    await service
      .from("admin_members")
      .update({ display_name: "Mehdi" })
      .eq("user_id", actor.id)
      .eq("display_name", "Membre atelier"),
  );
  const details = {
    display_name: safeName,
    project_label: "Rive transparente — recette tranche 2",
    brief: "Table pour six personnes",
    dimensions: "220 × 95 × 75 cm",
    finish: "Résine transparente",
    base: "Piètement métal",
    country: "Maroc",
    city: "Rabat",
    internal_notes: "Livraison au rez-de-chaussée",
    assigned_to: actor.id,
    language: "fr",
  };
  const r = await api(
    "admin/dossier",
    {
      key: randomUUID(),
      phone: "+212600000096",
      details,
      distinctProject: true,
    },
    actor.token,
  );
  expect(r.status).toBe(200);
  const { reference } = await r.json(),
    path = "/dashboard/demandes/" + reference + "/",
    dir = ".local/atelier-slice2";
  await fs.mkdir(dir, { recursive: true });
  const inquiry = ok(
    await service
      .from("inquiries")
      .select("*")
      .eq("reference", reference)
      .single(),
  );
  let keep = false;
  const dispatches = () =>
    service
      .from("quote_dispatches")
      .select("*")
      .eq("inquiry_id", inquiry.id)
      .then(ok);
  try {
    await context.addCookies([
      { name: "bd-access", value: actor.token, url: base },
    ]);
    await context.route("https://wa.me/**", (route) =>
      route.fulfill({
        status: 200,
        body: "Intercepted locally; no message sent",
      }),
    );
    await page.goto(path);
    await page
      .getByRole("link", { name: "Préparer le devis PDF", exact: true })
      .click();
    await page.getByLabel("Prix convenu de la table").fill("17000");
    await page.getByLabel("Frais de livraison").fill("1000");
    await page
      .getByLabel("Destination et délai convenus")
      .fill("Rabat · 4 à 5 semaines après acompte");
    await page
      .getByLabel("Désignation et précisions")
      .fill(
        "Rive transparente · 220 × 95 × 75 cm · résine transparente · métal",
      );
    await page.getByLabel("Acompte (%)", { exact: true }).fill("30");
    const amount = page
      .locator(".deskQuoteSummary dl>div")
      .filter({ has: page.getByText("Acompte (30 %)", { exact: true }) })
      .locator("dd");
    await expect(amount).toContainText(/5[.\s]?400 MAD/);
    await page
      .getByRole("button", { name: "Enregistrer le brouillon", exact: true })
      .click();
    await expect(page.getByRole("status")).toHaveText("Enregistré");
    await page.getByLabel("Mode d’acompte").selectOption("fixed");
    await page.getByLabel("Acompte fixe (MAD)", { exact: true }).fill("5400");
    await expect(page.locator(".deskQuoteSummary")).toContainText(
      /5[.\s]?400 MAD/,
    );
    await page
      .getByRole("button", { name: "Enregistrer le brouillon", exact: true })
      .click();
    await expect(page.getByRole("status")).toHaveText("Enregistré");
    expect(
      ok(
        await service
          .from("inquiry_quote_drafts")
          .select("deposit_terms")
          .eq("inquiry_id", inquiry.id)
          .single(),
      ).deposit_terms,
    ).toEqual({ mode: "fixed", amountCents: 540000 });
    await page.getByLabel("Mode d’acompte").selectOption("percent");
    await page.getByLabel("Acompte (%)", { exact: true }).fill("30");
    await page
      .getByRole("button", { name: "Finaliser V1", exact: true })
      .click();
    await expect(page).toHaveURL(/version=1$/);
    const firstPaper = await page.locator(".quotePaper").innerText();
    const v1 = ok(
      await service
        .from("inquiry_quote_versions")
        .select("*")
        .eq("inquiry_id", inquiry.id)
        .eq("number", 1)
        .single(),
    );
    expect(v1.total_cents).toBe(1800000);
    expect(v1.deposit_cents).toBe(540000);
    expect(v1.agreed_config.dimensions).toBe(details.dimensions);
    expect(await dispatches()).toHaveLength(0);
    await page.evaluate(() => {
      window.print = () => {
        document.body.dataset.printed = "true";
      };
    });
    await page
      .getByRole("button", { name: "Imprimer ou enregistrer en PDF" })
      .click();
    await expect(page.locator("body")).toHaveAttribute("data-printed", "true");
    await page.pdf({
      path: dir + "/samira-v1.pdf",
      format: "A4",
      preferCSSPageSize: true,
    });
    expect(await dispatches()).toHaveLength(0);
    await page.goto(path);
    const chat = page
      .getByRole("region", { name: "Prochaine étape" })
      .getByRole("link", { name: "Ouvrir WhatsApp", exact: false });
    const before = ok(await service.from("inquiries").select("id")),
      contacts = ok(await service.from("contacts").select("id"));
    let popup = page.waitForEvent("popup");
    await chat.click();
    await (await popup).close();
    expect(await dispatches()).toHaveLength(0);
    expect(ok(await service.from("inquiries").select("id"))).toEqual(before);
    expect(ok(await service.from("contacts").select("id"))).toEqual(contacts);
    await page.getByText("Consigner l’envoi de V1", { exact: true }).click();
    await page
      .getByRole("button", { name: "Consigner l’envoi", exact: true })
      .click();
    await expect(page.getByText(/Envoi consigné le/)).toContainText("Mehdi");
    const sent = await dispatches();
    expect(sent).toHaveLength(1);
    expect(sent[0].quote_number).toBe(1);
    expect(sent[0].created_by).toBe(actor.id);
    await page.getByText("Prévoir une relance", { exact: true }).click();
    await page
      .getByLabel("Relancer le", { exact: true })
      .fill(day(new Date(Date.now() - 2 * 86400000)));
    await page.getByLabel("Responsable de la relance").selectOption(actor.id);
    await page
      .getByLabel("Note interne de relance")
      .fill("Vérifier que le PDF est lisible");
    await page
      .getByRole("button", { name: "Prévoir la relance", exact: true })
      .click();
    await expect(page.locator("[data-follow-up]")).toHaveCount(1);
    const task = ok(
      await service
        .from("follow_ups")
        .select("*")
        .eq("inquiry_id", inquiry.id)
        .single(),
    );
    // Future follow-ups must not appear in the due queue.
    expect(
      (
        await api(
          "admin/atelier/relance",
          {
            key: randomUUID(),
            inquiry: inquiry.id,
            dueOn: day(new Date(Date.now() + 5 * 86400000)),
            assignedTo: actor.id,
            note: "Future distinct task",
          },
          actor.token,
        )
      ).status,
    ).toBe(200);
    await page.goto("/dashboard/?responsable=" + other.id);
    await expect(
      page.getByRole("region", { name: "Relances dues" }),
    ).not.toContainText(safeName);
    await page.goto(
      "/dashboard/?responsable=" +
        actor.id +
        "&q=" +
        encodeURIComponent(safeName),
    );
    const queue = page.getByRole("region", { name: "Relances dues" });
    await expect(queue).toContainText(safeName);
    await expect(queue).toContainText("En retard");
    await expect(queue.locator("li")).toHaveCount(1);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: dir + "/bureau-1440.png", fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.mouse.wheel(0, 500);
    await page.screenshot({ path: dir + "/bureau-390.png", fullPage: true });
    await queue.getByRole("link").click();
    const card = page.locator('[data-follow-up="' + task.id + '"]');
    await card
      .getByLabel("Message de relance")
      .fill("Bonjour Samira, avez-vous reçu le devis V1 ? Merci !");
    await expect(card.getByRole('link',{name:'Ouvrir WhatsApp',exact:false})).toHaveAttribute('href',/avez-vous%20re%C3%A7u/);
    expect(
      new URL(
        await card
          .getByRole("link", { name: "Ouvrir WhatsApp", exact: false })
          .getAttribute("href"),
      ).searchParams.get("text"),
    ).toContain("avez-vous reçu");
    popup = page.waitForEvent("popup");
    await card
      .getByRole("link", { name: "Ouvrir WhatsApp", exact: false })
      .click();
    await (await popup).close();
    expect(
      ok(
        await service
          .from("follow_ups")
          .select("state")
          .eq("id", task.id)
          .single(),
      ).state,
    ).toBe("a_faire");
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.mouse.wheel(0, 1000);
      for (const action of [
        card.getByRole("link", { name: "Ouvrir WhatsApp", exact: false }),
        card.getByRole("button", { name: "Marquer la relance faite" }),
      ]) {
        await action.evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        expect(
          await action.evaluate((el) => {
            const r = el.getBoundingClientRect(),
              nav = document
                .querySelector(".deskBottomNav")
                .getBoundingClientRect();
            return (
              r.top >= 0 &&
              r.bottom < nav.top &&
              el.contains(
                document.elementFromPoint(
                  r.x + r.width / 2,
                  r.y + r.height / 2,
                ),
              )
            );
          }),
        ).toBe(true);
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await page.screenshot({path:dir+'/relance-scroll-'+width+'.png'});
    }
    await card
      .getByRole("button", { name: "Marquer la relance faite" })
      .click();
    await expect(card).toContainText("Faite le");
    expect(
      ok(
        await service
          .from("follow_ups")
          .select("completed_by")
          .eq("id", task.id)
          .single(),
      ).completed_by,
    ).toBe(actor.id);
    await page.goto(
      "/dashboard/?responsable=" +
        actor.id +
        "&q=" +
        encodeURIComponent(safeName),
    );
    await expect(
      page.getByRole("region", { name: "Relances dues" }),
    ).toContainText("Aucune relance due");
    await page.goto(path + "devis/");
    await page.getByLabel("Mode d’acompte").selectOption("fixed");
    await page.getByLabel("Acompte fixe (MAD)", { exact: true }).fill("5400");
    await page.getByLabel("Prix convenu de la table").fill("18000");
    await page
      .getByRole("button", { name: "Finaliser V2", exact: true })
      .click();
    await expect(page).toHaveURL(/version=2$/);
    expect(
      ok(
        await service
          .from("inquiry_quote_versions")
          .select("*")
          .eq("inquiry_id", inquiry.id)
          .eq("number", 1)
          .single(),
      ),
    ).toEqual(v1);
    expect(await dispatches()).toEqual(sent);
    await page.goto(path + "devis/?version=1");
    await expect(page.locator(".quotePaper")).toHaveText(firstPaper, {
      useInnerText: true,
    });
    await page.pdf({
      path: dir + "/samira-v1-after-v2.pdf",
      format: "A4",
      preferCSSPageSize: true,
    });
    await page.goto(path);
    await expect(
      page.getByRole("region", { name: "Devis et envois" }),
    ).toContainText("V2");
    await expect(
      page.getByText("Envoi non consigné", { exact: true }),
    ).toBeVisible();
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.screenshot({
        path: dir + "/dossier-" + width + ".png",
        fullPage: true,
      });
    }
    const controls=[];
    for(const width of [390,320]){
      await page.setViewportSize({width,height:844});
      await page.getByRole('button',{name:'Consigner l’envoi de la V2',exact:true}).click();
      await page.locator('.atelierDisclosure').evaluateAll(rows=>rows.forEach(el=>{el.open=true}));
      await page.mouse.wheel(0,600);
      const actions=page.locator('.atelierCaseMain a.btn,.atelierCaseMain a.textlink,.atelierCaseMain button,.atelierCaseMain summary,.atelierCaseMain input,.atelierCaseMain select,.atelierCaseMain textarea');
      let count=0;
      for(const action of await actions.all()){
        if(!await action.isVisible()||!await action.isEnabled())continue;
        await action.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        expect(await action.evaluate(el=>{const r=el.getBoundingClientRect(),nav=document.querySelector('.deskBottomNav').getBoundingClientRect();return r.top>=0&&r.bottom<nav.top&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})).toBe(true);count++;
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);controls.push({width,reachableControls:count});
      await page.screenshot({path:dir+'/all-actions-scroll-'+width+'.png'});
    }
    await fs.writeFile(dir+'/mobile-actions.json',JSON.stringify(controls,null,2));
    const final = ok(
      await service
        .from("inquiries")
        .select("deposit_received_at")
        .eq("id", inquiry.id)
        .single(),
    );
    expect(final.deposit_received_at).toBeNull();
    if (process.env.BENZART_KEEP_ATELIER_FIXTURE === "1") {
      await fs.writeFile(
        dir + "/fixture.json",
        JSON.stringify(
          { reference, url: base + path, id: inquiry.id },
          null,
          2,
        ),
      );
      keep = true;
    }
  } finally {
    if (!keep)
      ok(await service.from("inquiries").delete().eq("id", inquiry.id));
  }
});
