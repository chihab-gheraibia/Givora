import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { campaigns } from "@/lib/campaigns";
import { CauseCard } from "./cause-card";

export function CauseGrid({ limit = 3 }: { limit?: number }) {
  const causes = campaigns.slice(0, limit);

  return (
    <section id="discover" className="container-x py-24 md:py-32">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="eyebrow">Live now</p>
          <h2 className="section-title mt-4">Find a cause that <span className="serif-italic gradient-text">feels like yours.</span></h2>
        </div>
        <Link href="/discover" className="btn btn-ghost btn-sm">Browse all causes <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </div>

      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {causes.map((cause) => <CauseCard key={cause.slug} cause={cause} />)}
      </div>

      <p className="mt-8 text-center text-xs text-muted">
        Campaign data is illustrative for Work 3. Verification, payments and real reporting arrive in Works 8–17.
      </p>
    </section>
  );
}
