import { platformRequest, privateResponse } from "./boundary.mjs";
import { optimizePublicMedia, preferWebp } from "./media-optimizer.mjs";
import { staticPilot } from "./static-pilot.mjs";
import pilot from "../.open-next/pilot-manifest.mjs";
import { fastPublicMedia, fastPublicAsset } from "./public-media-fast.mjs";
import { guestMediaDenial } from "./guest-guard.mjs";
import { phase, traceFlow } from "../lib/flow-trace.ts";
const nextHandler = async () => (await import("../.open-next/worker.js")).default;
let nextUsed = false;
const lightUsed = new Set();
const seenFlowRoutes = new Set();

export default {
  async fetch(request, env, ctx) {
    const snapshot = await staticPilot(request, env, pilot);
    if (snapshot) return snapshot;
    const asset = await fastPublicAsset(request, env, pilot);
    if (asset) return asset;
    const media = await fastPublicMedia(request, env, pilot);
    if (media) return media;
    const denial = guestMediaDenial(request, pilot.headers);
    if (denial) return denial;
    const routePath = new URL(request.url).pathname;
    const lightRoute = (request.method === "POST" && /^\/api\/(?:estimation|demande)\/$/.test(routePath)) ||
      (["GET", "POST"].includes(request.method) && /^\/dashboard\/demandes\/BD-[A-F0-9]{14}\/devis\/$/.test(routePath) && !request.headers.has("next-action"));
    if (lightRoute && env.BENZART_DEPLOY_ENV === "recette" && env.SITE_LIVE === "false" &&
        env.BENZART_RECETTE_SUPABASE_REF !== "payfkahfedzyojexgbck" &&
        env.SUPABASE_URL === "https://" + env.BENZART_RECETTE_SUPABASE_REF + ".supabase.co") {
      const module = request.method === "GET" ? "quote-get" : "flow-write";
      const firstLightUse = !lightUsed.has(module); lightUsed.add(module);
      return traceFlow(request, "light-wrapper-" + module, async () => {
        const { fetchFlow } = await phase("light.load." + module, () => module === "quote-get"
          ? import("../.open-next/flow-get.mjs") : import("../.open-next/flow-worker.mjs"));
        const response = await fetchFlow(platformRequest(request), env, pilot);
        for (const [key, value] of pilot.headers) if (!response.headers.has(key)) response.headers.set(key, value);
        response.headers.set("X-Benzart-Flow", "light");
        response.headers.set("X-Benzart-Flow-Use", firstLightUse ? "first" : "repeat");
        response.headers.set("X-Benzart-Flow-Module", module);
        return privateResponse(request, response);
      });
    }
    const firstNextUse = !nextUsed; nextUsed = true;
    const path = new URL(request.url).pathname;
    const flowRoute = /^\/api\/(?:estimation|demande)\/?$/.test(path) ? path
      : /^\/dashboard\/demandes\/BD-[A-F0-9]{14}\/devis\/?$/.test(path) ? "/dashboard/demandes/[reference]/devis/" : null;
    const firstFlowRoute = flowRoute !== null && !seenFlowRoutes.has(flowRoute);
    if (flowRoute) seenFlowRoutes.add(flowRoute);
    return traceFlow(request, "next", async () => {
    const handler = await phase("next.load", nextHandler);
    const trusted = preferWebp(platformRequest(request));
    const image = await optimizePublicMedia(trusted, env, ctx, handler.fetch);
    const result = privateResponse(request, image ?? await phase("next.dispatch", () => handler.fetch(trusted, env, ctx)));
    if (flowRoute) {
      result.headers.set("X-Benzart-Next-Use", firstNextUse ? "first" : "repeat");
      result.headers.set("X-Benzart-Flow-Route-Use", firstFlowRoute ? "first" : "repeat");
    }
    return result;
    });
  },
  async scheduled(_event, env, ctx) {
    if (env.BENZART_CRON_ENABLED !== "true") return;
    if (!env.CRON_SECRET || env.PURGE_PROSPECTS !== "false") throw Error("Unsafe maintenance configuration");
    const handler = await nextHandler();
    // Internal dispatch through the same full-stack Worker, without a second service.
    ctx.waitUntil((async () => {
      const response = await handler.fetch(new Request(new URL("/api/maintenance/", env.SITE_URL), {
        headers: { authorization: "Bearer " + env.CRON_SECRET },
      }), env, ctx);
      if (!response.ok) throw Error("Maintenance HTTP " + response.status);
    })());
  },
};
