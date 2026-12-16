import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

if (process.env.NEXT_PUBLIC_LICENSED_FONTS === "true") {
  const expected = {
    "champagne-regular.ttf": "480bfe447174badbde74a3660367e31b7b575c33a3e2f0540277f5c5c26dec4c",
    "champagne-bold.ttf": "424e8a0f2f3351b837613d472dfdc874148e2a0cc8901e79d8297a835e064291",
  };
  let sources;
  const fonts = [];
  for (const [name, hash] of Object.entries(expected)) {
    const path = "public/fonts/" + name;
    let bytes;
    if (existsSync(path)) bytes = readFileSync(path);
    else {
      try {
        sources ??= JSON.parse(process.env.BENZART_FONT_SOURCE_URLS || "{}");
        const source = new URL(sources[name]);
        const project = new URL(process.env.SUPABASE_URL);
        if (project.hostname === "payfkahfedzyojexgbck.supabase.co" || source.origin !== project.origin ||
            source.protocol !== "https:" || source.pathname !== "/storage/v1/object/sign/benzart-build-fonts/" + name ||
            !source.searchParams.get("token")) throw Error();
        const response = await fetch(source, { redirect: "error", signal: AbortSignal.timeout(20000) });
        if (!response.ok) throw Error();
        bytes = Buffer.from(await response.arrayBuffer());
      } catch {
        throw Error("Approved private build font unavailable: " + name);
      }
    }
    if (createHash("sha256").update(bytes).digest("hex") !== hash) throw Error("Build font hash mismatch: " + name);
    fonts.push([path, bytes]);
  }
  mkdirSync("public/fonts", { recursive: true });
  for (const [path, bytes] of fonts) writeFileSync(path, bytes);
  console.log("Approved build fonts verified; source URLs not logged.");
}
