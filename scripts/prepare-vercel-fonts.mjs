// Récupère les polices Champagne & Limousines sous licence depuis le bucket privé
// Supabase `benzart-build-fonts` avant `next build`, puis vérifie leurs empreintes.
// Sans NEXT_PUBLIC_LICENSED_FONTS=true, le script ne fait rien et Fahkwang sert de repli.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const expected = {
  "champagne-regular.ttf": "480bfe447174badbde74a3660367e31b7b575c33a3e2f0540277f5c5c26dec4c",
  "champagne-bold.ttf": "424e8a0f2f3351b837613d472dfdc874148e2a0cc8901e79d8297a835e064291",
};

if (process.env.NEXT_PUBLIC_LICENSED_FONTS === "true") {
  const fonts = [];
  let storage;
  for (const [name, hash] of Object.entries(expected)) {
    const path = "public/fonts/" + name;
    let bytes = existsSync(path) ? readFileSync(path) : null;
    if (!bytes) {
      if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY)
        throw Error("SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY requis pour lire " + name);
      storage ??= createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      }).storage;
      const { data, error } = await storage.from("benzart-build-fonts").download(name);
      if (error || !data) throw Error("Police privée indisponible : " + name);
      bytes = Buffer.from(await data.arrayBuffer());
    }
    if (createHash("sha256").update(bytes).digest("hex") !== hash)
      throw Error("Empreinte inattendue pour " + name);
    fonts.push([path, bytes]);
  }
  mkdirSync("public/fonts", { recursive: true });
  for (const [path, bytes] of fonts) writeFileSync(path, bytes);
  console.log("Polices Champagne & Limousines vérifiées pour le build.");
}
