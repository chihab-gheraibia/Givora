import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { CauseCard, type Cause } from "./cause-card";

const causes: Cause[] = [
  { tag: "Education", title: "A library in every village", org: "OpenEd Collective", location: "Kenya", raised: "$84,250", goal: "$120,000", progress: 70, donors: 1842, days: 12, gradient: "from-violet/70 via-indigo-500/40 to-mint/60", emoji: "📚" },
  { tag: "Water", title: "Clean water, close to home", org: "Waterline", location: "Peru", raised: "$42,900", goal: "$60,000", progress: 72, donors: 968, days: 21, gradient: "from-cyan-500/70 via-blue-500/40 to-mint/50", emoji: "💧" },
  { tag: "Climate", title: "One million urban trees", org: "Terra Commons", location: "Global", raised: "$126,400", goal: "$150,000", progress: 84, donors: 3210, days: 8, gradient: "from-emerald-500/70 via-lime-500/30 to-gold/50", emoji: "🌳" },
];

export function CauseGrid() {
  return (
    <section id="discover" className="container-x py-24 md:py-32">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="eyebrow">Live now</p>
          <h2 className="section-title mt-4">Find a cause that <span className="serif-italic gradient-text">feels like yours.</span></h2>
        </div>
        <Link href="/discover" className="btn btn-ghost btn-sm">Browse all causes <ArrowRight className="h-4 w-4" /></Link>
      </div>

      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {causes.map((cause) => <CauseCard key={cause.title} cause={cause} />)}
      </div>

      <p className="mt-8 text-center text-xs text-[#6f7c91]">
        Illustrative causes for Day 1. Real campaigns, verification and payments arrive in Work 5–17.
      </p>
    </section>
  );
}
