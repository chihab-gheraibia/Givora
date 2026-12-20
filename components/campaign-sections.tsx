import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Check,
  EyeOff,
  FileCheck2,
  Globe2,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { campaignMap, type Campaign } from "@/lib/campaigns";
import { CauseCard } from "./cause-card";

export function CampaignHero({ campaign }: { campaign: Campaign }) {
  return (
    <section className="container-x pt-12 md:pt-16">
      <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 text-xs text-muted">
        <Link href="/" className="hover:text-mint">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/discover" className="hover:text-mint">Discover</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-soft">{campaign.title}</span>
      </nav>

      <div className="glass relative overflow-hidden rounded-[36px]">
        <div className="grid gap-10 p-7 md:p-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-subtle bg-surface px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-mint">
                {campaign.tag}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/25 bg-mint/10 px-3 py-1 text-[11px] font-bold text-mint">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Verified organisation
              </span>
            </div>

            <h1 className="hero-title mt-7 text-[clamp(2.6rem,6vw,4.8rem)]">{campaign.title}</h1>
            <p className="prose-lead mt-6 max-w-2xl">{campaign.summary}</p>

            <p className="mt-5 flex items-center gap-2 text-sm text-soft">
              <MapPin className="h-4 w-4 text-coral" aria-hidden="true" />
              {campaign.org} · {campaign.location}
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link href={"/donate?campaign=" + campaign.slug} className="btn btn-primary">
                Give to this campaign <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/transparency" className="btn btn-ghost">See how giving works</Link>
            </div>
          </div>

          <div className={"relative overflow-hidden rounded-[28px] bg-gradient-to-br " + campaign.gradient + " p-8"}>
            <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_25%_25%,white_1px,transparent_1px)] [background-size:18px_18px]" />
            <div className="relative flex h-full min-h-[300px] flex-col justify-between text-white">
              <div className="flex items-start justify-between">
                <span className="text-7xl drop-shadow-xl">{campaign.emoji}</span>
                <span className="rounded-full bg-black/25 px-3 py-1 text-xs font-bold backdrop-blur">{campaign.days} days left</span>
              </div>
              <div>
                <p className="text-sm text-white/80">Raised so far</p>
                <p className="mt-1 text-4xl font-extrabold tracking-tight">{campaign.raised}</p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-black/25">
                  <div className="h-full rounded-full bg-white" style={{ width: campaign.progress + "%" }} />
                </div>
                <div className="mt-3 flex justify-between text-xs text-white/80">
                  <span>{campaign.progress}% of {campaign.goal}</span>
                  <span>{campaign.donors.toLocaleString()} donors</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CampaignFacts({ campaign }: { campaign: Campaign }) {
  return (
    <section className="container-x mt-6" aria-labelledby="facts-heading">
      <div className="glass rounded-3xl p-7 md:p-9">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mint/10 text-mint">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="facts-heading" className="text-lg font-extrabold">The details that matter</h2>
            <p className="text-sm text-muted">Everything a careful donor should know before giving.</p>
          </div>
        </div>

        <dl className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {campaign.facts.map((fact) => (
            <div key={fact.label} className="border-t border-subtle pt-4">
              <dt className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted">{fact.label}</dt>
              <dd className="mt-2 text-sm font-semibold text-soft">{fact.value}</dd>
            </div>
          ))}
          <div className="border-t border-subtle pt-4">
            <dt className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted">Purpose of funds</dt>
            <dd className="mt-2 text-sm font-semibold text-soft">{campaign.purpose}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

export function CampaignStory({ campaign }: { campaign: Campaign }) {
  return (
    <section className="container-x mt-16 grid gap-10 md:grid-cols-[0.8fr_1.2fr]" aria-labelledby="story-heading">
      <div>
        <p className="eyebrow">The work</p>
        <h2 id="story-heading" className="section-title mt-4">What this gift <span className="serif-italic gradient-text">actually does.</span></h2>
      </div>
      <div>
        {campaign.story.map((paragraph) => (
          <p key={paragraph} className="prose-body mb-5 last:mb-0">{paragraph}</p>
        ))}
        <div className="mt-7 flex flex-wrap gap-3 text-xs">
          <span className="inline-flex items-center gap-2 rounded-full border border-subtle bg-surface px-4 py-2 font-bold"><Globe2 className="h-3.5 w-3.5 text-mint" aria-hidden="true" /> {campaign.country}</span>
          <span className="inline-flex items-center gap-2 rounded-full border border-subtle bg-surface px-4 py-2 font-bold"><FileCheck2 className="h-3.5 w-3.5 text-violet" aria-hidden="true" /> Signed delivery proof</span>
        </div>
      </div>
    </section>
  );
}

export function UseOfFunds({ campaign }: { campaign: Campaign }) {
  return (
    <section className="container-x mt-20" aria-labelledby="funds-heading">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Allocation</p>
          <h2 id="funds-heading" className="section-title mt-4">Where the money goes</h2>
        </div>
        <p className="max-w-sm text-sm text-muted">Percentages are set by the organisation and published before the campaign opens.</p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {campaign.useOfFunds.map((item, i) => (
          <article key={item.label} className="glass rounded-3xl p-6">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="font-extrabold">{item.label}</h3>
              <span className="text-xl font-extrabold text-mint">{item.percent}%</span>
            </div>
            <div className="progress-track mt-4" role="img" aria-label={item.percent + "% of funds"}>
              <div className="progress-fill bg-gradient-to-r from-mint to-violet" style={{ width: item.percent + "%" }} />
            </div>
            <p className="mt-4 text-sm text-soft">{item.detail}</p>
            <p className="mt-4 text-[11px] font-bold text-muted">ALLOCATION-0{i + 1}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function OrganiserUpdates({ campaign }: { campaign: Campaign }) {
  return (
    <section className="paper mt-20 py-20 md:py-24" aria-labelledby="updates-heading">
      <div className="container-x">
        <div className="max-w-2xl">
          <p className="eyebrow">From the organiser</p>
          <h2 id="updates-heading" className="section-title mt-4">Field notes, appended not edited.</h2>
          <p className="paper-body mt-5">Updates are added to the ledger with a date and proof reference. Corrections never erase the original entry.</p>
        </div>

        <ol className="mt-10 space-y-4">
          {campaign.updates.map((update, i) => (
            <li key={update.title} className="glass rounded-3xl p-6 md:p-8">
              <div className="grid gap-4 md:grid-cols-[140px_1fr] md:gap-10">
                <div className="flex items-center gap-3 md:block">
                  <time dateTime={update.date} className="text-sm font-extrabold text-[#101828]">
                    {new Date(update.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </time>
                  <span className="rounded-full bg-[#e6f4ef] px-2 py-1 text-[11px] font-bold text-[#0a7d5e] md:mt-3 md:inline-block">NOTE-0{i + 1}</span>
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-ink">{update.title}</h3>
                  <p className="paper-body mt-2 text-sm">{update.body}</p>
                  {update.proof && (
                    <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-bold text-[#344054]">
                      <Check className="h-3.5 w-3.5 text-[#0a7d5e]" aria-hidden="true" /> {update.proof}
                    </p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function DonorWall({ campaign }: { campaign: Campaign }) {
  return (
    <section className="container-x mt-20" aria-labelledby="donors-heading">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Donor wall</p>
          <h2 id="donors-heading" className="section-title mt-4">People who showed up</h2>
        </div>
        <p className="inline-flex items-center gap-2 text-sm text-muted">
          <EyeOff className="h-4 w-4 text-violet" aria-hidden="true" />
          Anonymous giving is opt-in and always respected.
        </p>
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {campaign.donorWall.map((donor, i) => (
          <li key={i} className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-surface-2 text-mint">
                  {donor.anonymous ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Users className="h-4 w-4" aria-hidden="true" />}
                </span>
                <div>
                  <p className="text-sm font-extrabold">{donor.name}</p>
                  <p className="text-xs text-muted">{donor.country}</p>
                </div>
              </div>
              <span className="font-extrabold text-mint">{donor.amount}</span>
            </div>
            {donor.message && <p className="mt-4 border-t border-subtle pt-4 text-sm text-soft">“{donor.message}”</p>}
            <p className="mt-4 flex items-center gap-1.5 text-[11px] text-muted">
              <CalendarDays className="h-3 w-3" aria-hidden="true" />
              {new Date(donor.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
            </p>
          </li>
        ))}
      </ul>

      <p className="mt-5 flex items-center gap-2 text-xs text-muted">
        <HeartHandshake className="h-4 w-4 text-coral" aria-hidden="true" />
        Display names appear only when a donor opts in. The receipt still reaches their email.
      </p>
    </section>
  );
}

export function RelatedCauses({ campaign }: { campaign: Campaign }) {
  const related = campaign.related.map((slug) => campaignMap[slug]).filter(Boolean);

  return (
    <section className="container-x mt-20" aria-labelledby="related-heading">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Keep going</p>
          <h2 id="related-heading" className="section-title mt-4">Related causes</h2>
        </div>
        <Link href="/discover" className="inline-flex items-center gap-2 text-sm font-bold text-mint hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to all causes
        </Link>
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {related.map((item) => <CauseCard key={item.slug} cause={item} />)}
      </div>
    </section>
  );
}
