import { generateRegistrationOptions } from "@simplewebauthn/server";
import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import { emailSchema } from "@/lib/api/auth-validation";
import { validationDetails } from "@/lib/api/validation";
import { makeChallenge, normalizeEmail } from "@/lib/auth";
import { getAuth } from "@/lib/server/auth-session";
import { createUser, getUserByEmail, saveChallenge } from "@/lib/server/auth-store";

export const dynamic = "force-dynamic";

function rp() {
  const url = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");
  return { rpID: url.hostname, rpName: "Givora", origin: url.origin };
}

export async function POST(request: Request) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "passkey-reg-options"), limit: 15 });
  if (!limited.allowed) return fail(requestId, "RATE_LIMITED", "Too many requests.", { headers: rateLimitHeaders(limited) });

  let raw: unknown;
  try { raw = await request.json(); } catch {
    return fail(requestId, "BAD_REQUEST", "Request body must be valid JSON", { headers: rateLimitHeaders(limited) });
  }
  const parsed = emailSchema.safeParse(raw);
  if (!parsed.success) return fail(requestId, "BAD_REQUEST", "Enter a valid email address", { details: validationDetails(parsed.error), headers: rateLimitHeaders(limited) });

  const email = normalizeEmail(parsed.data.email);
  const auth = await getAuth();
  // If signed in, only allow registering a passkey for your own email.
  if (auth && auth.user.email !== email) {
    return fail(requestId, "FORBIDDEN", "Signed-in users can only add a passkey to their own account.", { headers: rateLimitHeaders(limited) });
  }

  const user = auth?.user ?? getUserByEmail(email) ?? createUser({ email, role: "donor" });
  const { rpID, rpName } = rp();

  const options = await generateRegistrationOptions({
    rpName,
    rpID,
    userName: user.email,
    userDisplayName: user.displayName || user.email,
    userID: new TextEncoder().encode(user.id),
    challenge: makeChallenge(),
    attestationType: "none",
    excludeCredentials: user.passkeys.map((p) => ({ id: p.id })),
    authenticatorSelection: { residentKey: "preferred", userVerification: "preferred" },
  });

  saveChallenge({ challenge: options.challenge, email: user.email, userId: user.id, expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(), kind: "register" });
  return ok({ options }, requestId, { headers: rateLimitHeaders(limited) });
}
