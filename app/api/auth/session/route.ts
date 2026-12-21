import { getRequestId, ok } from "@/lib/api/envelope";
import { getAuth } from "@/lib/server/auth-session";
import { publicUser } from "@/lib/server/auth-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestId = getRequestId(request);
  const auth = await getAuth();
  return ok({ user: auth ? publicUser(auth.user) : null }, requestId);
}
