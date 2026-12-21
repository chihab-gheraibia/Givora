"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { startRegistration } from "@simplewebauthn/browser";
import { CheckCircle2, Fingerprint, Loader2, LogOut, Shield, UserRound } from "lucide-react";
import { getGiftsSnapshot, subscribeGifts, type StoredGift } from "@/lib/gift-storage";

type User = { id: string; email: string; displayName: string | null; role: "donor" | "organiser" | "reviewer" | "admin"; emailVerifiedAt: string; passkeyCount: number };
type ApiResult<T> = { ok: true; data: T; meta?: Record<string, unknown> } | { ok: false; error: { message: string } };

async function post<T>(url: string, body: unknown): Promise<ApiResult<T>> {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return (await res.json()) as ApiResult<T>;
}
async function get<T>(url: string): Promise<ApiResult<T>> {
  const res = await fetch(url, { cache: "no-store" });
  return (await res.json()) as ApiResult<T>;
}

const roles = [
  { value: "donor", label: "Donor", note: "Give, follow receipts, manage monthly gifts." },
  { value: "organiser", label: "Organiser", note: "Apply, manage campaigns, view payout readiness." },
  { value: "reviewer", label: "Reviewer", note: "Review verification and risk queues (assigned by staff)." },
  { value: "admin", label: "Admin", note: "Platform administration (assigned by staff)." },
] as const;

