import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

export type Cause = {
  tag: string;
  title: string;
  org: string;
  location: string;
  raised: string;
  goal: string;
  progress: number;
  donors: number;
  days: number;
  gradient: string;
  emoji: string;
};

export function CauseCard({ cause }: { cause: Cause }) {
  return (
    <article className="glass card-hover group flex flex-col overflow-hidden rounded-3xl">
      <div className={"relative h-40 overflow-hidden bg-gradient-to-br " + cause.gradient}>
        <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_20%_20%,white_1px,transparent_1px)] [background-size:16px_16px]" />
        <span className="absolute left-4 top-4 rounded-full bg-black/30 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider backdrop-blur">
          {cause.tag}
        </span>
        <span className="absolute bottom-3 right-4 text-6xl drop-shadow-lg transition-transform duration-500 group-hover:scale-110">{cause.emoji}</span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg font-extrabold leading-snug tracking-tight">{cause.title}</h3>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-[#8f9cb0]">
          <MapPin className="h-3 w-3" /> {cause.location} · {cause.org}
        </p>

        <div className="mt-6">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-xl font-extrabold">{cause.raised}</span>
            <span className="text-xs text-[#8f9cb0]">of {cause.goal}</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill bg-gradient-to-r from-mint to-violet" style={{ width: cause.progress + "%" }} />
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-[#7f8ba0]">
            <span>{cause.progress}% funded</span>
            <span>{cause.days} days left</span>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-white/8 pt-5">
          <span className="text-xs text-[#95a2b6]">{cause.donors.toLocaleString()} donors</span>
          <Link href="/donate" className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 transition-colors hover:bg-mint hover:text-mint-ink" aria-label={"Donate to " + cause.title}>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
