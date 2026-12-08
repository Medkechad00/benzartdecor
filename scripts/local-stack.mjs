import { readFileSync } from "node:fs";

export function loopback(url) {
  const parsed = new URL(url);
  if (parsed.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(parsed.hostname) ||
      parsed.username || parsed.password || parsed.pathname !== "/" || parsed.search || parsed.hash) {
    throw Error("Une origine HTTP de boucle locale est requise.");
  }
  return parsed;
}

export function localStack(path = "supabase/config.toml") {
  const config = readFileSync(path, "utf8");
  const project = config.match(/^project_id\s*=\s*"([a-z0-9_-]+)"\s*$/m)?.[1];
  const section = (name) => config.split(/\r?\n(?=\[)/)
    .find((part) => part.startsWith(`[${name}]`)) || "";
  const site = section("auth").match(/^site_url\s*=\s*"([^"]+)"/m)?.[1];
  const api = section("api").match(/^port\s*=\s*(\d+)/m)?.[1];
  if (!project || !site || !api) throw Error("Configuration Supabase locale incomplète.");
  return {
    container: "supabase_db_" + project,
    site: loopback(site).origin,
    apiPort: api,
  };
}
