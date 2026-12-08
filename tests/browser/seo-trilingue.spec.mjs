import { test, expect } from "@playwright/test";
import { base } from "../local.mjs";
import { models } from "../../supabase/demo/catalogue.mjs";

test("Les pages du sitemap ont des équivalents réciproques et des liens locaux valides", async ({
  page,
  request,
}) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  // Local review can crawl the demos via the catalogue, outside the sitemap.
  for (const model of models) {
    const dining = model.category === "tables-a-manger";
    for (const root of [
      model.category,
      dining ? "en/dining-tables" : "en/coffee-tables",
      dining ? "ar/tawilat-taam" : "ar/tawilat-qahwa",
    ]) {
      const path = base + "/" + root + "/" + model.slug + "/";
      expect(urls).not.toContain(path);
      urls.push(path);
    }
  }
  const pages = new Map();
  for (const url of urls) {
    expect(new URL(url).origin).toBe(base);
    const res = await request.get(url);
    expect(res.status(), url).toBe(200);
    const info = await page.evaluate(
      (html) => {
        const doc = new DOMParser().parseFromString(html, "text/html");
        return {
          lang: doc.documentElement.lang,
          dir: doc.documentElement.dir,
          title: doc.title,
          desc: doc.querySelector('meta[name="description"]')?.content,
          h1: [...doc.querySelectorAll("h1")].map((h) => h.textContent.trim()),
          canonical: doc.querySelector('link[rel="canonical"]')?.href,
          robots: doc.querySelector('meta[name="robots"]')?.content,
          alts: Object.fromEntries(
            [...doc.querySelectorAll('link[rel="alternate"][hreflang]')].map(
              (l) => [l.hreflang, l.href],
            ),
          ),
          hrefs: [...doc.querySelectorAll("a[href]:not([hreflang])")].map((a) =>
            a.getAttribute("href"),
          ),
          ids: [...doc.querySelectorAll("[id]")].map((e) => e.id),
          parts: [...doc.querySelectorAll("header.mast nav,footer")].map(
            (e) => e.textContent,
          ),
          body: [
            ...doc.querySelectorAll(
              "main p,main h1,main h2,main label,main summary,main a,footer a",
            ),
          ]
            .map((e) => e.textContent)
            .join(" "),
        };
      },
      await res.text(),
    );
    expect(info.h1, url).toHaveLength(1);
    expect(info.h1[0].length, url).toBeGreaterThan(2);
    expect(info.title, url).toBeTruthy();
    expect(info.desc, url).toBeTruthy();
    expect(info.robots, url).toContain("noindex");
    expect(info.canonical, url).toBe(url);
    expect(info.alts[info.lang], url).toBe(url);
    expect(info.dir, url).toBe(info.lang === "ar" ? "rtl" : "ltr");
    expect(info.parts, url).toHaveLength(2);
    if (info.lang !== "fr")
      expect(info.body, url).not.toMatch(
        /Choisissez vos|Présenter mon projet|Demander un devis|Consulter le guide|Quel budget prévoir|Comparer deux tables|Quelle longueur|Voir le modèle|Notre atelier|L’estimation en MAD/,
      );
    pages.set(url, info);
  }
  const locale = (path) =>
    path.startsWith("/ar/") ? "ar" : path.startsWith("/en/") ? "en" : "fr";
  for (const [url, p] of pages) {
    for (const [lang, equivalent] of Object.entries(p.alts)) {
      expect(pages.get(equivalent)?.lang, url).toBe(lang);
      expect(pages.get(equivalent)?.alts[p.lang], url).toBe(url);
    }
    for (const href of p.hrefs) {
      const dst = new URL(href, url);
      if (dst.origin !== base) continue;
      expect(locale(dst.pathname), url + " → " + href).toBe(p.lang);
      const target = pages.get(base + dst.pathname);
      expect(target, url + " → " + href).toBeDefined();
      if (dst.hash)
        expect(target.ids, url + " → " + href).toContain(
          decodeURIComponent(dst.hash.slice(1)),
        );
    }
  }
  for (const u of [
    "/page-introuvable/",
    "/en/page-not-found/",
    "/ar/safha-ghayr-mawjuda/",
    "/realisations/",
    "/en/completed-projects/",
    "/ar/injazat/",
  ]) {
    const response = await page.goto(u);
    expect(response.status(), u).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", locale(u));
    await expect(page.locator("h1")).toHaveText(
      {
        fr: "Cette page est introuvable",
        en: "Page not found",
        ar: "الصفحة غير موجودة",
      }[locale(u)],
    );
    await expect(page.locator(".langMenu summary")).toBeVisible();
  }
});
