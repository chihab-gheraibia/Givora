"use client";

import { motion } from "framer-motion";
import { Check, CircleDollarSign, Globe2, ShieldCheck } from "lucide-react";

const steps = [
  { icon: CircleDollarSign, amount: "$100", label: "You give", detail: "In your currency, with your card, wallet or bank." },
  { icon: Globe2, amount: "$99.20", label: "Givora converts", detail: "0.8% FX + payment cost. Published, never hidden." },
  { icon: ShieldCheck, amount: "$99.20", label: "Organisation receives", detail: "Paid out within 48 hours to a verified account." },
  { icon: Check, amount: "Proof", label: "Impact lands", detail: "Photo, receipt and story appear on your timeline." },
];

export function TransparencyLedger() {
  return (
    <section id="transparency" className="paper relative overflow-hidden py-24 md:py-32">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow">Radical transparency</p>
            <h2 className="section-title mt-4">Follow your money like a <span className="serif-italic">tracking number.</span></h2>
            <p className="mt-6 max-w-lg text-base leading-7 text-[#4c5566]">
              No black boxes. Every gift becomes a traceable chain from your payment method to the final receipt. Organisations cannot edit it. Neither can we.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <span className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-bold">Public ledger</span>
              <span className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-bold">Immutable records</span>
              <span className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-bold">Live proof</span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 rounded-[40px] bg-gradient-to-br from-emerald-200/50 to-violet-200/40 blur-3xl" />
            <div className="glass relative rounded-[32px] p-5 md:p-7">
              <div className="mb-6 flex items-center justify-between border-b border-black/8 pb-5">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#667085]">Transfer #GV-2026-0918</p>
                  <p className="mt-1 text-xl font-extrabold">Waterline · Peru</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">Delivered</span>
              </div>

              <div className="space-y-1">
                {steps.map((step, i) => (
                  <motion.div
                    key={step.label}
                    initial={{ opacity: 0, x: -14 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.1 }}
                    className="flex items-center gap-4 rounded-2xl p-3 odd:bg-black/[0.02]"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-mint">
                      <step.icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold">{step.label}</p>
                      <p className="text-xs text-[#667085]">{step.detail}</p>
                    </div>
                    <span className="shrink-0 text-sm font-extrabold">{step.amount}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
