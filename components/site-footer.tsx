import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const groups = [
  { title: "Platform", links: ["Discover causes", "How it works", "Impact ledger", "Givora for teams"] },
  { title: "Organisations", links: ["Get verified", "Fundraise toolkit", "Pricing", "Success stories"] },
  { title: "Company", links: ["About", "Careers", "Press kit", "Contact"] },
  { title: "Legal", links: ["Privacy", "Terms", "Cookie policy", "Security"] },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 pb-10 pt-20">
      <div className="container-x">
        <div className="grid gap-14 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-mint text-ink">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <path d="M12 21s-7-4.6-9.2-8.5C.9 8.9 3 5.5 6.4 5.5c2 0 3.4 1 4.1 2.2.7-1.2 2.1-2.2 4.1-2.2 3.4 0 5.5 3.4 3.6 7C19 16.4 12 21 12 21Z" />
                </svg>
              </span>
              <span className="text-xl font-extrabold tracking-[-0.05em]">givora<span className="text-mint">.</span></span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-7 text-[#97a3b6]">
              The global giving platform. Built for borderless generosity and radical transparency.
            </p>
            <div className="mt-7 flex max-w-sm items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-2">
              <input className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-[#6f7c91]" placeholder="Your email address" aria-label="Email address" />
              <button className="btn btn-primary btn-sm shrink-0" type="button">Get updates</button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {groups.map((group) => (
              <div key={group.title}>
                <h3 className="mb-4 text-xs font-extrabold uppercase tracking-[0.16em] text-white">{group.title}</h3>
                <ul className="space-y-3">
                  {group.links.map((link) => (
                    <li key={link}><a href="#top" className="footer-link">{link}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/10 pt-7 text-xs text-[#7f8ba0] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Givora. A side project with global ambitions.</p>
          <p className="flex items-center gap-2">
            <span className="live-dot h-2 w-2 rounded-full bg-mint" />
            All systems operational
            <Link href="/donate" className="ml-2 inline-flex items-center gap-1 text-white">Try a gift <ArrowUpRight className="h-3 w-3" /></Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
