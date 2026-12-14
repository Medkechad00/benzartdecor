import { AsyncLocalStorage } from "node:async_hooks";
// Workers clocks advance on I/O, not on synchronous CPU work. These spans locate
// request phases; only Cloudflare trace cpuTime measures total request CPU.
type Trace = { probe: string; engine: string; phases: { name: string; ms: number; kind: string }[] };
const registry = globalThis as unknown as Record<symbol, AsyncLocalStorage<Trace>>;
const key = Symbol.for("benzart.flow.trace.v1");
const storage = registry[key] ?? (registry[key] = new AsyncLocalStorage<Trace>());
export function phase<T>(name: string, work: () => T): T {
  const trace = storage.getStore();
  if (!trace) return work();
  const start = performance.now();
  const finish = (kind: string) => trace.phases.push({ name, ms: Math.round((performance.now() - start) * 100) / 100, kind });
  try {
    const result = work();
    if (result && typeof (result as { then?: unknown }).then === "function")
      return Promise.resolve(result).finally(() => finish("elapsed")) as T;
    finish("sync-elapsed"); return result;
  } catch (error) { finish("error-elapsed"); throw error; }
}
export async function traceFlow(request: Request, engine: string, work: () => Promise<Response>) {
  const probe = request.headers.get("x-benzart-cpu-probe") || "";
  if (!/^[a-z0-9-]{1,80}$/.test(probe)) return work();
  const trace: Trace = { probe, engine, phases: [] };
  return storage.run(trace, async () => {
    try { return await work(); }
    finally { console.info("benzart_flow_trace", JSON.stringify(trace)); }
  });
}
