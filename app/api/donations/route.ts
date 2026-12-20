import { NextResponse } from "next/server";
import { campaignMap } from "@/lib/campaigns";
import { fingerprint, readIdempotency, rememberIdempotency } from "@/lib/api/idempotency";
import { fail, getRequestId, ok } from "@/lib/api/envelope";
import { clientKey, rateLimit, rateLimitHeaders } from "@/lib/api/rate-limit";
import {
  donationCreateSchema,
  idempotencyKeySchema,
  validationDetails,
  type DonationCreateInput,
} from "@/lib/api/validation";
import { processingFee } from "@/lib/gift-storage";

export const dynamic = "force-dynamic";

function stableInput(input: DonationCreateInput) {
  const amount = Math.round(input.amount * 100) / 100;
  return {
    campaignSlug: input.campaignSlug,
    email: input.email.trim().toLowerCase(),
    amount,
    currency: input.currency,
    monthly: input.monthly,
    coverFees: input.coverFees,
    anonymous: input.anonymous,
    marketingConsent: input.marketingConsent,
    displayName: input.displayName ?? null,
  };
}

export async function POST(request: Request) {
  const requestId = getRequestId(request);
  const limited = rateLimit({ key: clientKey(request, "donations-create"), limit: 10 });

  if (!limited.allowed) {
    return fail(requestId, "RATE_LIMITED", "Too many donation attempts", {
      headers: rateLimitHeaders(limited),
    });
  }

  const keyResult = idempotencyKeySchema.safeParse(request.headers.get("idempotency-key"));

  if (!keyResult.success) {
    return fail(requestId, "BAD_REQUEST", "A valid Idempotency-Key header is required", {
      details: validationDetails(keyResult.error),
      headers: rateLimitHeaders(limited),
    });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return fail(requestId, "BAD_REQUEST", "Request body must be valid JSON", {
      headers: rateLimitHeaders(limited),
    });
  }

  const parsed = donationCreateSchema.safeParse(raw);

  if (!parsed.success) {
    return fail(requestId, "BAD_REQUEST", "Invalid donation details", {
      details: validationDetails(parsed.error),
      headers: rateLimitHeaders(limited),
    });
  }

  const input = stableInput(parsed.data);

  if (!campaignMap[input.campaignSlug]) {
    return fail(requestId, "NOT_FOUND", "Campaign not found", {
      headers: rateLimitHeaders(limited),
    });
  }

  const fp = fingerprint(input);
  const existing = readIdempotency(keyResult.data, fp);

  if (existing.state === "conflict") {
    return fail(requestId, "IDEMPOTENCY_CONFLICT", "That key was used with different donation details", {
      headers: rateLimitHeaders(limited),
    });
  }

  if (existing.state === "hit") {
    return NextResponse.json(existing.value.body, {
      status: existing.value.status,
      headers: {
        "Cache-Control": "no-store",
        "Idempotency-Replayed": "true",
        ...rateLimitHeaders(limited),
      },
    });
  }

  const processing = processingFee(input.amount);
  const feeCover = input.coverFees ? processing : 0;
  const donation = {
    id: "GV-API-" + crypto.randomUUID(),
    campaignSlug: input.campaignSlug,
    status: "pending",
    amount: input.amount,
    currency: input.currency,
    processingFee: processing,
    feeCover,
    platformFee: 0,
    charged: Math.round((input.amount + feeCover) * 100) / 100,
    monthly: input.monthly,
    anonymous: input.anonymous,
    marketingConsent: input.marketingConsent,
    createdAt: new Date().toISOString(),
    note: "Validated simulation. No payment was taken; Stripe connects in Work 17.",
  };

  rememberIdempotency(keyResult.data, fp, 201, {
    ok: true as const,
    data: donation,
    requestId,
  });

  return ok(donation, requestId, {
    status: 201,
    headers: { ...rateLimitHeaders(limited), "Idempotency-Key": keyResult.data },
  });
}
