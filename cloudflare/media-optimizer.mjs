const publicMediaPath = (path) => /^\/media\/[\w-]+\.webp\/?$/.test(path) ||
  /^\/photos-clients\/[a-f0-9-]{36}\/[a-f0-9-]{36}\/?$/i.test(path);

export function preferWebp(request) {
  if (new URL(request.url).pathname !== "/_next/image/") return request;
  const supported = request.headers.get("accept")?.toLowerCase().split(",").some((part) => {
    const [type, ...params] = part.trim().split(";");
    return type.trim() === "image/webp" && !params.some((p) => /^\s*q\s*=/.test(p) && Number(p.split("=")[1]) === 0);
  });
  if (!supported) return request;
  const headers = new Headers(request.headers); headers.set("accept", "image/webp");
  return new Request(request, { headers });
}

function byteResponse(response) {
  if (!response.body) return response;
  const reader = response.body.getReader();
  // Next's streamed response is not a byte stream; the OpenNext header reader
  // requires BYOB. Adapt the stream without buffering the whole photograph.
  const body = new ReadableStream({
    type: "bytes",
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) { controller.close(); controller.byobRequest?.respond(0); }
      else controller.enqueue(new Uint8Array(value));
    },
    cancel(reason) { return reader.cancel(reason); },
  });
  return new Response(body, response);
}

// OpenNext's default optimizer fetches relative sources from ASSETS only.
// Published media instead needs a fresh anonymous application/RLS check.
export async function optimizePublicMedia(request, env, ctx, fetchApp) {
  const url = new URL(request.url);
  if (url.pathname !== "/_next/image/") return null;
  const source = url.searchParams.get("url");
  if (!source?.startsWith("/") || source.startsWith("//")) return null;
  const target = new URL(source, url);
  if (target.origin !== url.origin || !publicMediaPath(target.pathname)) return null;
  const imageEnv = { ...env, ASSETS: {
    async fetch(input, init) {
      const upstream = new URL(input instanceof Request ? input.url : String(input));
      if (upstream.origin === url.origin && publicMediaPath(upstream.pathname)) {
        // Never forward cookies, bearer tokens or a signed private-media URL.
        return byteResponse(await fetchApp(new Request(upstream), env, ctx));
      }
      return env.ASSETS.fetch(input, init);
    },
  } };
  const response = await fetchApp(preferWebp(request), imageEnv, ctx);
  const result = new Response(response.body, response);
  for (const header of ["Cache-Control", "CDN-Cache-Control", "Cloudflare-CDN-Cache-Control"]) {
    result.headers.set(header, header === "Cache-Control" ? "private, no-store" : "no-store");
  }
  return result;
}
