import type { Metadata } from "next";
import { DonateFlow } from "@/components/donate-flow";
import { campaignMap } from "@/lib/campaigns";

export const metadata: Metadata = {
  title: "Give now",
  description: "A calm, transparent giving experience. Choose an amount, see the full fee math, and follow your impact.",
};

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{ campaign?: string | string[] }>;
}) {
  const { campaign } = await searchParams;
  const slug = typeof campaign === "string" ? campaign : undefined;
  const selected = slug ? campaignMap[slug] : undefined;

  return <DonateFlow key={slug ?? "none"} campaign={selected} />;
}
