export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
};

type Bucket = { hits: number[]; touchedAt: number };
const buckets = new Map<string, Bucket>();
const WINDOW_MS = 60_000;

/**
 * Sliding-window log. Process-local by design — Work 22 swaps this for a
 * shared store (Upstash/Redis) so serverless instances agree on the count.
 */
export function rateLimit(options: {
  key: string;
  limit: number;
  windowMs?: number;
  now?: number;
}): RateLimitResult {
  const now = options.now ?? Date.now();
  const windowMs = options.windowMs ?? WINDOW_MS;
  const cutoff = now - windowMs;

  for (const [key, bucket] of buckets) {
    if (bucket.touchedAt < cutoff) buckets.delete(key);
  }

  const bucket = buckets.get(options.key) ?? { hits: [], touchedAt: now };
  const hits = bucket.hits.filter((hit) => hit > cutoff);
  const allowed = hits.length < options.limit;

  if (allowed) hits.push(now);

  buckets.set(options.key, { hits, touchedAt: now });

  return {
    allowed,
    limit: options.limit,
    remaining: Math.max(0, options.limit - hits.length),
    resetAt: hits.length > 0 ? hits[0] + windowMs : now + windowMs,
  };
}

/** Only trust forwarding headers when deployed behind a known proxy. */
export function clientKey(request: Request, scope: string) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "local";
  return `${scope}:${ip}`;
}

export function rateLimitHeaders(result: RateLimitResult) {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
    ...(result.allowed ? {} : { "Retry-After": String(Math.ceil((result.resetAt - Date.now()) / 1000)) }),
  };
}
