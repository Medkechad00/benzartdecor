import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

// Functional regressions on the local Images simulator, not a production latency budget.
// Keep one worker, all assertions, and the localhost guard in the base configuration.
export default defineConfig({
  ...base,
  timeout: 420000,
  expect: { ...base.expect, timeout: 120000 },
  use: { ...base.use, actionTimeout: 120000, navigationTimeout: 120000 },
});
