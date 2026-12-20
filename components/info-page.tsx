import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { SitePage } from "@/lib/site-pages";

export function InfoPage({ page, children }: { page: SitePage; children?: ReactNode }) {
  return (
    <div className="container-x pb-24 pt-16 md:pb-32 md:pt-24">
      <header className="max-w-4xl">
        <div className="flex flex-wrap items-center gap-3">
          <p className="eyebrow">{page.eyebrow}</p>
          {page.updated && (
            <span className="rounded-full border border-subtle bg-surface px-3 py-1 text-[11px] font-bold text-muted">
              {page.updated}
            </span>
          )}
        </div>
        <h1 className="hero-title mt-6 text-[clamp(2.8rem,7vw,5.2rem)]">
          {page.title} {page.accent && <span className="accent">{page.accent}</span>}
        </h1>
        <p className="prose-lead mt-8 max-w-2xl">{page.lead}</p>
      </header>

      <div className="mt-16 space-y-6">
        {page.sections.map((section, i) => (
          <section key={section.heading} className="glass card-hover rounded-3xl p-7 md:p-9">
            <div className="grid gap-6 md:grid-cols-[minmax(0,220px)_1fr] md:gap-12">
              <div>
                <span className="text-xs font-extrabold tracking-[0.16em] text-mint">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="mt-2 text-xl font-extrabold tracking-tight">{section.heading}</h2>
              </div>
              <div>
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="prose-body mb-4 last:mb-0">{paragraph}</p>
                ))}
                {section.bullets && (
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-3 text-sm text-soft">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-mint" aria-hidden="true" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {section.note && (
                  <p className="mt-5 rounded-2xl border border-subtle bg-surface p-4 text-xs text-muted">
                    {section.note}
                  </p>
                )}
              </div>
            </div>
          </section>
        ))}
      </div>

      {page.faqs && (
        <section className="mt-16" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="section-title">Frequently asked</h2>
          <div className="mt-8 grid gap-4">
            {page.faqs.map((faq) => (
              <details key={faq.q} className="glass group rounded-2xl p-5 md:p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
                  {faq.q}
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-2 text-mint transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="prose-body mt-4 max-w-3xl text-sm">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {children && <div className="mt-16">{children}</div>}

      {page.cta && (
        <div className="glass mt-16 flex flex-col gap-5 rounded-3xl p-7 md:flex-row md:items-center md:justify-between md:p-9">
          <div>
            <p className="text-lg font-extrabold">{page.cta.label}</p>
            {page.cta.note && <p className="mt-1 text-sm text-muted">{page.cta.note}</p>}
          </div>
          <Link
            href={page.cta.href}
            className="btn btn-primary"
          >
            {page.cta.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
