import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { whatsappPilotEnabled } from "./whatsapp-quote.mjs";

export function recipeWhatsAppPilot() {
  try {
    // Runtime bindings are authoritative on the Worker. During static builds
    // there is no request context, so use the guarded build environment.
    return whatsappPilotEnabled(getCloudflareContext().env as unknown as Record<string, unknown>);
  } catch {
    return whatsappPilotEnabled(process.env);
  }
}
