type CachedResponse = {
  fingerprint: string;
  status: number;
  body: unknown;
  expiresAt: number;
};

const TTL_MS = 24 * 60 * 60 * 1000;
const store = new Map<string, CachedResponse>();

export type IdempotencyHit = {
  status: number;
  body: unknown;
};

/**
 * Process-local replay cache. Work 22 moves this to Postgres/Redis with a
 * unique key constraint so concurrent serverless instances cannot double-charge.
 */
export function readIdempotency(
  key: string,
  fingerprint: string,
): { state: "miss" } | { state: "conflict" } | { state: "hit"; value: IdempotencyHit } {
  const cached = store.get(key);

  if (!cached) return { state: "miss" };
  if (cached.expiresAt <= Date.now()) {
    store.delete(key);
    return { state: "miss" };
  }
  if (cached.fingerprint !== fingerprint) return { state: "conflict" };

  return { state: "hit", value: { status: cached.status, body: cached.body } };
}

export function rememberIdempotency(
  key: string,
  fingerprint: string,
  status: number,
  body: unknown,
) {
  store.set(key, { fingerprint, status, body, expiresAt: Date.now() + TTL_MS });
}

export function fingerprint(input: unknown) {
  return JSON.stringify(input);
}
