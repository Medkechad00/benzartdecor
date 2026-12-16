import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { base } from "../tests/local.mjs";

const url = base + "/tables-basses/ronde-fumee/";
const mobile = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
};
const network = {
  offline: false,
  latency: 80,
  downloadThroughput: 1.6e6 / 8,
  uploadThroughput: 750e3 / 8,
};
const browser = await chromium.launch({ channel: "chrome" });
async function measure() {
  const context = await browser.newContext(mobile);
  try {
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", network);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.addInitScript(() => {
      window.vitals = { lcp: null, cls: 0 };
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          const el = e.element;
          window.vitals.lcp = {
            ms: Math.round(e.startTime),
            element: el?.tagName,
            parent: el?.parentElement?.className,
            alt: el?.getAttribute("alt"),
            url: e.url,
            area: e.size,
          };
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries())
          if (!e.hadRecentInput) window.vitals.cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    const response = await page.goto(url, { waitUntil: "networkidle" });
    assert.equal(response?.status(), 200);
    assert.equal(await page.locator("h1").innerText(), "Ronde fumée");
    await page.waitForTimeout(1000);
    await page.locator(".productPhoto img").evaluate((img) => img.decode());
    const run = await page.evaluate(() => {
      const { lcp, cls } = window.vitals;
      const resource = performance.getEntriesByName(lcp?.url || "").at(-1);
      return {
        lcp, cls, ttfb: Math.round(performance.getEntriesByType("navigation")[0].responseStart),
        resource: resource && {
          bytes: resource.encodedBodySize,
          start: Math.round(resource.startTime), end: Math.round(resource.responseEnd),
        },
      };
    });
    assert.ok(run.lcp?.ms > 0 && run.lcp.element);
    return run;
  } finally {
    await context.close();
  }
}
try {
  await measure(); // Préchauffage du serveur et du cache image, exclu des trois essais.
  const runs = [];
  for (let i = 0; i < 3; i++) runs.push(await measure());
  const result = {
    url, chrome: browser.version(), mobile, network, cpuThrottle: 4, runs,
    medianMs: runs.map((r) => r.lcp.ms).sort((a, b) => a - b)[1],
  };
  fs.mkdirSync(".local", { recursive: true });
  fs.writeFileSync(process.argv[2] || ".local/mobile.json", JSON.stringify(result, null, 2) + "\n");
  console.log(result.medianMs + " ms · " + runs.map((r) => r.lcp.ms).join(" / "));
} finally {
  await browser.close();
}
