import { generateAuthenticationOptions } from "@simplewebauthn/server";
import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import { validationDetails } from "@/lib/api/validation";
import { makeChallenge, normalizeEmail } from "@/lib/auth";
import { getUserByEmail, saveChallenge } from "@/lib/server/auth-store";
import { z } from "zod";
import type { AuthenticatorTransport } from "@simplewebauthn/server";

export const dynamic = "force-dynamic";

const schema = z.object({
  email: z.string().trim().email().max(200).transform((v) => v.toLowerCase()).optional().or(z.literal("")),
});

function rp() {
  const url = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");
  return { rpID: url.hostname };
}

export async function POST(request: Request) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "passkey-login-options"), limit: 20 });
  if (!limited.allowed) return fail(requestId, "RATE_LIMITED", "Too many requests.", { headers: rateLimitHeaders(limited) });

  let raw: unknown;
  try { raw = await request.json(); } catch { raw = {}; }
  const parsed = schema.safeParse(raw ?? {});
  if (!parsed.success) return fail(requestId, "BAD_REQUEST", "Invalid request", { details: validationDetails(parsed.error), headers: rateLimitHeaders(limited) });

  const email = parsed.data.email ? normalizeEmail(parsed.data.email) : "";
  const user = email ? getUserByEmail(email) : null;
  const { rpID } = rp();

  const options = await generateAuthenticationOptions({
    rpID,
    challenge: makeChallenge(),
    allowCredentials: user?.passkeys.length
      ? user.passkeys.map((p) => ({ id: p.id, transports: p.transports as AuthenticatorTransport[] }))
      : [],
    userVerification: "preferred",
  });

  saveChallenge({
    challenge: options.challenge,
    email: user?.email ?? "",
    userId: user?.id,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
    kind: "login",
  });

  return ok({ options }, requestId, { headers: rateLimitHeaders(limited) });
}
