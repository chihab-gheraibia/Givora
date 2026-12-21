import { campaignMap } from "@/lib/campaigns";
import { campaignDetail, campaignDetailFromRow } from "@/lib/api/dto";
import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import { campaignSlugSchema, validationDetails } from "@/lib/api/validation";
import { hasDatabase } from "@/db/client";
import { findActiveCampaignBySlug } from "@/data/campaigns";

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

  const headers = rateLimitHeaders(limited);
  const { slug } = await context.params;
  const parsed = campaignSlugSchema.safeParse({ slug });

  if (!parsed.success) {
    return fail(requestId, "BAD_REQUEST", "Invalid campaign slug", {
      details: validationDetails(parsed.error),
      headers,
    });
  }

  if (hasDatabase()) {
    try {
      const row = await findActiveCampaignBySlug(parsed.data.slug);

      if (!row) {
        return fail(requestId, "NOT_FOUND", "Campaign not found", { headers });
      }

      return ok(campaignDetailFromRow(row), requestId, {
        meta: { source: "database" },
        headers,
      });
    } catch {
      return fail(requestId, "INTERNAL", "Campaign data is temporarily unavailable", { headers });
    }
  }

  const campaign = campaignMap[parsed.data.slug];

  if (!campaign) {
    return fail(requestId, "NOT_FOUND", "Campaign not found", { headers });
  }

  return ok(campaignDetail(campaign), requestId, {
    meta: { source: "illustrative-dataset" },
    headers,
  });
}
