import "server-only";

import { and, asc, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db/client";
import { campaigns } from "@/db/schema";
import type { SortKey } from "@/lib/campaign-filters";

/**
 * Data access layer: server-only, typed, minimal rows. When DATABASE_URL is
 * configured the API routes read from here; otherwise they keep using the
 * illustrative dataset so the product works without secrets.
 */

export type CampaignFilters = {
  q?: string;
  tag?: string;
  country?: string;
  sort?: SortKey;
  limit: number;
  offset: number;
};

function conditions(filters: CampaignFilters) {
  const clauses: SQL[] = [eq(campaigns.status, "active")];

  if (filters.q?.trim()) {
    const needle = `%${filters.q.trim()}%`;
    const search = or(
      ilike(campaigns.title, needle),
      ilike(campaigns.summary, needle),
      ilike(campaigns.purpose, needle),
      ilike(campaigns.legalRecipientName, needle),
      ilike(campaigns.location, needle),
    );
    if (search) clauses.push(search);
  }

  if (filters.tag?.trim()) clauses.push(eq(campaigns.tag, filters.tag.trim()));

  // The DB stores ISO alpha-2; full country names stay valid for the demo dataset.
  if (filters.country && /^[A-Za-z]{2}$/.test(filters.country)) {
    clauses.push(eq(campaigns.country, filters.country.toUpperCase()));
  }

  return clauses;
}

function orderBy(sort: SortKey | undefined) {
  switch (sort) {
    case "days-asc":
      return asc(campaigns.endsAt);
    case "donors-desc":
      return desc(campaigns.donorCount);
    case "verified-desc":
      return desc(campaigns.verifiedAt);
    case "title-asc":
      return asc(campaigns.title);
    case "progress-desc":
    default:
      return desc(sql`${campaigns.raisedAmount} / nullif(${campaigns.goalAmount}, 0)`);
  }
}

export async function listActiveCampaigns(filters: CampaignFilters) {
  return getDb()
    .select({
      id: campaigns.id,
      slug: campaigns.slug,
      title: campaigns.title,
      summary: campaigns.summary,
      tag: campaigns.tag,
      country: campaigns.country,
      location: campaigns.location,
      legalRecipientName: campaigns.legalRecipientName,
      currency: campaigns.currency,
      goalAmount: campaigns.goalAmount,
      raisedAmount: campaigns.raisedAmount,
      donorCount: campaigns.donorCount,
      endsAt: campaigns.endsAt,
      verifiedAt: campaigns.verifiedAt,
    })
    .from(campaigns)
    .where(and(...conditions(filters)))
    .orderBy(orderBy(filters.sort))
    .limit(filters.limit)
    .offset(filters.offset);
}

export async function countActiveCampaigns(filters: CampaignFilters) {
  const [row] = await getDb()
    .select({ count: sql<number>`count(*)::int` })
    .from(campaigns)
    .where(and(...conditions(filters)));

  return row?.count ?? 0;
}

export async function findActiveCampaignBySlug(slug: string) {
  const [row] = await getDb()
    .select()
    .from(campaigns)
    .where(and(eq(campaigns.slug, slug), eq(campaigns.status, "active")))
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
