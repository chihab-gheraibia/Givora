import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "health"), limit: 60 });

  if (!limited.allowed) {
    return fail(requestId, "RATE_LIMITED", "Too many health checks", {
      headers: rateLimitHeaders(limited),
    });
  }

  return ok(
    {
      status: "ok",
      version: "work-9",
      time: new Date().toISOString(),
      checks: { database: "not-connected", payments: "not-connected", auth: "preview-session-store" },
    },
    requestId,
    { headers: rateLimitHeaders(limited) },
  );
}
