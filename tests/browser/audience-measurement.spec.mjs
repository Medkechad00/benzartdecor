import { test, expect, devices } from "@playwright/test";
import fs from "node:fs/promises";

const base = process.env.BENZART_TEST_SITE_URL || "http://127.0.0.1:3020";
const routes = { fr: "/tables-a-manger/", en: "/en/dining-tables/", ar: "/ar/tawilat-taam/" };
const copy = {
  fr: { title: "Mesure d’audience", accept: "Accepter la mesure d’audience", decline: "Refuser la mesure d’audience", preferences: "Préférences de mesure d’audience" },
  en: { title: "Audience measurement", accept: "Accept audience measurement", decline: "Decline audience measurement", preferences: "Audience measurement preferences" },
  ar: { title: "قياس زيارات الموقع", accept: "الموافقة على قياس الزيارات", decline: "رفض قياس الزيارات", preferences: "تفضيلات قياس الزيارات" },
};
const sdkDirectory = ".local/audience-measurement";
const gaId = process.env.NEXT_PUBLIC_GA_ID;
const gaFile = `${sdkDirectory}/ga-${gaId}-sdk.js`;
test.skip(!/^G-[A-Z0-9]+$/.test(gaId || "") || process.env.NEXT_PUBLIC_VERCEL_ANALYTICS !== "true",
  "Build the local review with both optional analytics providers enabled.");
test.beforeAll(async () => {
  await fs.mkdir(sdkDirectory, { recursive: true });
  for (const [name, url] of [["ga", "https://www.googletagmanager.com/gtag/js?id=" + process.env.NEXT_PUBLIC_GA_ID],
    ["vercel", "https://benzartdecor.com/_vercel/insights/script.js"]]) {
    const file = name === "ga" ? gaFile : `${sdkDirectory}/${name}-sdk.js`;
    try { await fs.access(file); }
    catch {
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
      expect(response.ok).toBe(true);
      await fs.writeFile(file, await response.text());
    }
  }
});

// Real downloaded SDKs, isolated collectors: no test hit reaches Google or Vercel.
// The Vercel SDK skips webdriver/headless visitors, so transport checks emulate a visitor.
async function visitor(browser, width = 390, lang = "fr") {
  const device = browser.browserType().name() === "webkit" ? "iPhone 13" : "Pixel 7";
  const context = await browser.newContext({ ...devices[device], viewport: { width, height: 844 }, locale: lang, serviceWorkers: "block" });
  context.setDefaultTimeout(20000);
  context.setDefaultNavigationTimeout(browser.browserType().name() === "webkit" ? 60000 : 30000);
  await context.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
  // Observe the browser's send time: the automation route can receive an already
  // initiated beacon later, especially during WebKit navigation on a busy host.
  await context.addInitScript(() => {
    const record = (input, via) => {
      const url = new URL(typeof input === "string" ? input : input.url || String(input), location.href);
      if (!/(^|\.)google-analytics\.com$/.test(url.hostname)) return;
      console.log("audience-transport " + JSON.stringify({ at: Date.now(), via, choice: localStorage.getItem("bd-measure"), event: url.searchParams.get("en") }));
    };
    const beacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url, data) => { record(url, "beacon"); return beacon(url, data); };
    const fetch = window.fetch.bind(window);
    window.fetch = (input, init) => { record(input, "fetch"); return fetch(input, init); };
  });
  const requests = [], blocked = [];
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url());
    if (url.hostname === "wa.me") return route.fulfill({ status: 200, body: "Intercepted; no message sent" });
    if (url.hostname === "www.googletagmanager.com" && url.pathname.startsWith("/gtag/")) {
      requests.push({ at: Date.now(), vendor: "ga4", kind: "tag", path: url.pathname });
      return route.fulfill({ status: 200, contentType: "application/javascript", body: await fs.readFile(gaFile, "utf8") });
    }
    if (url.pathname === "/_vercel/insights/script.js") {
      requests.push({ at: Date.now(), vendor: "vercel", kind: "tag", path: url.pathname });
      return route.fulfill({ status: 200, contentType: "application/javascript", body: await fs.readFile(sdkDirectory + "/vercel-sdk.js", "utf8") });
    }
    const google = /(^|\.)google-analytics\.com$/.test(url.hostname) || /(^|\.)analytics\.google\.com$/.test(url.hostname);
    if (google || url.pathname.startsWith("/_vercel/insights/")) {
      requests.push({ at: Date.now(), vendor: google ? "ga4" : "vercel", kind: "event", path: url.pathname,
        query: url.search, body: request.postData() || "" });
      return route.fulfill({ status: 204, body: "" });
    }
    if (url.origin !== new URL(base).origin) {
      blocked.push(url.origin + url.pathname);
      return route.fulfill({ status: 204, body: "" });
    }
    return route.continue();
  });
  return { context, page: await context.newPage(), requests, blocked };
}

