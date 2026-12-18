import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import { admin, db, internal, Problem, service } from "./db";
import { quota, seal, sign, unseal } from "./http";

// This callback has one fixed path. Request bodies cannot choose a destination.
export function staffCallback() {
  const configured = process.env.AUTH_REDIRECT_ORIGIN || (process.env.VERCEL ? "" : process.env.SITE_URL || "http://127.0.0.1:3000");
  const url = new URL(configured);
  const allowed = (process.env.AUTH_ALLOWED_ORIGINS || (process.env.VERCEL ? "" : configured)).split(",").map(s => s.trim());
  if (!allowed.includes(url.origin) || url.href !== url.origin + "/" ||
    (url.protocol !== "https:" && !(!process.env.VERCEL && url.protocol === "http:" && ["127.0.0.1", "localhost"].includes(url.hostname))))
    throw new Error("Invalid auth redirect configuration");
  return url.origin + "/dashboard/activation/";
}
const cookieOptions = () => ({ httpOnly: true, sameSite: "strict" as const, secure: staffCallback().startsWith("https:"), path: "/", maxAge: 600 });
const setupSchema = z.object({ access: z.string(), refresh: z.string(), user: z.uuid(), invitation: z.boolean(), expires: z.number() });
type Setup = z.infer<typeof setupSchema>;
type LinkState = { eligible: boolean; invitation: boolean; mayLogin: boolean };
export async function linkState(client: ReturnType<typeof db>) {
  const r = await client.rpc("staff_link_state");
  if (r.error) throw new Problem(401, "Session expirée. Recommencez la connexion.");
  return r.data as unknown as LinkState;
}
export async function recoverStaff(req: Request, input: unknown) {
  await quota(req, "recovery");
  const { email } = z.object({ email: z.email().max(254).transform(s => s.trim().toLowerCase()) }).strict().parse(input);
  const redirectTo = staffCallback();
  const rate = await internal("intake").rpc("take_request_quota", { p_bucket: sign("recovery-email:" + email), p_limit: 3, p_seconds: 900 });
  if (rate.error) throw rate.error;
  // Email-specific limits and provider errors never reveal membership.
  if (rate.data === 0) {
    const member = await internal("intake").rpc("recoverable_staff", { p_email: email });
    if (member.error) throw member.error;
    if (member.data) await db().auth.resetPasswordForEmail(email, { redirectTo });
  }
  return { ok: true, message: "Si cette adresse correspond à un accès actif, un lien de récupération lui sera envoyé." };
}
async function saveSetup(value: Setup) {
  (await cookies()).set("bd-setup", seal(value), cookieOptions());
}
async function setupClient() {
  let value: Setup;
  try {
    value = setupSchema.parse(unseal((await cookies()).get("bd-setup")?.value || ""));
    if (value.expires < Date.now()) throw Error("expired");
  } catch { throw new Problem(401, "Lien expiré ou déjà utilisé. Demandez un nouveau lien."); }
  const client = db();
  const session = await client.auth.setSession({ access_token: value.access, refresh_token: value.refresh });
  const user = await client.auth.getUser();
  if (session.error || user.error || user.data.user?.id !== value.user) throw new Problem(401, "Session expirée. Demandez un nouveau lien.");
  const state = await linkState(client);
  if (!state.eligible || state.invitation !== value.invitation) throw new Problem(403, "Cet accès n’est plus disponible. Contactez le responsable.");
  return { client, value };
}
async function setupStatus(client: ReturnType<typeof db>) {
  const factors = await client.auth.mfa.listFactors();
  if (factors.error) throw new Problem(401, "Session expirée.");
  return { ok: true, mfaRequired: factors.data.totp.some(f => f.status === "verified") };
}
export async function exchangeStaffLink(req: Request, input: unknown) {
  await quota(req, "activation");
  (await cookies()).delete("bd-setup");
  const v = z.object({ token: z.string().min(16).max(400), type: z.enum(["invite", "recovery"]) }).strict().parse(input);
  const client = db();
  const r = await client.auth.verifyOtp({ token_hash: v.token, type: v.type });
  if (r.error || !r.data.session || !r.data.user) throw new Problem(400, "Lien expiré ou déjà utilisé. Demandez un nouveau lien.");
  const state = await linkState(client);
  if (!state.eligible) { await client.auth.signOut(); throw new Problem(403, "Cet accès n’est plus disponible. Contactez le responsable."); }
  await saveSetup({ access: r.data.session.access_token, refresh: r.data.session.refresh_token, user: r.data.user.id, invitation: state.invitation, expires: Date.now() + 600_000 });
  return setupStatus(client);
}
export async function staffSetupStatus() { return setupStatus((await setupClient()).client); }
export async function changeStaffPassword(req: Request, input: unknown) {
  await quota(req, "activation");
  const v = z.object({ password: z.string().min(12).max(200), code: z.string().regex(/^\d{6}$/).optional() }).strict().parse(input);
  const { client, value } = await setupClient();
  const factors = await client.auth.mfa.listFactors();
  if (factors.error) throw new Problem(401, "Session expirée.");
  const factor = factors.data.totp.find(f => f.status === "verified");
  if (factor) {
    if (!v.code) throw new Problem(400, "Saisissez le code de votre application d’authentification.");
    const verified = await client.auth.mfa.challengeAndVerify({ factorId: factor.id, code: v.code });
    if (verified.error) throw new Problem(401, "Code incorrect ou expiré.");
    value.access = verified.data.access_token; value.refresh = verified.data.refresh_token;
    await saveSetup(value);
  }
  const updated = await client.auth.updateUser({ password: v.password });
  if (updated.error) throw new Problem(400, "Impossible de modifier le mot de passe. Utilisez un mot de passe différent ou demandez un nouveau lien.");
  const finished = await service().rpc("finish_staff_password", { p_user: value.user, p_invitation: value.invitation });
  if (finished.error) throw new Problem(503, "Le mot de passe a été modifié. La fermeture des sessions doit être réessayée avant de continuer.");
  const jar = await cookies();
  for (const name of ["bd-setup", "bd-access", "bd-pending"]) jar.delete(name);
  return { ok: true };
}
export async function staffManager() {
  const session = await admin();
  const allowed = await session.client.rpc("can_manage_staff");
  if (allowed.error || !allowed.data) throw new Problem(403, "La gestion de l’équipe est réservée au responsable autorisé.");
  return session;
}
export async function inviteStaff(input: unknown) {
  const { client } = await staffManager();
  const v = z.object({ key: z.uuid(), email: z.email().max(254), name: z.string().trim().min(1).max(100), resend: z.boolean().default(false), confirmed: z.literal(true) }).strict().parse(input);
  const redirectTo = staffCallback();
  const reservation = await client.rpc("reserve_staff_invitation", { p_key: v.key, p_email: v.email, p_name: v.name, p_resend: v.resend });
  if (reservation.error) {
    if (reservation.error.code === "40001") throw new Problem(409, "Compte ou invitation existante : relisez la liste avant de réessayer.");
    throw reservation.error;
  }
  const r = reservation.data as { id: string; state: string; send: boolean; lease?: string; existingUser?: string };
  if (!r.send) return { id: r.id, state: r.state };
  let delivered = false;
  try {
    const provider = service();
    const existing = r.existingUser ? await provider.auth.admin.getUserById(r.existingUser) : null;
    const result = existing?.data.user?.email_confirmed_at
      ? await db().auth.resetPasswordForEmail(v.email.toLowerCase(), { redirectTo })
      : await provider.auth.admin.inviteUserByEmail(v.email.toLowerCase(), { redirectTo, data: { atelier_invitation_id: r.id } });
    delivered = !result.error;
  } catch { /* Record provider failure without email, token or credential logs. */ }
  const finished = await client.rpc("finish_staff_invitation", { p_id: r.id, p_lease: r.lease!, p_delivered: delivered });
  if (finished.error) throw new Problem(503, "Confirmation d’envoi indisponible. Réessayez avec la même invitation.");
  return { id: r.id, state: finished.data };
}
