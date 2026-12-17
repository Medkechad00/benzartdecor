import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

function source(file, dependencies = {}) {
  const js = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function("require", "module", "exports", js)(id => {
    if (!(id in dependencies)) throw Error("Unexpected dependency: " + id);
    return dependencies[id];
  }, module, module.exports);
  return module.exports;
}

function browser(run) {
  const previous = globalThis.window;
  let value = null;
  globalThis.window = { localStorage: { getItem: () => value, setItem: (_key, next) => { value = next; } } };
  try { run(globalThis.window, next => { value = next; }); }
  finally { if (previous === undefined) delete globalThis.window; else globalThis.window = previous; }
}

test("Audience preference keeps legacy values and denies absent, invalid or unreadable storage", () => {
  browser((window, stored) => {
    const consent = source("lib/audience-consent.ts");
    assert.equal(consent.audiencePreferenceKey, "bd-measure");
    for (const value of [null, "", "true", "initial", "oui", "non"]) {
      stored(value);
      assert.equal(consent.audienceMeasurementAllowed(), value === "oui");
    }
    window.localStorage.getItem = () => { throw Error("Blocked"); };
    assert.equal(consent.audienceMeasurementAllowed(), false);
  });
});

test("A failed storage write cannot retain acceptance after withdrawal", () => {
  browser((window, stored) => {
    const consent = source("lib/audience-consent.ts");
    stored("oui");
    window.localStorage.setItem = () => { throw Error("Quota exceeded"); };
    window.localStorage.removeItem = () => stored(null);
    assert.equal(consent.saveAudiencePreference("non"), false);
    assert.equal(consent.readAudiencePreference(), "non");
    assert.equal(consent.audienceMeasurementAllowed(), false);
    assert.equal(source("lib/audience-consent.ts").audienceMeasurementAllowed(), false, "a fresh document cannot reuse the stale acceptance");
  });
});

test("Both custom analytics transports recheck consent before every event", () => {
  browser((window, stored) => {
    const consent = source("lib/audience-consent.ts"), google = [], vercel = [];
    const previous = process.env.NEXT_PUBLIC_VERCEL_ANALYTICS;
    process.env.NEXT_PUBLIC_VERCEL_ANALYTICS = "true";
    try {
      window.gtag = (...args) => google.push(args);
      const { track } = source("lib/web.ts", {
        "@vercel/analytics": { track: (...args) => vercel.push(args) },
        "./domain": {}, "./audience-consent": consent,
      });
      for (const value of [null, "non"]) {
        stored(value); track("whatsapp_click", "tables-basses", "ronde", "fr");
      }
      assert.equal(google.length, 0); assert.equal(vercel.length, 0);
      consent.saveAudiencePreference("oui"); track("whatsapp_click", "tables-basses", "ronde", "ar");
      assert.deepEqual(google, [["event", "whatsapp_click", { language: "ar", item_category: "tables-basses", item_id: "ronde" }]]);
      assert.equal(vercel.length, 1);
      consent.saveAudiencePreference("non"); track("estimate_view");
      assert.equal(google.length, 1); assert.equal(vercel.length, 1);
    } finally {
      if (previous === undefined) delete process.env.NEXT_PUBLIC_VERCEL_ANALYTICS;
      else process.env.NEXT_PUBLIC_VERCEL_ANALYTICS = previous;
    }
  });
});

test("Vercel beforeSend blocks already-loaded automatic events after withdrawal and strips query/hash", () => {
  browser((_window, stored) => {
    const consent = source("lib/audience-consent.ts");
    const event = { type: "pageview", url: "https://benzartdecor.com/en/?phone=private#note" };
    assert.equal(consent.audienceEvent(event), null);
    stored("oui");
    assert.deepEqual(consent.audienceEvent(event), { ...event, url: "https://benzartdecor.com/en/" });
    assert.equal(event.url, "https://benzartdecor.com/en/?phone=private#note");
    assert.equal(consent.audienceEvent({ url: "invalid" }), null);
    stored("non");
    assert.equal(consent.audienceEvent(event), null);
  });
});

test("GA transport gate drops buffered fetch/beacon after withdrawal and preserves application requests", async () => {
  const previous = globalThis.window, sent = [];
  let stored = "oui";
  globalThis.window = {
    location: { href: "https://benzartdecor.com/" },
    localStorage: { getItem: () => stored, setItem: (_key, value) => { stored = value; } },
    fetch: async (...args) => { sent.push(["fetch", ...args]); return new Response(null, { status: 202 }); },
    navigator: { sendBeacon: (...args) => { sent.push(["beacon", ...args]); return true; } },
  };
  try {
    const consent = source("lib/audience-consent.ts");
    consent.installGoogleConsentGate();
    const guardedFetch = window.fetch, guardedBeacon = window.navigator.sendBeacon;
    consent.installGoogleConsentGate();
    assert.equal(window.fetch, guardedFetch, "installed once before the SDK captures it");
    const collector = "https://region1.google-analytics.com/g/collect?tid=G-EXAMPLE";
    assert.equal((await guardedFetch(collector)).status, 202);
    guardedBeacon(collector, "accepted");
    assert.equal(sent.length, 2);
    consent.saveAudiencePreference("non");
    assert.equal((await guardedFetch(new Request(collector), { method: "POST" })).status, 204);
    assert.equal(guardedBeacon(new URL(collector), "buffered"), true);
    assert.equal(sent.length, 2, "no buffered collection reaches either native transport");
    await guardedFetch("/api/estimation/", { method: "POST" });
    await guardedFetch("https://google-analytics.com.example.org/g/collect");
    assert.equal(sent.length, 4, "only the exact GA collector domain is gated");
    consent.saveAudiencePreference("oui");
    await guardedFetch(collector);
    assert.equal(sent.length, 5, "a new explicit acceptance permits measurement again");
  } finally {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  }
});
