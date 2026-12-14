// This adapter is bundled only into the limited Workers recipe path. Domain,
// selection, quote validation and atomic save code are imported unchanged.
import { AsyncLocalStorage } from "node:async_hooks";
import { phase } from "../../lib/flow-trace.ts";
import { conditionsSchema } from "../../lib/order-content.ts";
const requests = new AsyncLocalStorage();
export const runFlow = (request, env, work) => requests.run({ request, env }, work);
const context = () => { const c = requests.getStore(); if (!c) throw Error("Missing flow context"); return c; };
export const live = process.env.SITE_LIVE === "true";
export const review = false;
export const origin = process.env.SITE_URL;
export class Problem extends Error { constructor(status, message) { super(message); this.status = status; } }
async function exchange(token, path, method = "GET", payload) {
  const { env } = context();
  const response = await fetch(env.SUPABASE_URL + path, { method, redirect: "manual", cache: "no-store",
    headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: "Bearer " + (token || env.SUPABASE_ANON_KEY),
      ...(payload === undefined ? {} : { "Content-Type": "application/json" }) },
    ...(payload === undefined ? {} : { body: JSON.stringify(payload) }), signal: AbortSignal.timeout(15000) });
  // redirect:error requires a newer compatibility flag than the existing
  // recipe date. Never follow a redirect carrying the user's/internal token.
  if (response.status >= 300 && response.status < 400) throw new Problem(503, "Service momentanément indisponible.");
  const data = await response.json();
  return response.ok ? { data, error: null } : { data: null, error: { code: data.code || String(response.status), message: data.message || "Provider failure" } };
}
class Query {
  constructor(token, table, payload) { this.token = token; this.table = table; this.payload = payload; this.query = new URLSearchParams(); }
  select(columns) { this.query.set("select", columns); return this; }
  eq(key, value) { this.query.set(key, "eq." + value); return this; }
  order(key, { ascending = true } = {}) { this.query.set("order", key + (ascending ? ".asc" : ".desc")); return this; }
  then(resolve, reject) { return this.execute().then(resolve, reject); }
  async execute() { return exchange(this.token, "/rest/v1/" + this.table + (this.query.size ? "?" + this.query : ""), this.payload === undefined ? "GET" : "POST", this.payload); }
  async maybeSingle() { const r = await this.execute(); if (r.error) return r; if (!Array.isArray(r.data) || r.data.length > 1) return { data: null, error: { code: "PGRST116" } }; return { data: r.data[0] || null, error: null }; }
  async single() { const r = await this.maybeSingle(); return r.data ? r : { data: null, error: r.error || { code: "PGRST116" } }; }
}
export function db(token) {
  return {
    from: table => { if (!["models", "inquiries", "inquiry_quote_versions", "inquiry_quote_drafts", "site_settings", "published_order_content"].includes(table)) throw Error("Unsupported flow read"); return new Query(token, table); },
    rpc: (name, payload = {}) => { if (!["is_admin", "take_request_quota", "save_inquiry_quote", "submission_result", "submit_inquiry"].includes(name)) throw Error("Unsupported flow RPC"); return new Query(token, "rpc/" + name, payload); },
    auth: { getUser: async t => { const r = await exchange(t, "/auth/v1/user"); return { data: { user: r.data }, error: r.error }; } },
  };
}
export function internal(role) { if (role !== "intake") throw Error("Unsupported role"); return db(context().env.INTAKE_JWT); }
export async function admin() {
  const token = /(?:^|;\s*)bd-access=([^;]+)/.exec(context().request.headers.get("cookie") || "")?.[1];
  if (!token) throw new Problem(401, "Connectez-vous à l’espace atelier.");
  const client = db(token);
  const { data: { user }, error } = await phase("auth.user", () => client.auth.getUser(token));
  if (error || !user) throw new Problem(401, "Session expirée. Reconnectez-vous.");
  const role = await phase("auth.role-session", () => client.rpc("is_admin"));
  if (role.error || role.data !== true) throw new Problem(403, "Accès réservé aux administrateurs avec double authentification.");
  return { client, user, token };
}
export const staff = admin;
export async function requestCookies() {
  const header = context().request.headers.get("cookie") || "";
  return { get(name) { const part = header.split(";").map(p => p.trim()).find(p => p.startsWith(name + "=")); if (!part) return undefined; const raw = part.slice(name.length + 1); try { return { value: decodeURIComponent(raw) }; } catch { return { value: raw }; } } };
}
export async function settings() { const r = await db().from("site_settings").select("whatsapp,email,instagram,pinterest,version").eq("id", 1).single(); if (r.error) throw r.error; return r.data; }
export async function orderConditions() { const r = await db().from("published_order_content").select("payload").eq("slot", "conditions").single(); if (r.error) throw r.error; return conditionsSchema.parse(r.data.payload); }
// Next-only exports referenced by imports erased by tree shaking.
export const service = () => { throw Error("Service role forbidden in lightweight path"); };
