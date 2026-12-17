// Keep the existing browser key and values, shared by every public language.
export const audiencePreferenceKey = "bd-measure";
export type AudiencePreference = "oui" | "non" | null;
let volatilePreference: AudiencePreference | undefined;

export function readAudiencePreference(): AudiencePreference {
  if (typeof window === "undefined") return null;
  if (volatilePreference !== undefined) return volatilePreference;
  try {
    const value = window.localStorage.getItem(audiencePreferenceKey);
    return value === "oui" || value === "non" ? value : null;
  } catch {
    return null;
  }
}

export function saveAudiencePreference(value: Exclude<AudiencePreference, null>) {
  try {
    window.localStorage.setItem(audiencePreferenceKey, value);
    volatilePreference = undefined;
    return true;
  } catch {
    // A blocked/full store must not leave a previous acceptance effective.
    volatilePreference = value;
    if (value === "non") {
      try { window.localStorage.removeItem(audiencePreferenceKey); } catch {}
    }
    return false;
  }
}

export function audienceMeasurementAllowed() {
  return readAudiencePreference() === "oui";
}

let googleTransportGateInstalled = false;

function isGoogleCollection(input: RequestInfo | URL) {
  try {
    const address = typeof input === "string" || input instanceof URL ? String(input) : input.url;
    const url = new URL(address, window.location.href);
    return /(^|\.)google-analytics\.com$/.test(url.hostname) && /\/(?:g\/|j\/)?collect\/?$/.test(url.pathname);
  } catch {
    return false;
  }
}

export function installGoogleConsentGate() {
  if (typeof window === "undefined" || googleTransportGateInstalled) return;
  googleTransportGateInstalled = true;
  // Install before gtag captures the transports. Already-batched GA4 events can
  // otherwise flush during WebKit unload even after ga-disable is set.
  // Only GA collection endpoints are gated; application fetches are untouched.
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    if (isGoogleCollection(input) && !audienceMeasurementAllowed()) {
      return Promise.resolve(new Response(null, { status: 204 }));
    }
    return originalFetch(input, init);
  };
  if (window.navigator.sendBeacon) {
    const originalBeacon = window.navigator.sendBeacon.bind(window.navigator);
    window.navigator.sendBeacon = (url, data) => {
      // Acknowledge a discarded beacon so the SDK does not retry via a fallback.
      if (isGoogleCollection(url) && !audienceMeasurementAllowed()) return true;
      return originalBeacon(url, data);
    };
  }
}

export function audienceEvent<T extends { url: string }>(event: T): T | null {
  if (!audienceMeasurementAllowed()) return null;
  try {
    const url = new URL(event.url);
    return { ...event, url: url.origin + url.pathname };
  } catch {
    return null;
  }
}
