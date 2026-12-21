import { NextResponse } from "next/server";
import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { fingerprint, readIdempotency, rememberIdempotency } from "@/lib/api/idempotency";
import {
  organisationApplicationSchema,
  validationDetails,
} from "@/lib/api/org-validation";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import { resolveUploads, saveApplication } from "@/lib/server/org-store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "org-apply"), limit: 10 });

  if (!limited.allowed) {
    return fail(requestId, "RATE_LIMITED", "Too many application attempts", {
      headers: rateLimitHeaders(limited),
    });
  }

  const headers = rateLimitHeaders(limited);
  const keyResult = zIdempotency(request.headers.get("idempotency-key"));

  if (!keyResult.ok) {
    return fail(requestId, "BAD_REQUEST", keyResult.message, { headers });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return fail(requestId, "BAD_REQUEST", "Request body must be valid JSON", { headers });
  }

  const fp = fingerprint(raw);
  const existing = readIdempotency(keyResult.key, fp);

  if (existing.state === "conflict") {
    return fail(requestId, "IDEMPOTENCY_CONFLICT", "That key was used with different application details", {
      headers,
    });
  }

  if (existing.state === "hit") {
    return NextResponse.json(existing.value.body, {
      status: existing.value.status,
      headers: { "Cache-Control": "no-store", "Idempotency-Replayed": "true", ...headers },
    });
  }

  const parsed = organisationApplicationSchema.safeParse(raw);

  if (!parsed.success) {
    return fail(requestId, "BAD_REQUEST", "Check the highlighted application fields", {
      details: validationDetails(parsed.error),
      headers,
    });
  }

  const input = parsed.data;
  const uploads = resolveUploads(
    input.intakeId,
    input.documents.map((document) => document.token),
  );

  if (!uploads.ok) {
    return fail(requestId, "BAD_REQUEST", "A document could not be verified", {
      details: [
        {
          path: "documents",
          message: `Document token ${uploads.token} is invalid, expired or already used.`,
          code: "invalid_upload",
        },
      ],
      headers,
    });
  }

  const reference = `GV-ORG-${new Date().getUTCFullYear()}-${crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`;
  const viewToken = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
  const at = new Date().toISOString();

  saveApplication({
    reference,
    viewToken,
    intakeId: input.intakeId,
    details: {
      legalName: input.legalName,
      tradingName: input.tradingName,
      legalRecipientName: input.legalRecipientName,
      country: input.country,
      registrationNumber: input.registrationNumber,
      website: input.website,
      contactEmail: input.contactEmail,
      purpose: input.purpose,
      settlementCurrency: input.settlementCurrency,
    },
    documents: uploads.documents,
    state: "submitted",
    timeline: [
      {
        state: "submitted",
        at,
        note: "Application received. No reviewer has opened it yet.",
      },
    ],
    createdAt: at,
    updatedAt: at,
  });

  const body = {
    ok: true as const,
    data: {
      reference,
      viewToken,
      state: "submitted",
      statusUrl: `/org/status?reference=${encodeURIComponent(reference)}&token=${encodeURIComponent(viewToken)}`,
      statusApiUrl: `/api/organisation-applications/${encodeURIComponent(reference)}?token=${encodeURIComponent(viewToken)}`,
      documentCount: uploads.documents.length,
    },
    requestId,
  };

  rememberIdempotency(keyResult.key, fp, 201, body);

  return ok(body.data, requestId, {
    status: 201,
    headers: { ...headers, "Idempotency-Key": keyResult.key },
    meta: { persistence: "process-memory", note: "No reviewer is connected until Work 10." },
  });
}

/** Local wrapper keeps the route's validation path explicit. */
function zIdempotency(value: string | null) {
  if (!value || value.length < 8 || value.length > 128 || !/^[A-Za-z0-9._-]+$/.test(value)) {
    return { ok: false as const, message: "A valid Idempotency-Key header is required" };
  }
  return { ok: true as const, key: value };
}
