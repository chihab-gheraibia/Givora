import { verifyAuthenticationResponse } from "@simplewebauthn/server";
import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import { passkeyLoginVerifySchema } from "@/lib/api/auth-validation";
import { validationDetails } from "@/lib/api/validation";
import { consumeChallenge, getChallenge, getUserByPasskeyId, publicUser, updatePasskeyCounter } from "@/lib/server/auth-store";
import { authMeta, establishSession } from "@/lib/server/auth-session";
import type { AuthenticatorTransport, AuthenticationResponseJSON } from "@simplewebauthn/server";

export const dynamic = "force-dynamic";

function rp() {
  const url = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");
  return { rpID: url.hostname, expectedOrigin: url.origin };
}

export async function POST(request: Request) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "passkey-login-verify"), limit: 20 });
  if (!limited.allowed) return fail(requestId, "RATE_LIMITED", "Too many requests.", { headers: rateLimitHeaders(limited) });

  let raw: unknown;
  try { raw = await request.json(); } catch {
    return fail(requestId, "BAD_REQUEST", "Request body must be valid JSON", { headers: rateLimitHeaders(limited) });
  }
  const parsed = passkeyLoginVerifySchema.safeParse(raw);
  if (!parsed.success) return fail(requestId, "BAD_REQUEST", "Invalid passkey response", { details: validationDetails(parsed.error), headers: rateLimitHeaders(limited) });

  const response = parsed.data.response as Record<string, unknown>;
  let challenge = "";
  try {
    const clientDataJSON = (response.response as { clientDataJSON?: string } | undefined)?.clientDataJSON;
    challenge = JSON.parse(Buffer.from(String(clientDataJSON), "base64url").toString("utf8")).challenge;
  } catch {
    return fail(requestId, "BAD_REQUEST", "Invalid passkey response.", { headers: rateLimitHeaders(limited) });
  }

  const record = getChallenge(challenge);
  if (!record || record.kind !== "login") {
    return fail(requestId, "BAD_REQUEST", "Passkey sign-in expired. Try again.", { headers: rateLimitHeaders(limited) });
  }

  const credentialId = String((response as { id?: unknown }).id ?? "");
  const found = getUserByPasskeyId(credentialId);
  if (!found) {
    return fail(requestId, "UNAUTHORIZED", "This passkey is not registered.", { headers: rateLimitHeaders(limited) });
  }
  // If the challenge was bound to a specific user, enforce it.
  if (record.userId && record.userId !== found.user.id) {
    return fail(requestId, "UNAUTHORIZED", "Passkey does not match this account.", { headers: rateLimitHeaders(limited) });
  }

  const { rpID, expectedOrigin } = rp();
  let verification;
  try {
    verification = await verifyAuthenticationResponse({
      response: response as unknown as AuthenticationResponseJSON,
      expectedChallenge: record.challenge,
      expectedOrigin,
      expectedRPID: rpID,
      credential: {
        id: found.passkey.id,
        publicKey: Buffer.from(found.passkey.publicKey, "base64url"),
        counter: found.passkey.counter,
        transports: found.passkey.transports as AuthenticatorTransport[],
      },
      requireUserVerification: false,
    });
  } catch (e) {
    return fail(requestId, "BAD_REQUEST", "Could not verify that passkey.", { details: { message: e instanceof Error ? e.message : String(e) }, headers: rateLimitHeaders(limited) });
  }

  if (!verification.verified) {
    return fail(requestId, "UNAUTHORIZED", "Passkey verification failed.", { headers: rateLimitHeaders(limited) });
  }

  consumeChallenge(record.challenge);
  updatePasskeyCounter(found.user.id, found.passkey.id, verification.authenticationInfo.newCounter);
  await establishSession({ id: found.user.id, role: found.user.role }, authMeta(request));

  return ok({ user: publicUser(found.user) }, requestId, { headers: rateLimitHeaders(limited) });
}
