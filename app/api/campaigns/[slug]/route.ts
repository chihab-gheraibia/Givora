import { campaignMap } from "@/lib/campaigns";
import { campaignDetail } from "@/lib/api/dto";
import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import { campaignSlugSchema, validationDetails } from "@/lib/api/validation";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "campaign-detail"), limit: 120 });

  if (!limited.allowed) {
    return fail(requestId, "RATE_LIMITED", "Too many requests", {
      headers: rateLimitHeaders(limited),
    });
  }

  const { slug } = await context.params;
  const parsed = campaignSlugSchema.safeParse({ slug });

  if (!parsed.success) {
    return fail(requestId, "BAD_REQUEST", "Invalid campaign slug", {
      details: validationDetails(parsed.error),
      headers: rateLimitHeaders(limited),
    });
  }

  const campaign = campaignMap[parsed.data.slug];

  if (!campaign) {
    return fail(requestId, "NOT_FOUND", "Campaign not found", {
      headers: rateLimitHeaders(limited),
    });
  }

  return ok(campaignDetail(campaign), requestId, { headers: rateLimitHeaders(limited) });
}
