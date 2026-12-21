import type { Campaign } from "@/lib/campaigns";

/** Minimal public shapes: never leak whole internal records to API clients. */
export function campaignSummary(campaign: Campaign) {
  return {
    slug: campaign.slug,
    title: campaign.title,
    organisation: campaign.org,
    theme: campaign.tag,
    country: campaign.country,
    location: campaign.location,
    summary: campaign.summary,
    raised: campaign.raised,
    goal: campaign.goal,
    progress: campaign.progress,
    donors: campaign.donors,
    daysLeft: campaign.days,
    verified: campaign.verified,
    href: `/c/${campaign.slug}`,
  };
}

export function campaignDetail(campaign: Campaign) {
  return {
    ...campaignSummary(campaign),
    purpose: campaign.purpose,
    story: campaign.story,
    useOfFunds: campaign.useOfFunds,
    facts: campaign.facts,
    impactPresets: campaign.impactPresets,
    updates: campaign.updates,
    donorWall: campaign.donorWall,
    related: campaign.related,
    donateHref: `/donate?campaign=${campaign.slug}`,
  };
}

/** Structural row type shared by the list and detail DAL queries. */
export type DbCampaignRow = {
  slug: string;
  title: string;
  tag: string;
  country: string;
  location: string;
  legalRecipientName: string;
  summary: string;
  currency: string;
  goalAmount: string;
  raisedAmount: string;
  donorCount: number;
  endsAt: Date | null;
  verifiedAt: Date | null;
};

function money(value: string, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(Number(value));
  } catch {
    return `${currency} ${value}`;
  }
}

function daysLeft(endsAt: Date | null) {
  if (!endsAt) return 0;
  return Math.max(0, Math.ceil((endsAt.getTime() - Date.now()) / 86_400_000));
}

/** Same public shape as campaignSummary, built from a persisted Drizzle row. */
export function campaignSummaryFromRow(row: DbCampaignRow) {
  const goal = Number(row.goalAmount);
  const raised = Number(row.raisedAmount);

  return {
    slug: row.slug,
    title: row.title,
    organisation: row.legalRecipientName,
    theme: row.tag,
    country: row.country,
    location: row.location,
    summary: row.summary,
    raised: money(row.raisedAmount, row.currency),
    goal: money(row.goalAmount, row.currency),
    progress: goal > 0 ? Math.round((raised / goal) * 100) : 0,
    donors: row.donorCount,
    daysLeft: daysLeft(row.endsAt),
    verified: row.verifiedAt ? row.verifiedAt.toISOString().slice(0, 10) : "Pending review",
    href: `/c/${row.slug}`,
  };
}

/** Editorial extras live in the demo dataset; DB rows get an honest minimal detail. */
export function campaignDetailFromRow(row: DbCampaignRow & { purpose: string }) {
  return {
    ...campaignSummaryFromRow(row),
    purpose: row.purpose,
    story: [],
    useOfFunds: [],
    facts: [{ label: "Legal recipient", value: row.legalRecipientName }],
    impactPresets: [],
    updates: [],
    donorWall: [],
    related: [],
    donateHref: `/donate?campaign=${row.slug}`,
  };
}
