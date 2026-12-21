import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import { otpVerifySchema } from "@/lib/api/auth-validation";
import { validationDetails } from "@/lib/api/validation";
import { authLimits, hashOtp, normalizeEmail, safeEqual } from "@/lib/auth";
import { bumpOtpAttempt, consumeOtp, getOtp, upsertUserFromOtp, publicUser } from "@/lib/server/auth-store";
import { authMeta, establishSession } from "@/lib/server/auth-session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "auth-otp-verify"), limit: 10 });
  if (!limited.allowed) {
    return fail(requestId, "RATE_LIMITED", "Too many attempts. Wait a minute and try again.", { headers: rateLimitHeaders(limited) });
  }

  let raw: unknown;
  try { raw = await request.json(); } catch {
    return fail(requestId, "BAD_REQUEST", "Request body must be valid JSON", { headers: rateLimitHeaders(limited) });
  }
  const parsed = otpVerifySchema.safeParse(raw);
  if (!parsed.success) {
    return fail(requestId, "BAD_REQUEST", "Check the code and email address", { details: validationDetails(parsed.error), headers: rateLimitHeaders(limited) });
  }

  const email = normalizeEmail(parsed.data.email);
  const record = getOtp(email);
  if (!record) {
    return fail(requestId, "BAD_REQUEST", "That code is missing or expired. Request a new one.", { headers: rateLimitHeaders(limited) });
  }
  if (record.attempts >= authLimits.maxOtpAttempts) {
    consumeOtp(email);
    return fail(requestId, "RATE_LIMITED", "Too many incorrect attempts. Request a new code.", { headers: rateLimitHeaders(limited) });
  }

  const expected = record.codeHash;
  const actual = hashOtp(email, parsed.data.code);
  if (!safeEqual(expected, actual)) {
    bumpOtpAttempt(email);
    return fail(requestId, "UNAUTHORIZED", "That code did not match.", { headers: rateLimitHeaders(limited) });
  }

  consumeOtp(email);
  const user = upsertUserFromOtp(email);
  await establishSession({ id: user.id, role: user.role }, authMeta(request));

  return ok({ user: publicUser(user) }, requestId, { headers: rateLimitHeaders(limited) });
}
