"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Heart, Lock, ShieldCheck } from "lucide-react";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";

const presets = [25, 50, 100, 250];
const currencies = ["USD", "EUR", "GBP", "CAD", "AUD"];

export function DonateFlow() {
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState(50);
  const [custom, setCustom] = useState("");
  const [monthly, setMonthly] = useState(false);
  const [currency, setCurrency] = useState("USD");
  const [coverFees, setCoverFees] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [done, setDone] = useState(false);
  const [txn, setTxn] = useState("GV-2026-PENDING");

  const base = custom ? Number(custom) || 0 : amount;
  const processing = Math.round((base * 0.029 + 0.3) * 100) / 100;
  const extra = coverFees ? processing : 0;
  const charged = base + extra;
  const net = base;
  return (
    <>
      <div className="aurora-bg" />
      <div className="grain" />
      <SiteHeader />
      <main className="container-x py-12 md:py-20">
        <div className="mx-auto max-w-3xl">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-[#9aa7ba] hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back to Givora
          </Link>

          {!done ? (
            <div className="glass rounded-[32px] p-6 md:p-10">
              <div className="mb-9 flex items-center justify-between">
                <div>
                  <p className="eyebrow">Calm checkout</p>
                  <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">Give to <span className="serif-italic text-mint">Waterline</span></h1>
                  <p className="mt-2 text-sm text-[#95a2b6]">Clean water points · Peru · Verified organisation</p>
                </div>
                <span className="hidden rounded-full border border-mint/25 bg-mint/10 px-3 py-1 text-xs font-bold text-mint sm:inline">Step {step} / 3</span>
              </div>

              <div className="mb-9 flex gap-2" aria-hidden="true">
                {[1, 2, 3].map((n) => (
                  <span key={n} className={"h-1.5 flex-1 rounded-full " + (n <= step ? "bg-mint" : "bg-white/10")} />
                ))}
              </div>

              {step === 1 && (
                <div>
                  <fieldset>
                    <legend className="mb-4 text-sm font-extrabold">Choose frequency</legend>
                    <div className="flex gap-3">
                      {[{ v: false, l: "One-time" }, { v: true, l: "Monthly" }].map((o) => (
                        <button
                          key={String(o.v)}
                          type="button"
                          onClick={() => setMonthly(o.v)}
                          aria-pressed={monthly === o.v}
                          className={"flex-1 rounded-2xl border px-5 py-4 text-sm font-bold transition " + (monthly === o.v ? "border-mint bg-mint/10 text-mint" : "border-white/12 bg-white/4 text-[#aeb9ca]")}
                        >
                          {o.l}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className="mt-8">
                    <legend className="mb-4 text-sm font-extrabold">Pick an amount</legend>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {presets.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => { setAmount(p); setCustom(""); }}
                          aria-pressed={!custom && amount === p}
                          className={"rounded-2xl border px-4 py-5 text-lg font-extrabold transition " + (!custom && amount === p ? "border-mint bg-mint/10 text-mint" : "border-white/12 bg-white/4 hover:border-white/25")}
                        >
                          {currency} {p}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="custom-amount" className="mb-2 block text-xs font-bold text-[#95a2b6]">Custom amount</label>
                      <input id="custom-amount" className="field" inputMode="decimal" placeholder="Enter amount" value={custom} onChange={(e) => setCustom(e.target.value)} />
                    </div>
                    <div>
                      <label htmlFor="currency" className="mb-2 block text-xs font-bold text-[#95a2b6]">Currency</label>
                      <select id="currency" className="field" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                        {currencies.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between rounded-2xl border border-white/10 bg-white/4 p-4">
                    <div>
                      <p className="text-sm font-bold">Cover processing fees</p>
                      <p className="text-xs text-[#8f9cb0]">Optional · {currency} {processing.toFixed(2)} · off by default</p>
                    </div>
                    <button type="button" role="switch" aria-checked={coverFees} onClick={() => setCoverFees((v) => !v)} className={"relative h-7 w-12 rounded-full transition " + (coverFees ? "bg-mint" : "bg-white/15")}>
                      <span className={"absolute top-1 h-5 w-5 rounded-full bg-white transition " + (coverFees ? "left-6" : "left-1")} />
                    </button>
                  </div>

                  <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-5 text-sm">
                    <div className="flex justify-between py-1"><span className="text-[#95a2b6]">Your gift</span><span>{currency} {base.toFixed(2)}</span></div>
                    <div className="flex justify-between py-1"><span className="text-[#95a2b6]">Payment processing</span><span>{currency} {processing.toFixed(2)}</span></div>
                    <div className="flex justify-between py-1"><span className="text-[#95a2b6]">You cover fees</span><span>{currency} {extra.toFixed(2)}</span></div>
                    <div className="mt-3 flex justify-between border-t border-white/10 pt-3 text-base font-extrabold"><span>Charged today</span><span className="text-mint">{currency} {charged.toFixed(2)}</span></div>
                    <p className="mt-3 text-xs text-[#8f9cb0]">Beneficiary receives {currency} {net.toFixed(2)}. Givora platform fee on gifts: 0%.</p>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h2 className="text-xl font-extrabold">Your details</h2>
                  <p className="mt-2 text-sm text-[#95a2b6]">Guest giving is supported. No account needed.</p>
                  <div className="mt-7 space-y-5">
                    <div>
                      <label htmlFor="email" className="mb-2 block text-sm font-bold">Email for your receipt <span className="text-coral">*</span></label>
                      <input id="email" type="email" required className="field" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div>
                      <label htmlFor="name" className="mb-2 block text-sm font-bold">Display name {anonymous && "(optional)"}</label>
                      <input id="name" className="field" placeholder="How should we thank you?" value={name} disabled={anonymous} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <label className="flex items-center gap-3 text-sm text-[#c4cedd]">
                      <input type="checkbox" className="h-5 w-5 accent-[#6ff2c2]" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
                      Give anonymously on the donor wall
                    </label>
                    <label className="flex items-start gap-3 text-sm text-[#c4cedd]">
                      <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[#6ff2c2]" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
                      <span>Send me occasional impact stories. Separate from your receipt; unsubscribe anytime. <span className="text-[#7f8ba0]">(unchecked by default)</span></span>
                    </label>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h2 className="text-xl font-extrabold">Confirm your gift</h2>
                  <p className="mt-2 text-sm text-[#95a2b6]">Payment rails connect in Work 17. Today this is a transparent simulation.</p>
                  <div className="mt-7 rounded-2xl border border-white/10 bg-white/4 p-6">
                    <div className="flex items-center justify-between"><span className="text-[#95a2b6]">Recipient</span><span className="font-bold">Waterline · Peru</span></div>
                    <div className="mt-3 flex items-center justify-between"><span className="text-[#95a2b6]">Frequency</span><span className="font-bold">{monthly ? "Monthly" : "One-time"}</span></div>
                    <div className="mt-3 flex items-center justify-between"><span className="text-[#95a2b6]">Charged</span><span className="font-bold">{currency} {charged.toFixed(2)}</span></div>
                    <div className="mt-3 flex items-center justify-between"><span className="text-[#95a2b6]">To beneficiary</span><span className="font-bold text-mint">{currency} {net.toFixed(2)}</span></div>
                  </div>
                  <div className="mt-6 space-y-3 text-sm text-[#aeb9ca]">
                    <p className="flex gap-3"><ShieldCheck className="h-5 w-5 shrink-0 text-mint" /> Organisation verified 14 days ago. Payout within 48 hours after delivery confirmation.</p>
                    <p className="flex gap-3"><Lock className="h-5 w-5 shrink-0 text-violet" /> Card data never touches Givora servers. 3DS/SCA handled by our payment partner.</p>
                    <p className="flex gap-3"><Heart className="h-5 w-5 shrink-0 text-coral" /> Refund policy: full refund within 30 days if campaign is cancelled.</p>
                  </div>
                </div>
              )}

              <div className="mt-10 flex items-center justify-between gap-3">
                <button type="button" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1} className="btn btn-ghost btn-sm disabled:opacity-40">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                {step < 3 ? (
                  <button type="button" onClick={() => setStep((s) => s + 1)} disabled={step === 2 && !email.includes("@")} className="btn btn-primary disabled:opacity-40">
                    Continue <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button type="button" onClick={() => { setTxn("GV-2026-" + Date.now().toString(36).slice(-6).toUpperCase()); setDone(true); }} className="btn btn-primary">
                    Give {currency} {charged.toFixed(2)} <Heart className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="glass rounded-[32px] p-10 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-mint/15 text-mint"><Check className="h-8 w-8" /></span>
              <h1 className="mt-6 text-3xl font-extrabold tracking-tight">Thank you. Good is on its way.</h1>
              <p className="mt-3 text-sm text-[#a9b5c7]">A receipt is on its way to {email || "your inbox"}. Your impact timeline updates as the organisation reports delivery.</p>
              <div className="mx-auto mt-8 max-w-md rounded-2xl border border-white/10 bg-black/20 p-5 text-left text-sm">
                <div className="flex justify-between py-1"><span className="text-[#8f9cb0]">Transaction ID</span><span className="font-mono font-bold">{txn}</span></div>
                <div className="flex justify-between py-1"><span className="text-[#8f9cb0]">Charged</span><span>{currency} {charged.toFixed(2)}</span></div>
                <div className="flex justify-between py-1"><span className="text-[#8f9cb0]">Beneficiary receives</span><span className="text-mint">{currency} {net.toFixed(2)}</span></div>
              </div>
              <Link href="/" className="btn btn-ghost mt-8">Back to Givora</Link>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}