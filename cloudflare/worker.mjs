import handler from "../.open-next/worker.js";
import { platformRequest, privateResponse } from "./boundary.mjs";

export default {
  async fetch(request, env, ctx) {
    return privateResponse(request, await handler.fetch(platformRequest(request), env, ctx));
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