const banner = page => page.getByRole("region", { name: /Mesure d’audience|Audience measurement|قياس زيارات الموقع/ });
const preference = (page, lang) => page.getByRole("button", { name: copy[lang].preferences, exact: true });
const choice = (page, lang, accept) => banner(page).getByRole("button", { name: copy[lang][accept ? "accept" : "decline"], exact: true });
function networkSummary(rows) {
  return rows.map(({ at, vendor, kind, path, query = "", body = "" }) => {
    let event;
    if (kind === "event") {
      if (vendor === "ga4") event = new URLSearchParams(query).get("en") || new URLSearchParams(body).get("en");
      else { try { event = JSON.parse(body).en || "page_view"; } catch {} }
    }
    return { at, vendor, kind, path, ...(event ? { event } : {}) };
  });
}
async function none(page, requests) {
  await page.waitForTimeout(800);
  expect(requests).toEqual([]);
  expect(await page.locator('script[src*="googletagmanager.com"], script[src*="insights/script"]').count()).toBe(0);
}

for (const lang of ["fr", "en", "ar"]) for (const width of [320, 390]) {
  test(`Audience banner, decline, product and credit · ${lang} ${width}`, async ({ browser }, info) => {
    const { context, page, requests } = await visitor(browser, width, lang);
    try {
      page.setDefaultTimeout(20000);
      await page.goto(base + routes[lang] + "rive-transparente/", { waitUntil: "domcontentloaded" });
      await expect(banner(page)).toHaveCount(1);
      await expect(banner(page)).toContainText("Benzart Decor");
      await expect(page.locator("html")).toHaveAttribute("dir", lang === "ar" ? "rtl" : "ltr");
      const panel = await banner(page).boundingBox(), dock = await page.locator(".productActionDock").boundingBox();
      expect(panel.y + panel.height).toBeLessThanOrEqual(dock.y - 8);
      expect(panel.x).toBeGreaterThanOrEqual(0); expect(panel.x + panel.width).toBeLessThanOrEqual(width);
      const accept = await choice(page, lang, true).boundingBox(), decline = await choice(page, lang, false).boundingBox();
      expect(Math.abs(accept.width - decline.width)).toBeLessThanOrEqual(1);
      expect(accept.height).toBeGreaterThanOrEqual(44); expect(decline.height).toBe(accept.height);
      const styles = await banner(page).locator("button").evaluateAll(buttons => buttons.map(button => {
        const style = getComputedStyle(button);
        return [style.color, style.backgroundColor, style.borderColor, style.fontWeight];
      }));
      expect(styles[0]).toEqual(styles[1]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await none(page, requests);
      await page.locator('input[name="wa-city"]').focus();
      await expect(banner(page)).toBeHidden();
      await expect(page.locator(".productActionDock")).toBeHidden();
      await page.locator("h1").click();
      await expect(banner(page)).toBeVisible();
      await expect(page.locator(".productActionDock")).toBeVisible();
      await page.screenshot({ path: info.outputPath("banner-" + lang + "-" + width + ".png"), timeout: 15000 });
      await page.locator(".estimate").evaluate(element => element.scrollIntoView({ block: "start", behavior: "instant" }));
      const price = await page.locator(".estimate").boundingBox(), visibleBanner = await banner(page).boundingBox();
      expect(price.y + price.height).toBeLessThanOrEqual(visibleBanner.y);
      const beforeChoice = page.waitForEvent("popup");
      await page.locator(".productRequestAction").click(); await (await beforeChoice).close();
      await expect(banner(page)).toHaveCount(1);
      await none(page, requests);
      await choice(page, lang, false).click();
      await expect(banner(page)).toHaveCount(0);
      expect(await page.evaluate(() => localStorage.getItem("bd-measure"))).toBe("non");
      await page.reload({ waitUntil: "domcontentloaded" }); await expect(banner(page)).toHaveCount(0); await none(page, requests);
      const city = page.locator('input[name="wa-city"]');
      await city.fill("طنجة & Paris");
      const estimate = page.waitForResponse(r => new URL(r.url()).pathname === "/api/estimation/");
      await page.locator(".measureGrid input").first().fill("230"); expect((await estimate).status()).toBe(200);
      await page.locator("h1").click();
      const chat = page.locator(".productRequestAction"); await expect(chat).toHaveAttribute("href", /^https:\/\/wa.me\/212660203060\?/);
      expect(new URL(await chat.getAttribute("href")).searchParams.get("text")).toContain("طنجة & Paris");
      const popup = page.waitForEvent("popup"); await chat.click(); await (await popup).close();
      await none(page, requests);
      const credit = page.locator("footer a.reviewStudio");
      await expect(credit).toHaveText("Mohamed Elkechchad"); await expect(credit).toHaveAttribute("href", "https://wa.me/212679310770");
      await credit.scrollIntoViewIfNeeded(); await expect(credit).toBeInViewport();
      await preference(page, lang).click();
      await expect(choice(page, lang, true)).toBeFocused();
      await expect(banner(page)).toHaveCount(1);
      expect(await page.evaluate(() => localStorage.getItem("bd-measure"))).toBe("non");
      await choice(page, lang, false).click();
      await credit.click(); await expect(page).toHaveURL("https://wa.me/212679310770");
    } finally { await context.close(); }
  });
}

test("Acceptance loads both real SDKs; refusal survives a language switch; withdrawal stops loaded transports", async ({ browser }, info) => {
  const { context, page, requests, blocked } = await visitor(browser);
  const withdrawal = [];
  const transports = [];
  let withdrawnAt;
  page.on("console", message => {
    if (message.text().startsWith("audience-withdrawal ")) withdrawal.push(JSON.parse(message.text().slice("audience-withdrawal ".length)));
    if (message.text().startsWith("audience-choice-time ")) withdrawnAt = Number(message.text().slice("audience-choice-time ".length));
    if (message.text().startsWith("audience-transport ")) transports.push(JSON.parse(message.text().slice("audience-transport ".length)));
  });
  try {
    await page.goto(base + routes.fr + "rive-transparente/?phone=private#note", { waitUntil: "domcontentloaded" });
    await choice(page, "fr", false).click();
    await page.locator(".langMenu summary").first().click(); await page.locator('.langMenu a[lang="en"]').first().click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await none(page, requests);
    await page.goto(base + routes.en + "rive-transparente/?phone=private#note", { waitUntil: "domcontentloaded" });
    await expect(page.locator('input[name="wa-city"]')).toBeEnabled();
    await preference(page, "en").click(); await choice(page, "en", true).click();
    await expect.poll(() => requests.some(r => r.vendor === "ga4" && r.kind === "event" && (r.query + r.body).includes("en=page_view"))).toBe(true);
    await expect.poll(() => requests.some(r => r.vendor === "vercel" && r.path.endsWith("/view"))).toBe(true);
    const accepted = networkSummary(requests), acceptedCount = requests.length;
    expect(requests.filter(r => r.kind === "event").every(r => !decodeURIComponent(r.query + r.body).includes("phone=private"))).toBe(true);
    const loaded = requests.filter(r => r.vendor === "ga4" && r.kind === "tag").length;
    await page.reload({ waitUntil: "domcontentloaded" }); await expect(banner(page)).toHaveCount(0);
    await expect.poll(() => requests.filter(r => r.vendor === "ga4" && r.kind === "tag").length).toBeGreaterThan(loaded);
    await page.locator(".langMenu summary").first().click(); await page.locator('.langMenu a[lang="ar"]').first().click();
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(banner(page)).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("bd-measure"))).toBe("oui");
    await page.waitForTimeout(1500);
    await page.evaluate(id => {
      const originalSet = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        originalSet.call(this, key, value);
        if (key === "bd-measure" && value === "non") console.log("audience-choice-time " + Date.now());
      };
      addEventListener("beforeunload", () => {
        window.gtag?.("event", "withdrawal_probe");
        window.va?.("event", { name: "withdrawal_probe" });
        console.log("audience-withdrawal " + JSON.stringify({ disabled: window["ga-disable-" + id], choice: localStorage.getItem("bd-measure") }));
      }, { once: true });
    }, gaId);
    await preference(page, "ar").click();
    const mark = requests.length;
    const afterReloadAndLanguage = networkSummary(requests.slice(acceptedCount));
    const reloaded = page.waitForEvent("domcontentloaded");
    await choice(page, "ar", false).click();
    await reloaded;
    expect(withdrawal).toContainEqual({ disabled: true, choice: "non" });
    await page.waitForTimeout(1800);
    expect(withdrawnAt).toBeGreaterThan(0);
    const timing = JSON.stringify({ withdrawnAt, transports, requests: networkSummary(requests.slice(mark)) }, null, 2);
    await fs.writeFile(`${sdkDirectory}/network-timing-${browser.browserType().name()}.json`, timing);
    await info.attach("withdrawal-timing", { body: timing, contentType: "application/json" });
    expect(transports.length).toBeGreaterThan(0);
    expect(transports.filter(r => r.choice !== "oui")).toEqual([]);
    expect(networkSummary(requests.slice(mark).filter(r => r.at >= withdrawnAt))).toEqual([]);
    await expect(banner(page)).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("bd-measure"))).toBe("non");
    requests.length = 0;
    await page.reload({ waitUntil: "domcontentloaded" }); await none(page, requests);
    await fs.writeFile(info.outputPath("network.json"), JSON.stringify({ gaId, firstVisitAndDecline: [], accepted, afterReloadAndLanguage,
      withdrawalProbe: withdrawal, afterWithdrawal: networkSummary(requests), collectorResponses: "intercepted locally (204); not provider delivery or GA4 Realtime confirmation", blocked }, null, 2));
  } finally { await context.close(); }
});

test("Stored acceptance is reused; withdrawal in another tab stops both pages", async ({ browser }) => {
  const { context, page, requests } = await visitor(browser);
  try {
    await page.goto(base + "/", { waitUntil: "domcontentloaded" }); await choice(page, "fr", true).click();
    const other = await context.newPage(); await other.goto(base + "/en/", { waitUntil: "domcontentloaded" });
    await expect(banner(other)).toHaveCount(0);
    await expect.poll(() => requests.filter(r => r.kind === "tag").length).toBeGreaterThanOrEqual(4);
    await preference(other, "en").click(); await choice(other, "en", false).click();
    await expect.poll(() => page.evaluate(() => typeof window.gtag).catch(() => "navigating")).toBe("undefined");
    await expect.poll(() => other.evaluate(() => typeof window.gtag).catch(() => "navigating")).toBe("undefined");
    requests.length = 0;
    await page.goto(base + "/ar/", { waitUntil: "domcontentloaded" }); await other.reload({ waitUntil: "domcontentloaded" }); await none(page, requests);
  } finally { await context.close(); }
});
