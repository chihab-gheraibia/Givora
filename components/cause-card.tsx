import Link from "next/link";
import { ArrowUpRight, Bookmark, MapPin } from "lucide-react";
import type { Campaign } from "@/lib/campaigns";

type CauseCardProps = {
  cause: Campaign;
  saved?: boolean;
  onToggleSave?: (slug: string) => void;
};

export function CauseCard({ cause, saved = false, onToggleSave }: CauseCardProps) {
  return (
    <article className="glass card-hover group flex flex-col overflow-hidden rounded-3xl">
      <Link href={"/c/" + cause.slug} className={"relative block h-40 overflow-hidden bg-gradient-to-br " + cause.gradient} aria-label={"View campaign: " + cause.title}>
        <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_20%_20%,white_1px,transparent_1px)] [background-size:16px_16px]" />
        <span className="absolute left-4 top-4 rounded-full bg-black/30 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white backdrop-blur">
          {cause.tag}
        </span>
        <span className="absolute bottom-3 right-4 text-6xl drop-shadow-lg transition-transform duration-500 group-hover:scale-110">{cause.emoji}</span>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg font-extrabold leading-snug tracking-tight">
          <Link href={"/c/" + cause.slug} className="hover:text-mint">{cause.title}</Link>
        </h3>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-soft">
          <MapPin className="h-3 w-3" aria-hidden="true" /> {cause.location} · {cause.org}
        </p>

        <div className="mt-6">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-xl font-extrabold">{cause.raised}</span>
            <span className="text-xs text-soft">of {cause.goal}</span>
          </div>
          <div className="progress-track" role="img" aria-label={cause.progress + "% funded"}>
            <div className="progress-fill bg-gradient-to-r from-mint to-violet" style={{ width: cause.progress + "%" }} />
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-muted">
            <span>{cause.progress}% funded</span>
            <span>{cause.days} days left</span>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-2 border-t border-subtle pt-5">
          <span className="text-xs text-soft">{cause.donors.toLocaleString()} donors</span>
          <div className="flex items-center gap-2">
            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(cause.slug)}
                aria-pressed={saved}
                aria-label={saved ? "Remove " + cause.title + " from saved" : "Save " + cause.title + " for later"}
                className={
                  "grid h-11 w-11 place-items-center rounded-full border transition " +
                  (saved
                    ? "border-mint bg-mint/10 text-mint"
                    : "border-subtle bg-surface text-soft hover:bg-surface-2 hover:text-mint")
                }
              >
                <Bookmark className={"h-4 w-4 " + (saved ? "fill-current" : "")} aria-hidden="true" />
              </button>
            )}
            <Link href={"/c/" + cause.slug} className="inline-flex min-h-11 items-center rounded-full border border-subtle px-4 text-xs font-bold hover:bg-surface" aria-label={"View " + cause.title}>
              View
            </Link>
            <Link href={"/donate?campaign=" + cause.slug} className="grid h-11 w-11 place-items-center rounded-full bg-surface-2 transition-colors hover:bg-mint hover:text-mint-ink" aria-label={"Donate to " + cause.title}>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
