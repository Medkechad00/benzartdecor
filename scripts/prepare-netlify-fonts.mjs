import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

if (process.env.NEXT_PUBLIC_LICENSED_FONTS === "true") {
  const site = "https://benzartdecor.netlify.app";
  if (process.env.CONTEXT !== "production" || process.env.URL?.replace(/\/$/, "") !== site) {
    throw new Error("Les polices Champagne & Limousines sont autorisées pour le contexte Production de benzartdecor.netlify.app.");
  }

  const project = "https://payfkahfedzyojexgbck.supabase.co";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (process.env.SUPABASE_URL?.replace(/\/$/, "") !== project || !serviceKey) {
    throw new Error("Configurez la connexion serveur à benzart-preprod dans le build Netlify Production.");
  }

  const bucket = createClient(project, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(input, {
        ...init,
        redirect: "error",
        signal: AbortSignal.timeout(20000),
      }),
    },
  }).storage.from("benzart-build-fonts");
  const fonts = await Promise.all([
    ["champagne-regular.ttf", "480bfe447174badbde74a3660367e31b7b575c33a3e2f0540277f5c5c26dec4c"],
    ["champagne-bold.ttf", "424e8a0f2f3351b837613d472dfdc874148e2a0cc8901e79d8297a835e064291"],
  ].map(async ([name, expectedHash]) => {
    const { data, error } = await bucket.download(name);
    if (error || !data) {
      throw new Error("Impossible de charger " + name + " depuis le bucket privé benzart-build-fonts.");
    }

    const bytes = Buffer.from(await data.arrayBuffer());
    if (createHash("sha256").update(bytes).digest("hex") !== expectedHash) {
      throw new Error("L’empreinte de " + name + " ne correspond pas au fichier approuvé.");
    }
    return { name, bytes };
  }));

  await mkdir("public/fonts", { recursive: true });
  for (const { name, bytes } of fonts) {
    await writeFile("public/fonts/" + name, bytes);
  }
  console.log("Polices Champagne & Limousines Regular et Bold vérifiées pour le build.");
}
