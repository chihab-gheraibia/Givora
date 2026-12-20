import { campaigns } from "@/lib/campaigns";
import { filterCampaigns } from "@/lib/campaign-filters";
import { campaignSummary } from "@/lib/api/dto";
import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import { campaignQuerySchema, validationDetails } from "@/lib/api/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "campaigns-list"), limit: 120 });

  if (!limited.allowed) {
    return fail(requestId, "RATE_LIMITED", "Too many requests", {
      headers: rateLimitHeaders(limited),
    });
  }

  const url = new URL(request.url);
  const parsed = campaignQuerySchema.safeParse(Object.fromEntries(url.searchParams));

  if (!parsed.success) {
    return fail(requestId, "BAD_REQUEST", "Invalid query parameters", {
      details: validationDetails(parsed.error),
      headers: rateLimitHeaders(limited),
    });
  }

  const { q, tag, country, sort, limit, offset } = parsed.data;
  const results = filterCampaigns(campaigns, {
    query: q ?? "",
    category: tag ?? "all",
    country: country ?? "all",
    sort: sort ?? "progress-desc",
    savedOnly: false,
    savedSlugs: [],
  });

  const page = results.slice(offset, offset + limit);

  return ok(
    page.map(campaignSummary),
    requestId,
    {
      meta: {
        total: results.length,
        limit,
        offset,
        hasMore: offset + page.length < results.length,
        source: "illustrative-dataset",
      },
      headers: rateLimitHeaders(limited),
    },
  );
}