export function AccountPanel() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "err" | "info"; text: string } | null>(null);
  const [gifts, setGifts] = useState<StoredGift[]>(() => (typeof window === "undefined" ? [] : getGiftsSnapshot()));

  useEffect(() => {
    get<{ user: User | null }>("/api/auth/session").then((r) => {
      if (r.ok) setUser(r.data.user);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const sync = () => setGifts(getGiftsSnapshot());
    sync();
    return subscribeGifts(sync);
  }, []);

  async function signOut() {
    setBusy("logout");
    await post("/api/auth/logout", {});
    setUser(null);
    setBusy(null);
    setMessage({ tone: "info", text: "Signed out." });
  }

  async function setRole(role: User["role"]) {
    setBusy("role");
    setMessage(null);
    const r = await post<{ user: User }>("/api/auth/role", { role });
    setBusy(null);
    if (!r.ok) return setMessage({ tone: "err", text: r.error.message });
    setUser(r.data.user);
    setMessage({ tone: "ok", text: `Role updated to ${r.data.user.role}.` });
  }

  async function addPasskey() {
    if (!user) return;
    setBusy("passkey");
    setMessage(null);
    try {
      const optionsRes = await post<{ options: Parameters<typeof startRegistration>[0]["optionsJSON"] }>("/api/auth/passkey/register/options", { email: user.email });
      if (!optionsRes.ok) throw new Error(optionsRes.error.message);
      const credential = await startRegistration({ optionsJSON: optionsRes.data.options });
      const verifyRes = await post<{ user: User; passkey: { id: string } }>("/api/auth/passkey/register/verify", { email: user.email, response: credential });
      if (!verifyRes.ok) throw new Error(verifyRes.error.message);
      setUser(verifyRes.data.user);
      setMessage({ tone: "ok", text: "Passkey added. You can use it to sign in next time." });
    } catch (e) {
      setMessage({ tone: "err", text: e instanceof Error ? e.message : "Could not add passkey." });
    } finally {
      setBusy(null);
    }
  }

  async function claimGifts() {
    if (!user) return;
    const mine = gifts.filter((g) => g.email.toLowerCase() === user.email.toLowerCase());
    if (mine.length === 0) return setMessage({ tone: "info", text: "No local guest gifts found for this email on this device." });
    setBusy("claim");
    setMessage(null);
    const r = await post<{ claimed: boolean; giftIds: string[]; email: string }>("/api/auth/upgrade", { email: user.email, giftIds: mine.map((g) => g.id) });
    setBusy(null);
    if (!r.ok) return setMessage({ tone: "err", text: r.error.message });
    setMessage({ tone: "ok", text: `Claimed ${r.data.giftIds.length} local gift(s) for ${r.data.email}. Durable account ownership arrives with payments/receipts.` });
  }

  if (loading) {
    return <div className="glass rounded-[28px] p-8 text-sm text-soft"><Loader2 className="mr-2 inline h-4 w-4 animate-spin" aria-hidden="true" />Loading session?</div>;
  }

  if (!user) {
    return (
      <div className="glass rounded-[28px] p-8 md:p-10">
        <p className="eyebrow">Not signed in</p>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight">You need an account session</h2>
        <p className="mt-3 max-w-xl text-sm leading-7 text-soft">Sign in with an email code or passkey. Guest giving still works without signing in.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/sign-in" className="btn btn-primary">Sign in</Link>
          <Link href="/donate" className="btn btn-ghost">Give as guest</Link>
        </div>
      </div>
    );
  }

  const myLocalGifts = gifts.filter((g) => g.email.toLowerCase() === user.email.toLowerCase());

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
      <section className="glass rounded-[28px] p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Signed in</p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight">{user.displayName || user.email}</h2>
            <p className="mt-2 text-sm text-soft">{user.email}</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={signOut} disabled={busy !== null}>
            {busy === "logout" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LogOut className="h-4 w-4" aria-hidden="true" />} Sign out
          </button>
        </div>

        <dl className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="border-t border-subtle pt-4">
            <dt className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">Role</dt>
            <dd className="mt-2 text-lg font-extrabold capitalize">{user.role}</dd>
          </div>
          <div className="border-t border-subtle pt-4">
            <dt className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">Email verified</dt>
            <dd className="mt-2 text-sm font-bold text-soft">{new Date(user.emailVerifiedAt).toLocaleString()}</dd>
          </div>
          <div className="border-t border-subtle pt-4">
            <dt className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">Passkeys</dt>
            <dd className="mt-2 text-lg font-extrabold">{user.passkeyCount}</dd>
          </div>
        </dl>

        <div className="mt-8 border-t border-subtle pt-6">
          <h3 className="text-sm font-extrabold">Role model</h3>
          <p className="mt-2 text-sm text-soft">Choose the workspace that fits. Reviewer/admin are assigned by Givora staff (admin console arrives in Work 10).</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {roles.map((role) => {
              const active = user.role === role.value;
              const locked = (role.value === "reviewer" || role.value === "admin") && user.role !== "admin";
              return (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => setRole(role.value)}
                  disabled={busy !== null || locked || active}
                  className={"rounded-2xl border p-4 text-left transition " + (active ? "border-mint/40 bg-mint/10" : "border-subtle bg-surface hover:border-white/20") + (locked ? " opacity-60" : "")}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold">{role.label}</span>
                    {active ? <CheckCircle2 className="h-4 w-4 text-mint" aria-hidden="true" /> : <UserRound className="h-4 w-4 text-muted" aria-hidden="true" />}
                  </div>
                  <p className="mt-2 text-xs leading-5 text-muted">{role.note}{locked ? " Locked in this preview." : ""}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="space-y-6">
        <section className="glass rounded-[28px] p-6">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-violet/10 text-violet"><Fingerprint className="h-5 w-5" aria-hidden="true" /></span>
          <h3 className="mt-4 text-lg font-extrabold">Passkeys</h3>
          <p className="mt-2 text-sm leading-6 text-soft">Add a passkey for fast, phishing-resistant sign-in on this device.</p>
          <button type="button" className="btn btn-primary mt-5 w-full" onClick={addPasskey} disabled={busy !== null}>
            {busy === "passkey" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Fingerprint className="h-4 w-4" aria-hidden="true" />} Add a passkey
          </button>
        </section>

        <section className="glass rounded-[28px] p-6">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mint/10 text-mint"><Shield className="h-5 w-5" aria-hidden="true" /></span>
          <h3 className="mt-4 text-lg font-extrabold">Guest-to-account upgrade</h3>
          <p className="mt-2 text-sm leading-6 text-soft">Made a gift before signing in? Claim local gifts saved on this device for <span className="font-semibold text-ink">{user.email}</span>.</p>
          <p className="mt-3 text-xs text-muted">Local gifts found for this email: {myLocalGifts.length}</p>
          <button type="button" className="btn btn-ghost mt-5 w-full" onClick={claimGifts} disabled={busy !== null}>
            {busy === "claim" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} Claim local gifts
          </button>
          <Link href="/gifts" className="footer-link mt-4 inline-flex text-sm">Manage monthly gifts</Link>
        </section>
      </div>

      {message && (
        <p role="status" className={"lg:col-span-2 rounded-2xl border p-4 text-sm " + (message.tone === "err" ? "border-coral/30 bg-coral/10 text-coral" : message.tone === "ok" ? "border-mint/30 bg-mint/10 text-mint" : "border-subtle bg-surface text-soft")}>
          {message.text}
        </p>
      )}
    </div>
  );
}
