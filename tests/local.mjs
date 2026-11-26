import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { TOTP } from "otpauth";
import { loadEnvFile } from "node:process";
loadEnvFile(".env.local");
export const base = "http://127.0.0.1:3000";
if (
  process.env.SUPABASE_URL !== "http://127.0.0.1:55421" ||
  process.env.SITE_URL !== base ||
  process.env.SITE_LIVE !== "false"
)
  throw Error("La recette exige la pile locale de démonstration.");
export const keys = JSON.parse(fs.readFileSync(".local/access.json", "utf8"));
export const client = (key = process.env.SUPABASE_ANON_KEY, token) =>
  createClient(process.env.SUPABASE_URL, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: token
      ? { headers: { Authorization: "Bearer " + token } }
      : undefined,
  });
export const service = client(process.env.SUPABASE_SERVICE_ROLE_KEY);
export function ok(r) {
  if (r.error) throw Error(r.error.message);
  return r.data;
}
export async function loginAs(name) {
  const db = client(),
    u = keys.users[name];
  const login = ok(
    await db.auth.signInWithPassword({ email: u.email, password: u.password }),
  );
  if (!u.secret)
    return { db, id: login.user.id, token: login.session.access_token };
  const f = ok(await db.auth.mfa.listFactors()).totp[0];
  const token = ok(
    await db.auth.mfa.challengeAndVerify({
      factorId: f.id,
      code: new TOTP({ secret: u.secret }).generate(),
    }),
  ).access_token;
  return { db, id: login.user.id, token };
}
export async function api(path, p, token, options = {}) {
  return fetch(base + "/api/" + path + "/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      origin: base,
      ...(token ? { cookie: "bd-access=" + token } : {}),
      ...options,
    },
    body: JSON.stringify(p),
  });
}
