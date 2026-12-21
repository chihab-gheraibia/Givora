import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { applicationStatusSchema, validationDetails } from "@/lib/api/org-validation";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import { VERIFICATION_HELP, VERIFICATION_LABELS } from "@/lib/org-onboarding";
import { findApplication } from "@/lib/server/org-store";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ reference: string }> },
) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "org-status"), limit: 60 });

  if (!limited.allowed) {
    return fail(requestId, "RATE_LIMITED", "Too many status checks", {
      headers: rateLimitHeaders(limited),
    });
  }

  const headers = rateLimitHeaders(limited);
  const { reference } = await context.params;
  const url = new URL(request.url);
  const parsed = applicationStatusSchema.safeParse({
    reference,
    token: url.searchParams.get("token"),
  });

  if (!parsed.success) {
    return fail(requestId, "BAD_REQUEST", "Invalid status request", {
      details: validationDetails(parsed.error),
      headers,
    });
  }

  const application = findApplication(parsed.data.reference, parsed.data.token);

  // Never confirm whether a reference exists to someone without the view token.
  if (!application) {
    return fail(requestId, "NOT_FOUND", "Application not found", { headers });
  }

  return ok(
    {
      reference: application.reference,
      state: application.state,
      label: VERIFICATION_LABELS[application.state],
      help: VERIFICATION_HELP[application.state],
      organisation: application.details.legalName,
      legalRecipientName: application.details.legalRecipientName,
      country: application.details.country,
      purpose: application.details.purpose,
      settlementCurrency: application.details.settlementCurrency,
      documents: application.documents.map((document) => ({
        kind: document.kind,
        name: document.name,
        size: document.size,
        mime: document.mime,
        digest: document.digest,
        uploadedAt: document.uploadedAt,
      })),
      timeline: application.timeline,
      updatedAt: application.updatedAt,
      reviewerConnected: false,
    },
    requestId,
    { headers },
  );
}
