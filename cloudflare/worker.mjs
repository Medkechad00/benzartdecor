import handler from "../.open-next/worker.js";
import { platformRequest, privateResponse } from "./boundary.mjs";
import { optimizePublicMedia, preferWebp } from "./media-optimizer.mjs";
import { staticPilot } from "./static-pilot.mjs";
import pilot from "../.open-next/pilot-manifest.mjs";

export default {
  async fetch(request, env, ctx) {
    const snapshot = await staticPilot(request, env, pilot);
    if (snapshot) return snapshot;
    const trusted = preferWebp(platformRequest(request));
    const image = await optimizePublicMedia(trusted, env, ctx, handler.fetch);
    return privateResponse(request, image ?? await handler.fetch(trusted, env, ctx));
  },
  async scheduled(_event, env, ctx) {
    if (env.BENZART_CRON_ENABLED !== "true") return;
    if (!env.CRON_SECRET || env.PURGE_PROSPECTS !== "false") throw Error("Unsafe maintenance configuration");
    // Internal dispatch through the same full-stack Worker, without a second service.
    ctx.waitUntil((async () => {
      const response = await handler.fetch(new Request(new URL("/api/maintenance/", env.SITE_URL), {
        headers: { authorization: "Bearer " + env.CRON_SECRET },
      }), env, ctx);
      if (!response.ok) throw Error("Maintenance HTTP " + response.status);
    })());
  },
};
