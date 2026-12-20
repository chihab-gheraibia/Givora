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
