"use client";

import { useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { Bookmark, RotateCcw, Search, SearchX } from "lucide-react";
import type { Campaign } from "@/lib/campaigns";
import {
  filterCampaigns,
  getCategories,
  getCountries,
  sortOptions,
  type SortKey,
} from "@/lib/campaign-filters";
import { CampaignSkeleton } from "./campaign-skeleton";
import { CauseCard } from "./cause-card";

const STORAGE_KEY = "givora-saved-campaigns";
const SAVED_EVENT = "givora-saved-change";
const EMPTY_SAVED: string[] = [];
let savedCache: string[] = EMPTY_SAVED;

function subscribeSaved(callback: () => void) {
  window.addEventListener(SAVED_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(SAVED_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function readSaved(): string[] {
  if (typeof window === "undefined") return EMPTY_SAVED;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const next = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];

    if (next.length !== savedCache.length || next.some((value, index) => value !== savedCache[index])) {
      savedCache = next;
    }
  } catch {
    savedCache = EMPTY_SAVED;
  }

  return savedCache;
}

function getServerSavedSnapshot() {
  return EMPTY_SAVED;
}

function toggleSaved(slug: string) {
  const current = readSaved();
  const next = current.includes(slug)
    ? current.filter((item) => item !== slug)
    : [...current, slug];

  savedCache = next;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be blocked in private browsing; the in-memory list still works.
  }

  window.dispatchEvent(new Event(SAVED_EVENT));
}

export function CampaignDirectory({ campaigns }: { campaigns: Campaign[] }) {
  const [query, setQuery] = useState("");
  const [settledQuery, setSettledQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [country, setCountry] = useState("all");
  const [sort, setSort] = useState<SortKey>("progress-desc");
  const [savedOnly, setSavedOnly] = useState(false);
  const [isPending, startTransition] = useTransition();

  const savedSlugs = useSyncExternalStore(subscribeSaved, readSaved, getServerSavedSnapshot);
  const categories = useMemo(() => getCategories(campaigns), [campaigns]);
  const countries = useMemo(() => getCountries(campaigns), [campaigns]);

  const results = useMemo(
    () => filterCampaigns(campaigns, { query: settledQuery, category, country, sort, savedOnly, savedSlugs }),
    [campaigns, settledQuery, category, country, sort, savedOnly, savedSlugs],
  );

  const hasFilters =
    query !== "" ||
    category !== "all" ||
    country !== "all" ||
    sort !== "progress-desc" ||
    savedOnly;

  function updateQuery(value: string) {
    setQuery(value);
    startTransition(() => setSettledQuery(value));
  }

  function reset() {
    setQuery("");
    setCategory("all");
    setCountry("all");
    setSort("progress-desc");
    setSavedOnly(false);
    startTransition(() => setSettledQuery(""));
  }

  const emptyTitle =
    savedOnly && savedSlugs.length === 0
      ? "Your saved list is empty"
      : "No campaigns match those filters";

  return (
    <section className="container-x pb-24 md:pb-32" aria-labelledby="directory-heading">
      <div className="glass rounded-3xl p-5 md:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Campaign directory</p>
            <h2 id="directory-heading" className="mt-3 text-2xl font-extrabold tracking-tight">
              Find your next good thing
            </h2>
            <p className="mt-2 text-sm text-muted">
              Search, narrow by theme or region, and save causes for later on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={reset}
            disabled={!hasFilters}
            className="btn btn-ghost btn-sm self-start disabled:opacity-40"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset
          </button>
        </div>

        <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="campaign-search" className="mb-2 block text-xs font-extrabold uppercase tracking-[0.12em] text-muted">
              Search
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="campaign-search"
                type="search"
                className="field field-with-icon"
                placeholder="Cause, organisation, country…"
                value={query}
                onChange={(event) => updateQuery(event.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="theme-filter" className="mb-2 block text-xs font-extrabold uppercase tracking-[0.12em] text-muted">
              Theme
            </label>
            <select id="theme-filter" className="field" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="all">All themes</option>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="country-filter" className="mb-2 block text-xs font-extrabold uppercase tracking-[0.12em] text-muted">
              Country
            </label>
            <select id="country-filter" className="field" value={country} onChange={(event) => setCountry(event.target.value)}>
              <option value="all">All countries</option>
              {countries.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="sort-filter" className="mb-2 block text-xs font-extrabold uppercase tracking-[0.12em] text-muted">
              Sort by
            </label>
            <select id="sort-filter" className="field" value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-subtle pt-5">
          <p className="text-sm text-soft" role="status" aria-live="polite">
            Showing <span className="font-extrabold text-mint">{results.length}</span> of {campaigns.length} campaigns
            {savedOnly ? " · saved only" : ""}
          </p>
          <button
            type="button"
            onClick={() => setSavedOnly((value) => !value)}
            aria-pressed={savedOnly}
            className={
              "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-bold transition " +
              (savedOnly
                ? "border-mint bg-mint/10 text-mint"
                : "border-subtle bg-surface text-soft hover:bg-surface-2")
            }
          >
            <Bookmark className={"h-4 w-4 " + (savedOnly ? "fill-current" : "")} aria-hidden="true" />
            Saved
            <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs">{savedSlugs.length}</span>
          </button>
        </div>
      </div>

      <div className="mt-10">
        {isPending ? (
          <>
            <p className="sr-only" role="status">Updating campaigns…</p>
            <CampaignSkeleton count={Math.min(results.length || 3, 6)} />
          </>
        ) : results.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {results.map((cause) => (
              <CauseCard
                key={cause.slug}
                cause={cause}
                saved={savedSlugs.includes(cause.slug)}
                onToggleSave={toggleSaved}
              />
            ))}
          </div>
        ) : (
          <div className="glass rounded-3xl p-10 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-surface-2 text-violet">
              <SearchX className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-6 text-lg font-extrabold">{emptyTitle}</h3>
            <p className="prose-body mx-auto mt-3 max-w-md text-sm">
              {savedOnly && savedSlugs.length === 0
                ? "Use the bookmark button on any cause to keep it here. Your list stays in this browser."
                : "Try a broader search, another theme, or clear the filters to see every verified campaign."}
            </p>
            <button type="button" onClick={reset} className="btn btn-ghost mt-7">
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
