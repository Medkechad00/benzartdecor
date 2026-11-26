import { cookies } from "next/headers";
import { db, Problem, origin } from "./db";
import { z } from "zod";
import { quota } from "./http";
const cookie = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: origin.startsWith("https:"),
  path: "/",
};
export async function login(req: Request, input: unknown) {
  await quota(req, "auth", 30, 600);
  const p = z
    .object({ email: z.email().max(200), password: z.string().min(1).max(256) })
    .parse(input);
  const client = db();
  const r = await client.auth.signInWithPassword(p);
  if (r.error) throw new Problem(401, "Identifiants incorrects.");
  const member = await client
    .from("admin_members")
    .select("active")
    .eq("user_id", r.data.user.id)
    .maybeSingle();
  if (!member.data?.active)
    throw new Problem(403, "Ce compte n’a pas accès à l’atelier.");
  const factors = await client.auth.mfa.listFactors();
  if (factors.error) throw factors.error;
  let id = factors.data.totp[0]?.id,
    uri: string | undefined;
  if (!id) {
    const f = await client.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "Benzart " + Date.now(),
    });
    if (f.error) throw f.error;
    id = f.data.id;
    uri = f.data.totp.uri;
  }
  const jar = await cookies();
  jar.set(
    "bd-pending",
    JSON.stringify({
      access: r.data.session.access_token,
      refresh: r.data.session.refresh_token,
      id,
    }),
    { ...cookie, maxAge: 300 },
  );
  return { mfa: true, uri };
}
export async function verify(req: Request, input: unknown) {
  await quota(req, "totp", 25, 600);
  const code = z
    .object({ code: z.string().regex(/^\d{6}$/) })
    .parse(input).code;
  const jar = await cookies(),
    pending = jar.get("bd-pending");
  if (!pending) throw new Problem(401, "Recommencez la connexion.");
  const t = JSON.parse(pending.value);
  const client = db();
  if (
    (
      await client.auth.setSession({
        access_token: t.access,
        refresh_token: t.refresh,
      })
    ).error
  )
    throw new Problem(401, "Session expirée.");
  const r = await client.auth.mfa.challengeAndVerify({ factorId: t.id, code });
  if (r.error) throw new Problem(401, "Code incorrect ou expiré.");
  const role = await client.rpc("is_admin");
  if (!role.data) throw new Problem(403, "Accès refusé.");
  jar.delete("bd-pending");
  jar.set("bd-access", r.data.access_token, {
    ...cookie,
    maxAge: r.data.expires_in,
  });
  return { ok: true };
}
