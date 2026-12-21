"use client";

import Link from "next/link";
import { useSyncExternalStore, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  HeartHandshake,
  Lock,
  Mail,
  Pause,
  Pencil,
  Play,
  ShieldCheck,
} from "lucide-react";
import { campaignMap } from "@/lib/campaigns";
import {
  getGiftsSnapshot,
  getServerGiftsSnapshot,
  nextChargeDate,
  processingFee,
  subscribeGifts,
  updateGift,
  type StoredGift,
} from "@/lib/gift-storage";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-");
  return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
}

function statusLabel(status: StoredGift["status"]) {
  if (status === "paused") return "Paused";
  if (status === "cancelled") return "Cancelled";
  return "Active";
}

export function GiftManager() {
  const gifts = useSyncExternalStore(subscribeGifts, getGiftsSnapshot, getServerGiftsSnapshot);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState("");
  const [editLast4, setEditLast4] = useState("");

  function startEditing(gift: StoredGift) {
    setEditingId(gift.id);
    setEditAmount(gift.giftAmount.toFixed(2));
    setEditLast4(gift.last4);
    setMessage("");
  }

  function saveEdit(event: React.FormEvent<HTMLFormElement>, gift: StoredGift) {
    event.preventDefault();
    const amount = Number(editAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setMessage("Enter an amount greater than zero.");
      return;
    }

    updateGift(gift.id, {
      giftAmount: Math.round(amount * 100) / 100,
      last4: editLast4.replace(/\D/g, "").slice(-4) || gift.last4,
    });
    setEditingId(null);
    setMessage("Monthly gift updated. The next charge uses the new amount.");
  }

  function setStatus(gift: StoredGift, status: StoredGift["status"]) {
    updateGift(gift.id, { status });
    setMessage(
      status === "paused"
        ? "Monthly gift paused. No future charges will be taken until you resume."
        : status === "active"
          ? "Monthly gift resumed. Future charges are active again."
          : "Monthly gift cancelled. Future charges stopped; past gifts are unchanged.",
    );
  }

  return (
    <div className="container-x pb-24 pt-16 md:pb-32 md:pt-24">
      <header className="max-w-3xl">
        <p className="eyebrow">Monthly gifts</p>
        <h1 className="hero-title mt-6 text-[clamp(2.8rem,6vw,4.8rem)]">
          Stay in <span className="accent">control.</span>
        </h1>
        <p className="prose-lead mt-8">
          Pause, change the amount, replace the card on file or cancel. No login maze and no guilt copy — just clear controls.
        </p>
        <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-subtle bg-surface px-4 py-2 text-xs font-semibold text-muted">
          <Lock className="h-3.5 w-3.5 text-violet" aria-hidden="true" />
          Demo mode: gifts are stored in this browser. Email magic-links arrive with receipts in Work 14.
        </p>
      </header>

      <p className="mt-8 min-h-6 text-sm font-bold text-mint" role="status" aria-live="polite">
        {message}
      </p>

      {gifts.length === 0 ? (
        <div className="glass mt-6 rounded-3xl p-10 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-mint/10 text-mint">
            <HeartHandshake className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-6 text-xl font-extrabold">No monthly gifts here yet</h2>
          <p className="prose-body mx-auto mt-3 max-w-md text-sm">
            Choose a monthly rhythm at checkout and it will appear here, ready to pause or change.
          </p>
          <Link href="/donate" className="btn btn-primary mt-7">
            Make a monthly gift <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
          <div className="space-y-5">
            {gifts.map((gift) => {
              const campaign = campaignMap[gift.campaignSlug];
              const fee = processingFee(gift.giftAmount);
              const charged = gift.coverFees ? gift.giftAmount + fee : gift.giftAmount;
              const status = gift.status;

              return (
                <article key={gift.id} className="glass rounded-3xl p-6 md:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-mint">{gift.id}</p>
                      <h2 className="mt-2 text-xl font-extrabold tracking-tight">
                        {campaign ? campaign.title : "Campaign gift"}
                      </h2>
                      <p className="mt-1 text-sm text-muted">{campaign?.org ?? "Givora verified campaign"}</p>
                    </div>
                    <span
                      className={
                        "rounded-full border px-3 py-1.5 text-xs font-extrabold " +
                        (status === "active"
                          ? "border-mint/30 bg-mint/10 text-mint"
                          : status === "paused"
                            ? "border-gold/30 bg-gold/10 text-gold"
                            : "border-subtle bg-surface text-muted")
                      }
                    >
                      {statusLabel(status)}
                    </span>
                  </div>

                  <dl className="mt-7 grid gap-5 sm:grid-cols-3">
                    <div className="border-t border-subtle pt-4">
                      <dt className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">Monthly charge</dt>
                      <dd className="mt-2 text-lg font-extrabold">{gift.currency} {charged.toFixed(2)}</dd>
                    </div>
                    <div className="border-t border-subtle pt-4">
                      <dt className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">To beneficiary</dt>
                      <dd className="mt-2 text-lg font-extrabold text-mint">{gift.currency} {gift.giftAmount.toFixed(2)}</dd>
                    </div>
                    <div className="border-t border-subtle pt-4">
                      <dt className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">Next charge</dt>
                      <dd className="mt-2 text-sm font-bold text-soft">
                        {status === "active" ? formatDate(nextChargeDate(gift.createdAt)) : "—"}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-4 text-xs text-muted">
                    Processing {gift.currency} {fee.toFixed(2)} · {gift.coverFees ? "you cover fees" : "paid by the beneficiary amount"} · Givora platform fee on gifts: 0%.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setStatus(gift, status === "active" ? "paused" : "active")}
                      disabled={status === "cancelled"}
                      className="btn btn-ghost btn-sm disabled:opacity-40"
                    >
                      {status === "active" ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                      {status === "active" ? "Pause" : status === "paused" ? "Resume" : "Cancelled"}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditing(gift)}
                      disabled={status === "cancelled"}
                      className="btn btn-ghost btn-sm disabled:opacity-40"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus(gift, "cancelled")}
                      disabled={status === "cancelled"}
                      className="btn btn-ghost btn-sm disabled:opacity-40"
                    >
                      Cancel gift
                    </button>
                  </div>

                  {editingId === gift.id && (
                    <form onSubmit={(event) => saveEdit(event, gift)} className="mt-6 rounded-2xl border border-subtle bg-surface p-5">
                      <h3 className="text-sm font-extrabold">Change this gift</h3>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor={"amount-" + gift.id} className="mb-2 block text-xs font-bold text-soft">Amount each month</label>
                          <input
                            id={"amount-" + gift.id}
                            type="number"
                            min="1"
                            step="0.01"
                            className="field"
                            value={editAmount}
                            onChange={(event) => setEditAmount(event.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <label htmlFor={"card-" + gift.id} className="mb-2 block text-xs font-bold text-soft">Card on file · last 4 digits</label>
                          <input
                            id={"card-" + gift.id}
                            inputMode="numeric"
                            pattern="[0-9]{4}"
                            maxLength={4}
                            className="field"
                            value={editLast4}
                            onChange={(event) => setEditLast4(event.target.value.replace(/\D/g, "").slice(0, 4))}
                          />
                        </div>
                      </div>
                      <p className="mt-3 text-xs text-muted">Only the last four digits are stored. Full card details never touch Givora servers.</p>
                      <div className="mt-5 flex gap-3">
                        <button type="submit" className="btn btn-primary btn-sm">Save changes</button>
                        <button type="button" onClick={() => setEditingId(null)} className="btn btn-ghost btn-sm">Close</button>
                      </div>
                    </form>
                  )}

                  <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-subtle pt-5 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" aria-hidden="true" /> {gift.email}</span>
                    <span className="inline-flex items-center gap-1.5"><CreditCard className="h-3.5 w-3.5" aria-hidden="true" /> ending {gift.last4}</span>
                    <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> started {formatDate(gift.createdAt)}</span>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="glass rounded-3xl p-6 md:p-7" aria-label="About monthly gift management">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-violet/10 text-violet">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-lg font-extrabold">What you can change</h2>
            <ul className="mt-5 space-y-3 text-sm text-soft">
              <li>Pause and resume without losing your settings.</li>
              <li>Change the monthly amount before the next charge.</li>
              <li>Replace the card on file using only its last four digits here.</li>
              <li>Cancel future charges. A delivered gift is never silently reversed.</li>
            </ul>
            <p className="mt-6 rounded-2xl border border-subtle bg-surface p-4 text-xs text-muted">
              This is a browser-local demo until receipts and magic-links connect in Work 14. Clearing site data removes these records.
            </p>
            <Link href="/sign-in" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-mint hover:underline">
              Sign in to claim gifts <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/help" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-mint hover:underline">
              Read the help centre <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
