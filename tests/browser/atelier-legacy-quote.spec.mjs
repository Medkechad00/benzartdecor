import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import { base, service, loginAs, ok } from "../local.mjs";
test("Historical Arabic PDF remains readable without inventing a send or changing its origin", async ({
  page,
  context,
  request,
}) => {
  const actor = await loginAs("mohamed");
  const q = ok(
    await service
      .from("inquiries")
      .insert({
        channel: "inspiration",
        source: "instagram",
        phone: "+212600000095",
        note: "أرشيف تجريبي",
        snapshot: { dimensions: "220 × 95 × 75 cm" },
        status: "devis",
        language: "ar",
        landing_path: "/ar/mashrou-khas/",
      })
      .select("*")
      .single(),
  );
  const paper = {
    lang: "ar",
    reference: q.reference,
    model: "طاولة تجريبية",
    recordedEstimate: null,
    estimateLabel: "التقدير",
    seller: "ورشة تجريبية",
    address: "مراكش",
    email: "archive@example.test",
    demo: true,
    labels: [
      "عرض سعر تجريبي",
      "عرض السعر",
      "المرجع",
      "البائع",
      "طاولة",
      "التوصيل",
      "المجموع",
      "عربون بنسبة 30 %",
      "الرصيد",
      "يُستكمل",
      "التوصيل حسب الاتفاق",
      "مقاول",
    ],
    depositBasisPoints: 3000,
  };
  try {
    ok(
      await service
        .from("inquiry_quote_versions")
        .insert({
          inquiry_id: q.id,
          number: 1,
          detail: "220 × 95 × 75 cm · جوز",
          schedule: "الرباط، خمسة أسابيع",
          table_cents: 1700000,
          delivery_cents: 100000,
          paper,
        }),
    );
    const before = ok(
      await service
        .from("inquiry_quote_versions")
        .select("*")
        .eq("inquiry_id", q.id)
        .single(),
    );
    await context.addCookies([
      { name: "bd-access", value: actor.token, url: base },
    ]);
    const path = "/dashboard/demandes/" + q.reference + "/devis/?version=1";
    await page.goto(path);
    await expect(page.locator(".quotePaper")).toHaveAttribute("dir", "rtl");
    await expect(page.locator(".quotePaper")).toContainText(
      new Intl.NumberFormat("ar").format(5400) + " MAD",
    );
    await fs.mkdir(".local/atelier-slice2", { recursive: true });
    await page.pdf({
      path: ".local/atelier-slice2/historical-ar.pdf",
      format: "A4",
      preferCSSPageSize: true,
    });
    expect(
      ok(
        await service
          .from("quote_dispatches")
          .select("id")
          .eq("inquiry_id", q.id),
      ),
    ).toHaveLength(0);
    expect(
      ok(
        await service
          .from("inquiry_quote_versions")
          .select("*")
          .eq("inquiry_id", q.id)
          .single(),
      ),
    ).toEqual(before);
    const after = ok(
      await service
        .from("inquiries")
        .select("channel,source,status")
        .eq("id", q.id)
        .single(),
    );
    expect(after).toEqual({
      channel: "inspiration",
      source: "instagram",
      status: "devis",
    });
    expect((await request.get(path, { maxRedirects: 0 })).status()).toBe(307);
  } finally {
    ok(await service.from("inquiries").delete().eq("id", q.id));
  }
});
