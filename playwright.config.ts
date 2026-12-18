import { defineConfig } from "@playwright/test";
const localSite = new URL(process.env.BENZART_TEST_SITE_URL || "http://127.0.0.1:3000");
if (localSite.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(localSite.hostname)) {
  throw Error("La recette Playwright exige une URL locale.");
}

export default defineConfig({
  testDir: "./tests/browser",
  workers: 1,
  timeout: 150000,
  expect: { timeout: 20000 },
  use: {
    actionTimeout: 30000,
    baseURL: localSite.origin,
    browserName: process.env.BENZART_TEST_BROWSER === "webkit" ? "webkit" : "chromium",
    channel: process.env.BENZART_TEST_BROWSER ? undefined : "chrome",
    headless: true,
    viewport: { width: 1440, height: 900 },
    locale: "fr-FR",
  },
  reporter: "list",
});
