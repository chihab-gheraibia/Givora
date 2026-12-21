"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  Heart,
  Lock,
  MapPin,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";
import { campaignMap, campaigns, type Campaign } from "@/lib/campaigns";
import {
  beginCheckout,
  changeCheckoutCurrency,
  completeCheckout,
  dismissDraftNotice,
  getCheckoutSnapshot,
  getServerCheckoutSnapshot,
  subscribeCheckout,
  updateCheckout,
} from "@/lib/checkout-store";
import { processingFee, saveMonthlyGift } from "@/lib/gift-storage";

const currencies = ["USD", "EUR", "GBP", "CAD", "AUD"];
const defaultPresets = [
  { amount: 25, label: "A small start" },
  { amount: 50, label: "A practical gift" },
  { amount: 100, label: "A meaningful contribution" },
  { amount: 250, label: "A larger impact" },
];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatIsoDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
}

export function DonateFlow({ campaign }: { campaign?: Campaign }) {
  const state = useSyncExternalStore(subscribeCheckout, getCheckoutSnapshot, getServerCheckoutSnapshot);
  const {
    step,
    campaignSlug,
    amount,
    custom,
    monthly,
    currency,
    currencySource,
    coverFees,
    email,
    name,
    anonymous,
    marketing,
    done,
    txn,
    draftRestored,
  } = state;

  useEffect(() => {
    beginCheckout(campaign?.slug);
  }, [campaign?.slug]);

  const selected = campaignSlug ? campaignMap[campaignSlug] : undefined;
  const base = custom ? Number(custom) || 0 : amount;
  const processing = processingFee(base);
  const extra = coverFees ? processing : 0;
  const charged = base + extra;
  const net = base;
  const presets = selected?.impactPresets ?? defaultPresets;

  const backHref = selected ? "/c/" + selected.slug : "/";
  const backLabel = selected ? "Back to campaign" : "Back to Givora";
  const cannotContinue = (step === 1 && !selected) || (step === 2 && !email.includes("@"));

  function completeGift() {
    const id = "GV-2026-" + Date.now().toString(36).slice(-6).toUpperCase();

    if (selected && monthly) {
      saveMonthlyGift({
        campaignSlug: selected.slug,
        email,
        giftAmount: base,
        currency,
        coverFees,
        last4: "4242",
      });
    }

    completeCheckout(id);
  }

  return (
    <div className="container-x py-12 md:py-20">
      <div className="mx-auto max-w-3xl">
        <Link href={backHref} className="mb-8 inline-flex items-center gap-2 text-sm text-soft hover:text-mint">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {backLabel}
        </Link>

        {draftRestored && !done && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-mint/25 bg-mint/10 p-4 text-sm">
            <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-mint" aria-hidden="true" />
            <div className="flex-1">
              <p className="font-extrabold">We saved your place.</p>
              <p className="mt-1 text-xs text-soft">
                Your amount, campaign and currency were restored on this device. Email and card details are never saved.
              </p>
            </div>
            <button
              type="button"
              onClick={dismissDraftNotice}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-surface-2"
              aria-label="Dismiss restored gift notice"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {!done ? (
          <div className="glass rounded-[32px] p-6 md:p-10">
            <div className="mb-9 flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Calm checkout</p>
                <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">
                  Give to <span className="serif-italic text-mint">{selected ? selected.org : "a verified cause"}</span>
                </h1>
                <p className="mt-2 text-sm text-soft">
                  {selected
                    ? `${selected.title} · ${selected.country} · Verified organisation`
                    : "Choose a campaign below to see its legal recipient and use of funds."}
                </p>
              </div>
              <span className="hidden shrink-0 rounded-full border border-mint/25 bg-mint/10 px-3 py-1 text-xs font-bold text-mint sm:inline">
                Step {step} / 3
              </span>
            </div>

            <div className="mb-9 flex gap-2" aria-hidden="true">
              {[1, 2, 3].map((n) => (
                <span key={n} className={"h-1.5 flex-1 rounded-full " + (n <= step ? "bg-mint" : "bg-subtle")} />
              ))}
            </div>

            {step === 1 && (
              <div>
                <div>
                  <label htmlFor="campaign" className="mb-2 block text-sm font-extrabold">Choose a verified campaign <span className="text-coral">*</span></label>
                  <select
                    id="campaign"
                    className="field"
                    value={campaignSlug}
                    onChange={(event) => updateCheckout({ campaignSlug: event.target.value })}
                    required
                  >
                    <option value="">Select a campaign</option>
                    {campaigns.map((item) => (
                      <option key={item.slug} value={item.slug}>{item.title} — {item.org}</option>
                    ))}
                  </select>
                  {selected ? (
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                      <span className="inline-flex items-center gap-1.5 font-bold text-mint">
                        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Verified {formatIsoDate(selected.verified)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-coral" aria-hidden="true" /> {selected.location}
                      </span>
                      <Link href={"/c/" + selected.slug} className="underline hover:text-mint">Read use of funds</Link>
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-muted">No campaign is preselected. You can change this until you confirm.</p>
                  )}
                </div>

                <fieldset className="mt-8">
                  <legend className="mb-4 text-sm font-extrabold">Choose frequency</legend>
                  <div className="flex gap-3">
                    {[{ v: false, l: "One-time" }, { v: true, l: "Monthly" }].map((option) => (
                      <button
                        key={String(option.v)}
                        type="button"
                        onClick={() => updateCheckout({ monthly: option.v })}
                        aria-pressed={monthly === option.v}
                        className={"flex-1 rounded-2xl border px-5 py-4 text-sm font-bold transition " + (monthly === option.v ? "border-mint bg-mint/10 text-mint" : "border-subtle bg-surface text-soft hover:bg-surface-2")}
                      >
                        {option.l}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="mt-8">
                  <legend className="text-sm font-extrabold">Pick an amount</legend>
                  <p className="mb-4 mt-1 text-xs text-muted">
                    {selected ? "Impact labels are typical examples for this campaign, not guarantees." : "Choose a campaign for campaign-specific impact examples."}
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {presets.map((preset) => (
                      <button
                        key={preset.amount}
                        type="button"
                        onClick={() => updateCheckout({ amount: preset.amount, custom: "" })}
                        aria-pressed={!custom && amount === preset.amount}
                        className={"rounded-2xl border p-4 text-left transition " + (!custom && amount === preset.amount ? "border-mint bg-mint/10" : "border-subtle bg-surface hover:bg-surface-2")}
                      >
                        <span className={"block text-lg font-extrabold " + (!custom && amount === preset.amount ? "text-mint" : "")}>
                          {currency} {preset.amount}
                        </span>
                        <span className="mt-1 block text-xs text-soft">{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="custom-amount" className="mb-2 block text-xs font-bold text-soft">Custom amount</label>
                    <input id="custom-amount" className="field" inputMode="decimal" placeholder="Enter amount" value={custom} onChange={(event) => updateCheckout({ custom: event.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="currency" className="mb-2 block text-xs font-bold text-soft">Currency</label>
                    <select id="currency" className="field" value={currency} onChange={(event) => changeCheckoutCurrency(event.target.value)}>
                      {currencies.map((item) => <option key={item}>{item}</option>)}
                    </select>
                    <p className="mt-2 text-xs text-muted">
                      {currencySource === "detected"
                        ? "Suggested from your browser. Change it any time."
                        : currencySource === "saved"
                          ? "Using the currency you chose last time."
                          : "Your selected currency is saved for next time."}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-subtle bg-surface p-4">
                  <div>
                    <p className="text-sm font-bold">Cover processing fees</p>
                    <p className="text-xs text-muted">Optional · {currency} {processing.toFixed(2)} · off by default</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={coverFees}
                    onClick={() => updateCheckout({ coverFees: !coverFees })}
                    className={"relative h-8 w-14 shrink-0 rounded-full transition " + (coverFees ? "bg-mint" : "bg-subtle")}
                    aria-label="Cover processing fees"
                  >
                    <span className={"absolute top-1 h-6 w-6 rounded-full transition " + (coverFees ? "left-7 bg-mint-ink" : "left-1 bg-surface-2")} />
                  </button>
                </div>

                <div className="mt-6 rounded-2xl border border-subtle bg-surface p-5 text-sm">
                  <div className="flex justify-between py-1"><span className="text-soft">Your gift</span><span>{currency} {base.toFixed(2)}</span></div>
                  <div className="flex justify-between py-1"><span className="text-soft">Payment processing</span><span>{currency} {processing.toFixed(2)}</span></div>
                  <div className="flex justify-between py-1"><span className="text-soft">You cover fees</span><span>{currency} {extra.toFixed(2)}</span></div>
                  <div className="mt-3 flex justify-between border-t border-subtle pt-3 text-base font-extrabold"><span>Charged today</span><span className="text-mint">{currency} {charged.toFixed(2)}</span></div>
                  <p className="mt-3 text-xs text-muted">Beneficiary receives {currency} {net.toFixed(2)}. Givora platform fee on gifts: 0%.</p>

                  <details className="mt-4 border-t border-subtle pt-4">
                    <summary className="cursor-pointer text-sm font-bold">See the full fee story</summary>
                    <div className="mt-4 space-y-2 text-xs text-soft">
                      <p><strong>Platform fee:</strong> 0% on gifts. Organiser subscriptions and white-label licences fund Givora.</p>
                      <p><strong>Payment processing:</strong> an illustrative 2.9% plus {currency} 0.30 is shown before you confirm. Live rates come from the payment provider.</p>
                      <p><strong>Currency conversion:</strong> when conversion is needed, the charged currency, settlement amount, FX rate and timestamp are stored and displayed.</p>
                      <p><strong>Optional contribution:</strong> fee cover is off by default, can be declined in one click, and never reduces the beneficiary amount.</p>
                    </div>
                  </details>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="text-xl font-extrabold">Your details</h2>
                <p className="mt-2 text-sm text-soft">Guest giving is supported. No account needed, and this draft never stores your email. Want to manage gifts later? <Link href="/sign-in" className="font-bold text-mint underline">Sign in</Link>.</p>
                <div className="mt-7 space-y-5">
                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-bold">Email for your receipt <span className="text-coral">*</span></label>
                    <input id="email" type="email" required className="field" placeholder="you@example.com" value={email} onChange={(event) => updateCheckout({ email: event.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="name" className="mb-2 block text-sm font-bold">Display name {anonymous && "(optional)"}</label>
                    <input id="name" className="field" placeholder="How should we thank you?" value={name} disabled={anonymous} onChange={(event) => updateCheckout({ name: event.target.value })} />
                  </div>
                  <label className="flex items-center gap-3 text-sm text-soft">
                    <input type="checkbox" className="h-5 w-5 accent-[var(--mint)]" checked={anonymous} onChange={(event) => updateCheckout({ anonymous: event.target.checked })} />
                    Give anonymously on the donor wall
                  </label>
                  <label className="flex items-start gap-3 text-sm text-soft">
                    <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[var(--mint)]" checked={marketing} onChange={(event) => updateCheckout({ marketing: event.target.checked })} />
                    <span>Send me occasional impact stories. Separate from your receipt; unsubscribe anytime. <span className="text-muted">(unchecked by default)</span></span>
                  </label>
                  {monthly && (
                    <p className="rounded-2xl border border-mint/25 bg-mint/10 p-4 text-xs text-soft">
                      Monthly gifts can be paused, changed or cancelled from <Link href="/gifts" className="font-bold text-mint underline">the gift manager</Link>. Past gifts are never silently reversed.
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="text-xl font-extrabold">Confirm your gift</h2>
                <p className="mt-2 text-sm text-soft">Payment rails connect in Work 17. Today this is a transparent simulation.</p>
                <div className="mt-7 rounded-2xl border border-subtle bg-surface p-6">
                  <div className="flex items-center justify-between gap-4"><span className="text-soft">Recipient</span><span className="text-right font-bold">{selected ? `${selected.org} · ${selected.country}` : "—"}</span></div>
                  <div className="mt-3 flex items-center justify-between gap-4"><span className="text-soft">Campaign</span><span className="text-right font-bold">{selected?.title ?? "—"}</span></div>
                  <div className="mt-3 flex items-center justify-between gap-4"><span className="text-soft">Frequency</span><span className="font-bold">{monthly ? "Monthly" : "One-time"}</span></div>
                  <div className="mt-3 flex items-center justify-between gap-4"><span className="text-soft">Charged</span><span className="font-bold">{currency} {charged.toFixed(2)}</span></div>
                  <div className="mt-3 flex items-center justify-between gap-4"><span className="text-soft">To beneficiary</span><span className="font-bold text-mint">{currency} {net.toFixed(2)}</span></div>
                </div>
                <div className="mt-6 space-y-3 text-sm text-soft">
                  <p className="flex gap-3"><ShieldCheck className="h-5 w-5 shrink-0 text-mint" aria-hidden="true" /> {selected ? `Organisation verified ${formatIsoDate(selected.verified)}.` : "Organisation verification is checked before payout."} Payout within 48 hours after delivery confirmation.</p>
                  <p className="flex gap-3"><Lock className="h-5 w-5 shrink-0 text-violet" aria-hidden="true" /> Card data never touches Givora servers. 3DS/SCA handled by our payment partner.</p>
                  <p className="flex gap-3"><Heart className="h-5 w-5 shrink-0 text-coral" aria-hidden="true" /> Refund policy: full refund within 30 days if campaign is cancelled.</p>
                </div>
              </div>
            )}

            <div className="mt-10 flex items-center justify-between gap-3">
              <button type="button" onClick={() => updateCheckout({ step: Math.max(1, step - 1) })} disabled={step === 1} className="btn btn-ghost btn-sm disabled:opacity-40">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
              </button>
              {step < 3 ? (
                <button type="button" onClick={() => updateCheckout({ step: step + 1 })} disabled={cannotContinue} className="btn btn-primary disabled:opacity-40">
                  Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button type="button" onClick={completeGift} className="btn btn-primary">
                  Give {currency} {charged.toFixed(2)} <Heart className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <p className="mt-5 flex items-center justify-center gap-2 text-xs text-muted">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Your place is saved on this device. No email or payment details are stored in the draft.
            </p>
          </div>
        ) : (
          <div className="glass rounded-[32px] p-10 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-mint/15 text-mint"><Check className="h-8 w-8" aria-hidden="true" /></span>
            <h1 className="mt-6 text-3xl font-extrabold tracking-tight">Thank you. Good is on its way.</h1>
            <p className="mt-3 text-sm text-soft">A receipt is on its way to {email || "your inbox"}. Your impact timeline updates as {selected ? selected.org : "the organisation"} reports delivery.</p>
            <div className="mx-auto mt-8 max-w-md rounded-2xl border border-subtle bg-surface p-5 text-left text-sm">
              <div className="flex justify-between py-1"><span className="text-muted">Transaction ID</span><span className="font-mono font-bold">{txn}</span></div>
              <div className="flex justify-between py-1"><span className="text-muted">Charged</span><span>{currency} {charged.toFixed(2)}</span></div>
              <div className="flex justify-between py-1"><span className="text-muted">Beneficiary receives</span><span className="text-mint">{currency} {net.toFixed(2)}</span></div>
              {selected && <div className="flex justify-between py-1"><span className="text-muted">Campaign</span><span className="text-right font-bold">{selected.title}</span></div>}
              {monthly && <div className="flex justify-between py-1"><span className="text-muted">Frequency</span><span className="font-bold">Monthly</span></div>}
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {monthly && <Link href="/gifts" className="btn btn-ghost">Manage monthly gift</Link>}
              {selected && <Link href={"/c/" + selected.slug} className="btn btn-ghost">View campaign</Link>}
              <Link href="/" className="btn btn-primary">Back to Givora</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
