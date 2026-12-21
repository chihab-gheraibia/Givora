import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import { emailSchema } from "@/lib/api/auth-validation";
import { validationDetails } from "@/lib/api/validation";
import { hashOtp, makeOtpCode, normalizeEmail } from "@/lib/auth";
import { getOtp, saveOtp } from "@/lib/server/auth-store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "auth-otp-request"), limit: 8 });
  if (!limited.allowed) {
    return fail(requestId, "RATE_LIMITED", "Too many code requests. Wait a minute and try again.", { headers: rateLimitHeaders(limited) });
  }

  let raw: unknown;
  try { raw = await request.json(); } catch {
    return fail(requestId, "BAD_REQUEST", "Request body must be valid JSON", { headers: rateLimitHeaders(limited) });
  }
  const parsed = emailSchema.safeParse(raw);
  if (!parsed.success) {
    return fail(requestId, "BAD_REQUEST", "Enter a valid email address", { details: validationDetails(parsed.error), headers: rateLimitHeaders(limited) });
  }

  const email = normalizeEmail(parsed.data.email);
  const existing = getOtp(email);
  // Avoid spamming: if a fresh code exists, do not replace it too quickly.
  if (existing && Date.now() - Date.parse(existing.createdAt) < 45_000) {
    return ok({ sent: true, email }, requestId, {
      headers: rateLimitHeaders(limited),
      meta: { delivery: "preview", note: "A code was already issued recently. Use the latest code shown in this preview." },
    });
  }

  const code = makeOtpCode();
  saveOtp(email, hashOtp(email, code));

  // Preview delivery: no email provider is configured in Work 9.
  console.info(`[givora][auth] OTP for ${email}: ${code}`);

  const exposePreview = process.env.NODE_ENV !== "production" || process.env.AUTH_EXPOSE_OTP_PREVIEW === "true";
  return ok({ sent: true, email }, requestId, {
    headers: rateLimitHeaders(limited),
    meta: {
      delivery: "preview",
      previewCode: exposePreview ? code : undefined,
      note: "No email provider is connected. In development/preview the code is returned for testing; configure an email provider before production use.",
    },
  });
}
