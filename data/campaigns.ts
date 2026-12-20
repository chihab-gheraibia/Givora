import "server-only";
import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { campaigns } from "@/db/schema";

/**
 * Data access layer: server-only, typed, minimal rows. Route handlers currently
 * read the illustrative dataset; Work 8 swaps these functions in as the source
 * of truth without changing route signatures.
 */
export async function listActiveCampaigns(limit = 20, offset = 0) {
  return getDb()
    .select({
      id: campaigns.id,
      slug: campaigns.slug,
      title: campaigns.title,
      summary: campaigns.summary,
      country: campaigns.country,
      currency: campaigns.currency,
      goalAmount: campaigns.goalAmount,
      raisedAmount: campaigns.raisedAmount,
      donorCount: campaigns.donorCount,
      verifiedAt: campaigns.verifiedAt,
    })
    .from(campaigns)
    .where(eq(campaigns.status, "active"))
    .orderBy(desc(campaigns.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function findCampaignBySlug(slug: string) {
  const [row] = await getDb()
    .select()
    .from(campaigns)
    .where(eq(campaigns.slug, slug))
    .limit(1);

  return row ?? null;
}

export async function recordDonation(campaignId: string, amount: string) {
  await getDb()
    .update(campaigns)
    .set({
      raisedAmount: sql`${campaigns.raisedAmount} + ${amount}::numeric`,
      donorCount: sql`${campaigns.donorCount} + 1`,
    })
    .where(eq(campaigns.id, campaignId));
}
