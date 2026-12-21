import { getRequestId, ok } from "@/lib/api/envelope";
import { endSession } from "@/lib/server/auth-session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const requestId = getRequestId(request);
  await endSession();
  return ok({ signedOut: true }, requestId);
}
