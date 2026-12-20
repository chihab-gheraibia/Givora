import { CauseGrid } from "@/components/cause-grid";
import { Hero } from "@/components/hero";
import { ImpactFramework } from "@/components/impact-framework";
import { LogoCloud } from "@/components/logo-cloud";
import { NumbersStrip } from "@/components/numbers-strip";
import { OrganisationCTA } from "@/components/organisation-cta";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TransparencyLedger } from "@/components/transparency-ledger";

export default function HomePage() {
  return (
    <>
      <div className="aurora-bg" />
      <div className="grain" />
      <SiteHeader />
      <main>
        <Hero />
        <LogoCloud />
        <ImpactFramework />
        <CauseGrid />
        <NumbersStrip />
        <TransparencyLedger />
        <OrganisationCTA />
      </main>
      <SiteFooter />
    </>
  );
}
