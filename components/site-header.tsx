"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useSyncExternalStore, useState } from "react";
import { GivoraMark } from "./givora-mark";

const nav = [
  { label: "Discover", href: "/discover" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Transparency", href: "/transparency" },
  { label: "For organisations", href: "/organisations" },
  { label: "About", href: "/about" },
];

const THEME_EVENT = "givora-theme-change";

function subscribeTheme(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback);
  return () => window.removeEventListener(THEME_EVENT, callback);
}

function getThemeSnapshot(): "dark" | "light" {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerThemeSnapshot(): "dark" | "light" {
  return "dark";
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);

  useEffect(() => {
    const saved = window.localStorage.getItem("givora-theme");
    if (saved === "light" || saved === "dark") {
      document.documentElement.dataset.theme = saved;
      window.dispatchEvent(new Event(THEME_EVENT));
    }
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("givora-theme", next);
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  function isActive(href: string) {
    return pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
  }

  return (
    <header className="site-header">
      <div className="container-x flex h-[74px] items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Givora home">
          <GivoraMark />
          <span className="text-xl font-extrabold tracking-[-0.05em]">givora<span className="text-mint">.</span></span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="nav-link" aria-current={isActive(item.href) ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-1 rounded-full border border-subtle px-2 py-1 xl:flex" aria-label="Language selection">
            <span className="lang-pill active">EN</span>
            <span className="lang-pill">FR</span>
            <span className="lang-pill">ES</span>
            <span className="lang-pill">AR</span>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-10 w-10 place-items-center rounded-xl border border-subtle bg-surface"
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            aria-pressed={theme === "light"}
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <Link href="/sign-in" className="nav-link hidden md:inline-flex" aria-current={isActive("/sign-in") || isActive("/account") ? "page" : undefined}>
            Sign in
          </Link>
          <Link href="/donate" className="btn btn-primary btn-sm hidden sm:inline-flex">
            Start giving <ArrowUpRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-subtle bg-surface lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-navigation" className="container-x flex flex-col gap-1 pb-5 lg:hidden" aria-label="Mobile navigation">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="nav-link rounded-xl px-3 py-3 hover:bg-surface"
              aria-current={isActive(item.href) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/sign-in" onClick={() => setOpen(false)} className="nav-link rounded-xl px-3 py-3 hover:bg-surface" aria-current={isActive("/sign-in") || isActive("/account") ? "page" : undefined}>Sign in</Link>
          <Link href="/donate" className="btn btn-primary mt-2" onClick={() => setOpen(false)}>Start giving</Link>
        </nav>
      )}
    </header>
  );
}
