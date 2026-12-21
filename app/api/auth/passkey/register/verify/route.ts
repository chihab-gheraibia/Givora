import { verifyRegistrationResponse } from "@simplewebauthn/server";
import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import { passkeyRegisterVerifySchema } from "@/lib/api/auth-validation";
import { validationDetails } from "@/lib/api/validation";
import { normalizeEmail } from "@/lib/auth";
import { addPasskey, consumeChallenge, getChallenge, getUserByEmail, publicUser } from "@/lib/server/auth-store";
import { authMeta, establishSession, getAuth } from "@/lib/server/auth-session";
import type { RegistrationResponseJSON } from "@simplewebauthn/server";

export const dynamic = "force-dynamic";

function rp() {
  const url = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");
  return { rpID: url.hostname, expectedOrigin: url.origin };
}

export async function POST(request: Request) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "passkey-reg-verify"), limit: 15 });
  if (!limited.allowed) return fail(requestId, "RATE_LIMITED", "Too many requests.", { headers: rateLimitHeaders(limited) });

  let raw: unknown;
  try { raw = await request.json(); } catch {
    return fail(requestId, "BAD_REQUEST", "Request body must be valid JSON", { headers: rateLimitHeaders(limited) });
  }
  const parsed = passkeyRegisterVerifySchema.safeParse(raw);
  if (!parsed.success) return fail(requestId, "BAD_REQUEST", "Invalid passkey response", { details: validationDetails(parsed.error), headers: rateLimitHeaders(limited) });

  const email = normalizeEmail(parsed.data.email);
  const response = parsed.data.response as Record<string, unknown>;
  const clientDataJSON = (response.response as { clientDataJSON?: string } | undefined)?.clientDataJSON;
  const challenge = String(clientDataJSON ? JSON.parse(Buffer.from(clientDataJSON, "base64url").toString("utf8")).challenge : "");
  const record = getChallenge(challenge);
  if (!record || record.kind !== "register" || record.email !== email) {
    return fail(requestId, "BAD_REQUEST", "Passkey registration expired. Try again.", { headers: rateLimitHeaders(limited) });
  }

  const auth = await getAuth();
  if (auth && auth.user.email !== email) {
    return fail(requestId, "FORBIDDEN", "Signed-in users can only add a passkey to their own account.", { headers: rateLimitHeaders(limited) });
  }

  const user = getUserByEmail(email);
  if (!user || (record.userId && record.userId !== user.id)) {
    return fail(requestId, "BAD_REQUEST", "Account not found for this passkey.", { headers: rateLimitHeaders(limited) });
  }

  const { rpID, expectedOrigin } = rp();
  let verification;
  try {
    verification = await verifyRegistrationResponse({
      response: response as unknown as RegistrationResponseJSON,
      expectedChallenge: record.challenge,
      expectedOrigin,
      expectedRPID: rpID,
      requireUserVerification: false,
    });
  } catch (e) {
    return fail(requestId, "BAD_REQUEST", "Could not verify that passkey.", { details: { message: e instanceof Error ? e.message : String(e) }, headers: rateLimitHeaders(limited) });
  }

  if (!verification.verified || !verification.registrationInfo) {
    return fail(requestId, "BAD_REQUEST", "Passkey verification failed.", { headers: rateLimitHeaders(limited) });
  }

  consumeChallenge(record.challenge);
  const info = verification.registrationInfo;
  const cred = info.credential;
  addPasskey(user.id, {
    id: cred.id,
    publicKey: Buffer.from(cred.publicKey).toString("base64url"),
    counter: cred.counter,
    transports: (cred.transports as string[] | undefined) ?? undefined,
    deviceType: info.credentialDeviceType,
    backedUp: info.credentialBackedUp,
    createdAt: new Date().toISOString(),
    label: "Passkey",
  });

  // Registering a passkey also signs in (or refreshes session) for convenience.
  await establishSession({ id: user.id, role: user.role }, authMeta(request));

  return ok({ user: publicUser(user), passkey: { id: cred.id } }, requestId, { headers: rateLimitHeaders(limited) });
}
