import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { CampaignDirectory } from "@/components/campaign-directory";
import { ContactForm } from "@/components/contact-form";
import { InfoPage } from "@/components/info-page";
import { OrganisationCTA } from "@/components/organisation-cta";
import { TransparencyLedger } from "@/components/transparency-ledger";
import { campaigns } from "@/lib/campaigns";
import { sitePageMap, sitePages } from "@/lib/site-pages";

export const dynamicParams = false;

export function generateStaticParams() {
  return sitePages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = sitePageMap[slug];

  if (!page) return { title: "Page not found" };

  return {
    title: page.title + (page.accent ? " " + page.accent : ""),
    description: page.lead,
    alternates: { canonical: "/" + slug },
  };
}

function PageExtra({ slug }: { slug: string }): ReactNode {
  switch (slug) {
    case "discover":
      return <CampaignDirectory campaigns={campaigns} />;
    case "how-it-works":
    case "transparency":
      return <TransparencyLedger />;
    case "organisations":
      return <OrganisationCTA />;
    case "contact":
      return <ContactForm />;
    default:
      return null;
  }
}

export default async function InfoRoutePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = sitePageMap[slug];

  if (!page) notFound();

  return <InfoPage page={page}><PageExtra slug={slug} /></InfoPage>;
}
