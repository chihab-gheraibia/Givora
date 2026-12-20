import { z } from "zod";
import { sortOptions, type SortKey } from "@/lib/campaign-filters";

const sortValues = sortOptions.map((option) => option.value) as [SortKey, ...SortKey[]];
const slug = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase hyphenated slug");

export const campaignQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  tag: z.string().trim().max(60).optional(),
  // The illustrative dataset uses full country names; ISO codes arrive with Work 8.
  country: z.string().trim().min(2).max(60).optional(),
  sort: z.enum(sortValues).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const campaignSlugSchema = z.object({ slug });

export const donationCreateSchema = z
  .object({
    campaignSlug: slug,
    email: z.email(),
    amount: z.coerce.number().positive().max(100_000),
    currency: z.enum(["USD", "EUR", "GBP", "CAD", "AUD"]),
    monthly: z.boolean().default(false),
    coverFees: z.boolean().default(false),
    anonymous: z.boolean().default(false),
    marketingConsent: z.boolean().default(false),
    displayName: z.string().trim().max(80).optional(),
  })
  .strict();

export const idempotencyKeySchema = z
  .string()
  .min(8, "Idempotency-Key must be at least 8 characters")
  .max(128)
  .regex(/^[A-Za-z0-9._-]+$/, "Idempotency-Key contains unsupported characters");

export type CampaignQuery = z.infer<typeof campaignQuerySchema>;
export type DonationCreateInput = z.infer<typeof donationCreateSchema>;

/** Stable, client-friendly issue list shared by every route handler. */
export function validationDetails(error: z.ZodError) {
  return error.issues.map((issue) => ({
    path: issue.path.join(".") || "request",
    message: issue.message,
    code: issue.code,
  }));
}
