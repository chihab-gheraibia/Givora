"use client";

import Link from "next/link";
import { CheckCircle2, Clock3, FileText, Loader2, Search, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  VERIFICATION_HELP,
  VERIFICATION_LABELS,
  VERIFICATION_STATES,
  VERIFICATION_TRANSITIONS,
  formatBytes,
  type DocumentKind,
  type TimelineEntry,
  type VerificationState,
} from "@/lib/org-onboarding";

type StatusDocument = {
  kind: DocumentKind;
  name: string;
  size: number;
  mime: string;
  digest: string;
  uploadedAt: string;
};

type StatusData = {
  reference: string;
  state: VerificationState;
  label: string;
  help: string;
  organisation: string;
  legalRecipientName: string;
  country: string;
  purpose: string;
  settlementCurrency: string;
  documents: StatusDocument[];
  timeline: TimelineEntry[];
  updatedAt: string;
  reviewerConnected: boolean;
};

const MAIN_STATES: VerificationState[] = ["submitted", "documents_check", "in_review", "approved"];

function stateIndex(state: VerificationState) {
  return VERIFICATION_STATES.indexOf(state);
}

export function VerificationStatus() {
  const [reference, setReference] = useState("");
  const [token, setToken] = useState("");
  const [data, setData] = useState<StatusData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<VerificationState | null>(null);

  const lookup = useCallback(async (ref: string, viewToken: string) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/organisation-applications/${encodeURIComponent(ref)}?token=${encodeURIComponent(viewToken)}`,
      );
      const json = (await response.json()) as { ok: boolean; data?: StatusData; error?: { message: string } };

      if (!response.ok || !json.ok || !json.data) {
        throw new Error(json.error?.message ?? "Status lookup failed");
      }

      setData(json.data);
      try {
        window.sessionStorage.setItem(
          "givora-org-status",
          JSON.stringify({ reference: ref, viewToken }),
        );
      } catch {
        // Non-fatal: the fields on screen still hold the values.
      }
    } catch (cause) {
      setData(null);
      setError(cause instanceof Error ? cause.message : "Status lookup failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // URL and sessionStorage are client-only. Defer the update to a macrotask
    // so the server-rendered markup and the first client render stay identical.
    const timer = window.setTimeout(() => {
      // Prefer the fragment so the private token is never sent to the server
      // in a page request, Referer header or access log. Query strings from
      // earlier previews are still accepted.
      const params = new URLSearchParams(
        window.location.hash.slice(1) || window.location.search.slice(1),
      );
      let ref = params.get("reference") ?? "";
      let viewToken = params.get("token") ?? "";

      if (!ref || !viewToken) {
        try {
          const saved = JSON.parse(window.sessionStorage.getItem("givora-org-status") ?? "null") as {
            reference?: string;
            viewToken?: string;
          } | null;
          ref = ref || saved?.reference || "";
          viewToken = viewToken || saved?.viewToken || "";
        } catch {
          // Ignore malformed local data.
        }
      }

      setReference(ref);
      setToken(viewToken);
      if (ref && viewToken) void lookup(ref, viewToken);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [lookup]);

  const shownState = preview ?? data?.state ?? null;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      <section className="glass rounded-3xl p-6 md:p-9" aria-labelledby="status-lookup">
        <h2 id="status-lookup" className="text-xl font-extrabold">Look up your application</h2>
        <p className="mt-2 text-sm leading-7 text-soft">
          Both the reference and the private view token are required. The token was shown when you submitted.
        </p>

        <form
          className="mt-6 grid gap-5 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (reference.trim() && token.trim()) void lookup(reference.trim(), token.trim());
          }}
        >
          <div>
            <label htmlFor="status-reference" className="mb-2 block text-sm font-bold">Reference</label>
            <input
              id="status-reference"
              className="field font-mono text-sm"
              placeholder="GV-ORG-2026-XXXXXXXX"
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="status-token" className="mb-2 block text-sm font-bold">View token</label>
            <input
              id="status-token"
              className="field font-mono text-sm"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              required
            />
          </div>
          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-muted">No account needed for this preview.</p>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Search className="h-4 w-4" aria-hidden="true" />}
              Check status
            </button>
          </div>
        </form>

        {error && <p role="alert" className="mt-5 rounded-xl border border-coral/40 bg-coral/10 p-4 text-sm text-coral">{error}</p>}

        {data && (
          <div className="mt-8 border-t border-subtle pt-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Current state</p>
                <p className="mt-2 flex items-center gap-2 text-xl font-extrabold">
                  <ShieldCheck className="h-5 w-5 text-mint" aria-hidden="true" />
                  {data.label}
                </p>
              </div>
              <p className="text-xs text-muted">{data.reference}</p>
            </div>
            <p className="mt-4 text-sm leading-7 text-soft">{data.help}</p>

            <ol className="mt-7 grid gap-3 sm:grid-cols-4" aria-label="Verification progress">
              {MAIN_STATES.map((state) => {
                const reached = stateIndex(data.state) >= stateIndex(state);
                const current = data.state === state;
                return (
                  <li
                    key={state}
                    aria-current={current ? "step" : undefined}
                    className={`rounded-2xl border p-4 text-xs font-bold ${
                      current
                        ? "border-mint/50 bg-mint/10 text-mint"
                        : reached
                          ? "border-mint/25 text-soft"
                          : "border-subtle text-muted"
                    }`}
                  >
                    <span className="mb-2 block">
                      {reached ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : <Clock3 className="h-5 w-5" aria-hidden="true" />}
                    </span>
                    {VERIFICATION_LABELS[state]}
                  </li>
                );
              })}
            </ol>

            {["changes_requested", "rejected", "withdrawn"].includes(data.state) && (
              <p role="status" className="mt-5 rounded-xl border border-coral/40 bg-coral/10 p-4 text-sm">
                {VERIFICATION_HELP[data.state]} Start a new application if you want us to review corrected material.
              </p>
            )}

            <h3 className="mt-8 text-sm font-extrabold">Document checklist</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {data.documents.map((document) => (
                <li key={`${document.kind}-${document.name}`} className="flex items-center gap-2 rounded-xl bg-surface px-4 py-3 text-xs">
                  <FileText className="h-4 w-4 shrink-0 text-mint" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate font-semibold">{document.name}</span>
                  <span className="text-muted">{formatBytes(document.size)}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-8 text-sm font-extrabold">Timeline</h3>
            <ol className="mt-3 space-y-3">
              {data.timeline.map((entry, index) => (
                <li key={`${entry.at}-${index}`} className="flex gap-4 rounded-xl border border-subtle p-4 text-xs">
                  <span className="w-28 shrink-0 font-bold text-mint">{VERIFICATION_LABELS[entry.state]}</span>
                  <span className="flex-1 text-soft">{entry.note}</span>
                  <time className="shrink-0 text-muted" dateTime={entry.at}>
                    {new Date(entry.at).toLocaleDateString()}
                  </time>
                </li>
              ))}
            </ol>

            <p className="mt-6 text-xs text-muted">
              {data.reviewerConnected
                ? "A reviewer is connected to this application."
                : "No reviewer is connected yet; the Work 10 trust console will drive state changes."}
            </p>
          </div>
        )}
      </section>

      <aside className="grid content-start gap-6">
        <section className="glass rounded-3xl p-6 md:p-8" aria-labelledby="state-preview">
          <h2 id="state-preview" className="text-lg font-extrabold">Review states</h2>
          <p className="mt-2 text-xs leading-6 text-soft">
            A preview of every state a reviewer can set. Choosing one here changes only this panel.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {VERIFICATION_STATES.map((state) => (
              <button
                key={state}
                type="button"
                onClick={() => setPreview(preview === state ? null : state)}
                aria-pressed={preview === state}
                className={`rounded-full border px-3 py-2 text-xs font-bold ${
                  preview === state ? "border-mint bg-mint/10 text-mint" : "border-subtle text-muted"
                }`}
              >
                {VERIFICATION_LABELS[state]}
              </button>
            ))}
          </div>
          {shownState && (
            <div role="status" className="mt-5 rounded-2xl border border-subtle bg-surface p-5">
              <p className="text-sm font-extrabold">{VERIFICATION_LABELS[shownState]}</p>
              <p className="mt-2 text-xs leading-6 text-soft">{VERIFICATION_HELP[shownState]}</p>
              <p className="mt-4 text-xs text-muted">
                Next allowed states: {VERIFICATION_TRANSITIONS[shownState].map((state) => VERIFICATION_LABELS[state]).join(", ") || "None — final state"}
              </p>
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-subtle bg-surface p-6 md:p-8">
          <h2 className="text-lg font-extrabold">Keep the reference safe</h2>
          <p className="mt-3 text-sm leading-7 text-soft">
            The reference and view token stay in this browser tab. They are not sent to email or stored in
            long-term browser storage. Lose both and we cannot recover the application in this preview.
          </p>
          <Link href="/org/apply" className="btn btn-ghost mt-6">Start another application</Link>
        </section>
      </aside>
    </div>
  );
}
