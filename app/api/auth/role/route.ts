import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import { roleSchema } from "@/lib/api/auth-validation";
import { validationDetails } from "@/lib/api/validation";
import { getAuth } from "@/lib/server/auth-session";
import { publicUser, setUserRole } from "@/lib/server/auth-store";

export const dynamic = "force-dynamic";

const SELF_SERVE = new Set(["donor", "organiser"]);

export async function POST(request: Request) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "auth-role"), limit: 20 });
  if (!limited.allowed) {
    return fail(requestId, "RATE_LIMITED", "Too many requests.", { headers: rateLimitHeaders(limited) });
  }
  const auth = await getAuth();
  if (!auth) return fail(requestId, "UNAUTHORIZED", "Sign in to continue.", { headers: rateLimitHeaders(limited) });

  let raw: unknown;
  try { raw = await request.json(); } catch {
    return fail(requestId, "BAD_REQUEST", "Request body must be valid JSON", { headers: rateLimitHeaders(limited) });
  }
  const parsed = roleSchema.safeParse(raw);
  if (!parsed.success) {
    return fail(requestId, "BAD_REQUEST", "Invalid role", { details: validationDetails(parsed.error), headers: rateLimitHeaders(limited) });
  }

  const requested = parsed.data.role;
  // Donors/organisers can switch between those two self-serve roles.
  // Reviewer/admin are assigned by Givora staff (Work 10 admin console).
  if (!SELF_SERVE.has(requested) && auth.user.role !== "admin") {
    return fail(requestId, "FORBIDDEN", "Reviewer and admin roles are assigned by Givora staff.", { headers: rateLimitHeaders(limited) });
  }
  if (SELF_SERVE.has(requested) && !SELF_SERVE.has(auth.user.role) && auth.user.role !== "admin") {
    return fail(requestId, "FORBIDDEN", "This role is managed by Givora staff.", { headers: rateLimitHeaders(limited) });
  }

  const updated = setUserRole(auth.user.id, requested);
  if (!updated) return fail(requestId, "NOT_FOUND", "Account not found.", { headers: rateLimitHeaders(limited) });
  return ok({ user: publicUser(updated) }, requestId, { headers: rateLimitHeaders(limited) });
}
