"use client";

import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useState } from "react";

const nav = [
  { label: "Discover", href: "#discover" },
  { label: "How it works", href: "#how" },
  { label: "Transparency", href: "#transparency" },
  { label: "For organisations", href: "#organisations" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container-x flex h-[74px] items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Givora home">
          <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-mint text-ink">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M12 21s-7-4.6-9.2-8.5C.9 8.9 3 5.5 6.4 5.5c2 0 3.4 1 4.1 2.2.7-1.2 2.1-2.2 4.1-2.2 3.4 0 5.5 3.4 3.6 7C19 16.4 12 21 12 21Z" />
            </svg>
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-coral" />
          </span>
          <span className="text-xl font-extrabold tracking-[-0.05em]">givora<span className="text-mint">.</span></span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {nav.map((item) => (
            <a key={item.href} href={item.href} className="nav-link">{item.label}</a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1 rounded-full border border-white/10 px-2 py-1 sm:flex" aria-label="Language selection">
            <span className="lang-pill active">EN</span>
            <span className="lang-pill">FR</span>
            <span className="lang-pill">ES</span>
            <span className="lang-pill">AR</span>
          </div>
          <Link href="/donate" className="btn btn-primary btn-sm hidden sm:inline-flex">
            Start giving <ArrowUpRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 md:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="container-x flex flex-col gap-1 pb-5 md:hidden" aria-label="Mobile navigation">
          {nav.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)} className="nav-link rounded-xl px-3 py-3 hover:bg-white/5">
              {item.label}
            </a>
          ))}
          <Link href="/donate" className="btn btn-primary mt-2">Start giving</Link>
        </nav>
      )}
    </header>
  );
}
