import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GivoraMark } from "./givora-mark";

const groups = [
  { title: "Platform", links: [
    { label: "Discover causes", href: "/discover" },
    { label: "How it works", href: "/how-it-works" },
    { label: "Impact ledger", href: "/transparency" },
    { label: "Fees & how it works", href: "/fees" },
  ] },
  { title: "Organisations", links: [
    { label: "Get verified", href: "/verify" },
    { label: "Apply as an organisation", href: "/org/apply" },
    { label: "Verification status", href: "/org/status" },
    { label: "Fundraise toolkit", href: "/toolkit" },
    { label: "Pricing", href: "/pricing" },
    { label: "Success stories", href: "/stories" },
  ] },
  { title: "Company", links: [
    { label: "About", href: "/about" },
    { label: "Careers", href: "/careers" },
    { label: "Press kit", href: "/press" },
    { label: "Contact", href: "/contact" },
  ] },
  { title: "Trust", links: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
    { label: "Cookies", href: "/cookies" },
    { label: "Security", href: "/security" },
  ] },
];

const secondary = [
  { label: "Help centre", href: "/help" },
  { label: "Sign in", href: "/sign-in" },
  { label: "Account", href: "/account" },
  { label: "Manage monthly gifts", href: "/gifts" },
  { label: "Refunds", href: "/refunds" },
  { label: "Status", href: "/status" },
  { label: "Repository", href: "https://github.com/chihab-gheraibia/Givora" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-subtle pb-10 pt-20">
      <div className="container-x">
        <div className="grid gap-14 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5" aria-label="Givora home">
              <GivoraMark />
              <span className="text-xl font-extrabold tracking-[-0.05em]">givora<span className="text-mint">.</span></span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-soft">
              The global giving platform. Built for borderless generosity and radical transparency.
            </p>
            <div className="mt-7 flex max-w-sm items-center gap-2 rounded-2xl border border-subtle bg-surface p-2">
              <label htmlFor="footer-email" className="sr-only">Email address for product updates</label>
              <input id="footer-email" className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted" placeholder="Your email address" />
              <Link className="btn btn-primary btn-sm shrink-0" href="/contact">Get updates</Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {groups.map((group) => (
              <div key={group.title}>
                <h2 className="mb-4 text-xs font-extrabold uppercase tracking-[0.16em] text-white">
                  {group.title}
                </h2>
                <ul className="space-y-3">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="footer-link">{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap gap-x-6 gap-y-3 border-t border-subtle pt-6 text-xs">
          {secondary.map((link) => (
            <Link key={link.href} href={link.href} className="footer-link">{link.label}</Link>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-subtle pt-7 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 Givora. A side project with global ambitions.</p>
          <p className="flex items-center gap-2">
            <span className="live-dot h-2 w-2 rounded-full bg-mint" />
            All systems operational
            <Link href="/donate" className="ml-2 inline-flex items-center gap-1 text-white hover:text-mint">Try a gift <ArrowUpRight className="h-3 w-3" /></Link>
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs">
          <a href="https://github.com/chihab-gheraibia/Givora" className="footer-link inline-flex items-center gap-1">GitHub <ArrowUpRight className="h-3 w-3" /></a>
          <a href="https://www.linkedin.com/" className="footer-link inline-flex items-center gap-1">LinkedIn <ArrowUpRight className="h-3 w-3" /></a>
        </div>
      </div>
    </footer>
  );
}
