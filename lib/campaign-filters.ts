import type { Campaign } from "./campaigns";

export type SortKey = "progress-desc" | "days-asc" | "donors-desc" | "verified-desc" | "title-asc";

export const sortOptions: { value: SortKey; label: string }[] = [
  { value: "progress-desc", label: "Most funded" },
  { value: "days-asc", label: "Closing soon" },
  { value: "donors-desc", label: "Most donors" },
  { value: "verified-desc", label: "Recently verified" },
  { value: "title-asc", label: "A–Z" },
];

export function getCategories(campaigns: Campaign[]) {
  return Array.from(new Set(campaigns.map((campaign) => campaign.tag))).sort((a, b) => a.localeCompare(b));
}

export function getCountries(campaigns: Campaign[]) {
  return Array.from(new Set(campaigns.map((campaign) => campaign.country))).sort((a, b) => a.localeCompare(b));
}

type FilterInput = {
  query: string;
  category: string;
  country: string;
  sort: SortKey;
  savedOnly: boolean;
  savedSlugs: string[];
};

export function filterCampaigns(campaigns: Campaign[], input: FilterInput) {
  const needle = input.query.trim().toLowerCase();

  const results = campaigns.filter((campaign) => {
    if (input.category !== "all" && campaign.tag !== input.category) return false;
    if (input.country !== "all" && campaign.country !== input.country) return false;
    if (input.savedOnly && !input.savedSlugs.includes(campaign.slug)) return false;
    if (!needle) return true;

    const haystack = [
      campaign.title,
      campaign.org,
      campaign.tag,
      campaign.country,
      campaign.location,
      campaign.summary,
      campaign.purpose,
      ...campaign.facts.map((fact) => fact.value),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(needle);
  });

  return results.sort((a, b) => {
    switch (input.sort) {
      case "days-asc":
        return a.days - b.days;
      case "donors-desc":
        return b.donors - a.donors;
      case "verified-desc":
        return b.verified.localeCompare(a.verified);
      case "title-asc":
        return a.title.localeCompare(b.title);
      case "progress-desc":
      default:
        return b.progress - a.progress;
    }
  });
}
