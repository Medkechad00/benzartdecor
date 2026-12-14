import { quote, submit } from "../../lib/intake";
import { body, fail, json, quota, sameOrigin } from "../../lib/http";
import { saveQuote } from "../../app/dashboard/(prive)/demandes/[reference]/devis/actions";
import { quotePaperSchema } from "../../lib/quote";
import { runFlow, staff, settings, orderConditions, Problem } from "./runtime.mjs";
import { phase, traceFlow } from "../../lib/flow-trace";
const escape = (s: unknown) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const fields = (r: { detail: string; schedule: string; table_cents: number | null; delivery_cents: number | null }) => ({ detail: r.detail, schedule: r.schedule, tableCents: r.table_cents, deliveryCents: r.delivery_cents });
export async function fetchFlow(request: Request, env: Record<string, string>, manifest: { assets: string[]; sha: string }) {
  return runFlow(request, env, () => traceFlow(request, "light", async () => {
    try {
      const url = new URL(request.url);
      if (url.pathname === "/api/estimation/") {
        sameOrigin(request); const input = await body(request);
        await phase("estimate.quota", () => quota(request, "estimation"));
        return json(await quote(input));
      }
      if (url.pathname === "/api/demande/") {
        sameOrigin(request); const input = await body(request);
        return json(await phase("inquiry.submit", () => submit(request, input)));
      }
      if (request.method === "POST") { sameOrigin(request); return json(await saveQuote(await body(request))); }
      const { client } = await staff();
      const reference = /^\/dashboard\/demandes\/(BD-[A-F0-9]{14})\/devis\/$/.exec(url.pathname)![1];
      const rawVersion = url.searchParams.get("version");
      if (rawVersion !== null && (!/^[1-9][0-9]*$/.test(rawVersion) || Number(rawVersion) > 2147483647)) throw new Problem(404, "Devis introuvable.");
      const selected = rawVersion === null ? null : Number(rawVersion);
      const inquiry = await phase("quote.inquiry", () => client.from("inquiries").select("id,snapshot,language").eq("reference", reference).maybeSingle());
      if (inquiry.error) throw inquiry.error;
      if (!inquiry.data) throw new Problem(404, "Devis introuvable.");
      const q = inquiry.data;
      const [history, archived, draft, contacts, terms] = await phase("quote.reads", () => Promise.all([
        client.from("inquiry_quote_versions").select("number,finalized_at").eq("inquiry_id", q.id).order("number", { ascending: false }).execute(),
        selected === null ? null : client.from("inquiry_quote_versions").select("*").eq("inquiry_id", q.id).eq("number", selected).maybeSingle(),
        selected !== null ? null : client.from("inquiry_quote_drafts").select("*").eq("inquiry_id", q.id).maybeSingle(),
        selected !== null ? null : settings(), selected !== null ? null : orderConditions(),
      ]));
      if (history.error || archived?.error || draft?.error) throw history.error || archived?.error || draft?.error;
      if (selected !== null && !archived?.data) throw new Problem(404, "Devis introuvable.");
      const version = archived?.data;
      const query = new URLSearchParams();
      for (const k of ["statut", "source", "apres", "id"]) if (url.searchParams.has(k)) query.set(k, url.searchParams.get(k)!);
      const dossier = "/dashboard/demandes/" + reference + "/", suffix = query.size ? "?" + query : "", draftHref = dossier + "devis/" + suffix, versionHref = draftHref + (query.size ? "&" : "?") + "version=";
      const props = phase("quote.prepare", () => version ? { archived: true, paper: quotePaperSchema.parse(version.paper), fields: fields(version), dateValue: version.finalized_at, version: version.number } : {
        archived: false, reference, snapshot: q.snapshot, language: q.language, email: contacts!.email, depositPercent: terms!.depositPercent,
        fields: draft?.data ? fields(draft.data) : null,
        revision: draft?.data?.revision ?? 0, finalized: draft?.data?.finalized ?? false, next: (history.data[0]?.number ?? 0) + 1,
        dateValue: new Date().toISOString(), versionHref,
      });
      const state = JSON.stringify(props).replace(/</g, "\\u003c");
      const links = history.data.map((v: { number: number; finalized_at: string }) => `<a class="textlink" href="${escape(versionHref + v.number)}" ${selected === v.number ? 'aria-current="page"' : ""}>V${v.number} · <span data-quote-date="${escape(v.finalized_at)}">${escape(v.finalized_at)}</span></a>`).join("");
      const styles = manifest.assets.filter(p => p.endsWith(".css")).map(p => `<link rel="stylesheet" href="${escape(p)}">`).join("");
      const html = `<!doctype html><html lang="fr" dir="ltr"><head><meta charset="utf-8"><link rel="icon" type="image/png" href="/marque.png"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Espace atelier · Devis</title>${styles}</head><body><div class="workshopDesk"><main class="adminContent"><div class="quoteControls quoteNavigation"><a class="deskBack" href="${escape(dossier + suffix)}">← Retour au dossier</a><h1>${version ? "Devis finalisé · V" + version.number : "Préparer le devis PDF"}</h1>${version ? `<div class="deskActions"><button class="btn yellow" id="flow-print">Imprimer ou enregistrer en PDF</button><a class="btn light" href="${escape(draftHref)}">Ouvrir le brouillon</a></div>` : "<p>Enregistrez les conditions convenues dans le brouillon. Finalisez une version pour l’imprimer et la retrouver plus tard.</p>"}${links ? '<nav class="quoteHistory" aria-label="Versions finalisées">' + links + "</nav>" : ""}</div><div id="flow-editor"></div><noscript>Activez JavaScript pour préparer et imprimer le devis. <a href="/dashboard/">Retour à l’atelier</a></noscript></main></div><script id="flow-state" type="application/json">${state}</script><script src="/__benzart_flow/editor-${manifest.sha}.js" defer></script></body></html>`;
      return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "X-Benzart-Flow": "light" } });
    } catch (error) { return fail(error); }
  }));
}
