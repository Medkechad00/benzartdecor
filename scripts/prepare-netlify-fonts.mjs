import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

if (process.env.NEXT_PUBLIC_LICENSED_FONTS === "true") {
  const site = "https://benzartdecor.netlify.app";
  if (process.env.CONTEXT !== "production" || process.env.URL?.replace(/\/$/, "") !== site) {
    throw new Error("Les polices Champagne & Limousines sont autorisées pour le contexte Production de benzartdecor.netlify.app.");
  }

  const project = URL.parse(process.env.SUPABASE_URL ?? "");
  if (project?.protocol !== "https:" || project.host !== "payfkahfedzyojexgbck.supabase.co") {
    throw new Error("SUPABASE_URL doit désigner benzart-preprod pour le build des polices.");
  }
  let sources;
  try {
    sources = JSON.parse(process.env.BENZART_FONT_SOURCE_URLS ?? "");
  } catch {
    throw new Error("Renseignez les liens de lecture des polices dans BENZART_FONT_SOURCE_URLS en Production.");
  }

  const fonts = await Promise.all([
    ["champagne-regular.ttf", "480bfe447174badbde74a3660367e31b7b575c33a3e2f0540277f5c5c26dec4c"],
    ["champagne-bold.ttf", "424e8a0f2f3351b837613d472dfdc874148e2a0cc8901e79d8297a835e064291"],
  ].map(async ([name, expectedHash]) => {
    const path = "/storage/v1/object/sign/benzart-build-fonts/" + name;
    let source;
    try {
      source = new URL(sources?.[name]);
    } catch {
      throw new Error("Lien de lecture absent ou invalide pour " + name + ".");
    }
    if (source.origin !== project.origin || source.pathname !== path || !source.searchParams.get("token")) {
      throw new Error("Le lien de lecture doit désigner le fichier approuvé " + name + " dans benzart-preprod.");
    }

    let bytes;
    try {
      const response = await fetch(source, { redirect: "error", signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error("Lecture Storage refusée");
      bytes = Buffer.from(await response.arrayBuffer());
    } catch {
      throw new Error("Lecture de " + name + " impossible. Vérifiez le lien signé dans BENZART_FONT_SOURCE_URLS.");
    }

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
