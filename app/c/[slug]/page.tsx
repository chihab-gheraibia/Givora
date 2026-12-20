import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  CampaignFacts,
  CampaignHero,
  CampaignStory,
  DonorWall,
  OrganiserUpdates,
  RelatedCauses,
  UseOfFunds,
} from "@/components/campaign-sections";
import { campaignMap, campaigns } from "@/lib/campaigns";

export const dynamicParams = false;

export function generateStaticParams() {
  return campaigns.map((campaign) => ({ slug: campaign.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const campaign = campaignMap[slug];

  if (!campaign) return { title: "Campaign not found" };

  return {
    title: campaign.title,
    description: campaign.summary,
    alternates: { canonical: "/c/" + slug },
    openGraph: {
      title: campaign.title + " · Givora",
      description: campaign.summary,
      url: "/c/" + slug,
      type: "article",
    },
  };
}

export default async function CampaignPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const campaign = campaignMap[slug];

  if (!campaign) notFound();

  return (
    <div className="pb-24 md:pb-32">
      <CampaignHero campaign={campaign} />
      <CampaignFacts campaign={campaign} />
      <CampaignStory campaign={campaign} />
      <UseOfFunds campaign={campaign} />
      <OrganiserUpdates campaign={campaign} />
      <DonorWall campaign={campaign} />
      <RelatedCauses campaign={campaign} />
    </div>
  );
}
