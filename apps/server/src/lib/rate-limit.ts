import type { MiddlewareHandler } from "hono";

/** Tiny in-memory fixed-window limiter. Good enough for a single-instance demo. */
export function rateLimit(opts: { windowMs: number; max: number; key?: string }): MiddlewareHandler {
  const hits = new Map<string, { count: number; reset: number }>();
  return async (c, next) => {
    const ip =
      c.req.header("cf-connecting-ip") ??
      c.req.header("x-real-ip") ??
      c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ??
      "local";
    const k = `${opts.key ?? c.req.path}:${ip}`;
    const now = Date.now();
    const entry = hits.get(k);
    if (!entry || entry.reset < now) {
      hits.set(k, { count: 1, reset: now + opts.windowMs });
    } else {
      entry.count++;
      if (entry.count > opts.max) {
        c.header("Retry-After", String(Math.ceil((entry.reset - now) / 1000)));
        return c.json({ error: "Too many attempts. Please wait a minute and try again." }, 429);
      }
    }
    if (hits.size > 5000) for (const [key, v] of hits) if (v.reset < now) hits.delete(key);
    await next();
  };
}
