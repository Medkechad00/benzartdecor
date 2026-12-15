import { isIP } from "node:net";

export function platformRequest(request) {
  const headers = new Headers(request.headers);
  // This header is internal: always discard a caller-provided value.
  headers.delete("x-benzart-worker-ip");
  const address = request.headers.get("cf-connecting-ip")?.trim();
  // cf is runtime metadata, never inferred from a user-controlled header.
  if (request.cf && address && isIP(address)) headers.set("x-benzart-worker-ip", address);
  return new Request(request, { headers });
}

export function privateResponse(request, response) {
  const path = new URL(request.url).pathname;
  if (!/^\/(?:api|dashboard)(?:\/|$)/.test(path)) return response;
  const result = new Response(response.body, response);
  result.headers.set("Cache-Control", "private, no-store");
  result.headers.set("CDN-Cache-Control", "no-store");
  result.headers.set("Cloudflare-CDN-Cache-Control", "no-store");
  result.headers.set("X-Robots-Tag", "noindex, nofollow");
  return result;
}
