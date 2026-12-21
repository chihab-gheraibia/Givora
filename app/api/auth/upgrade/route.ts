import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import { upgradeSchema } from "@/lib/api/auth-validation";
import { validationDetails } from "@/lib/api/validation";
import { normalizeEmail } from "@/lib/auth";
import { getAuth } from "@/lib/server/auth-session";

export const dynamic = "force-dynamic";

// Preview guest-to-account upgrade: local gifts live in the browser. The server
// confirms the signed-in email and records an upgrade receipt for this session.
// Durable gift ownership moves to the DB in Work 11/14.
const claims = new Map<string, { userId: string; email: string; giftIds: string[]; claimedAt: string }>();

export async function POST(request: Request) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "auth-upgrade"), limit: 15 });
  if (!limited.allowed) {
    return fail(requestId, "RATE_LIMITED", "Too many requests.", { headers: rateLimitHeaders(limited) });
  }
  const auth = await getAuth();
  if (!auth) return fail(requestId, "UNAUTHORIZED", "Sign in before claiming gifts.", { headers: rateLimitHeaders(limited) });

  let raw: unknown;
  try { raw = await request.json(); } catch {
    return fail(requestId, "BAD_REQUEST", "Request body must be valid JSON", { headers: rateLimitHeaders(limited) });
  }
  const parsed = upgradeSchema.safeParse(raw);
  if (!parsed.success) {
    return fail(requestId, "BAD_REQUEST", "Invalid upgrade request", { details: validationDetails(parsed.error), headers: rateLimitHeaders(limited) });
  }

  const email = normalizeEmail(parsed.data.email);
  if (email !== auth.user.email) {
    return fail(requestId, "FORBIDDEN", "You can only claim gifts made with your signed-in email address.", { headers: rateLimitHeaders(limited) });
  }

  const record = { userId: auth.user.id, email, giftIds: parsed.data.giftIds, claimedAt: new Date().toISOString() };
  const key = `${auth.user.id}:${email}`;
  const prev = claims.get(key);
  claims.set(key, { ...record, giftIds: Array.from(new Set([...(prev?.giftIds ?? []), ...record.giftIds])) });

  return ok({
    claimed: true,
    email,
    giftIds: claims.get(key)!.giftIds,
    claimedAt: record.claimedAt,
  }, requestId, {
    headers: rateLimitHeaders(limited),
    meta: { note: "Guest gifts are stored locally in this preview. Durable account ownership arrives with payments and receipts." },
  });
}
