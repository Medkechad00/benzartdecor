import { createHmac } from "node:crypto";
// Offline provisioning for a Supabase project using an active HS256 JWT signing secret.
export function roleToken(role, secret, seconds = 86400 * 30) {
  if (!["benzart_worker", "benzart_intake"].includes(role) || !secret)
    throw Error("Identité ou clé de signature absente.");
  const part = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000),
    data =
      part({ alg: "HS256", typ: "JWT" }) +
      "." +
      part({ role, iss: "supabase", iat: now, exp: now + seconds });
  return (
    data + "." + createHmac("sha256", secret).update(data).digest("base64url")
  );
}
