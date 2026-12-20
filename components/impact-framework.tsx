"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Fingerprint, Globe2, ReceiptText, ShieldCheck, Sparkles } from "lucide-react";

const pillars = [
  { icon: BadgeCheck, title: "Vetted by humans", text: "Every organisation is verified by our team and rechecked every 12 months. No pay-to-play listings.", accent: "text-mint" },
  { icon: ReceiptText, title: "Receipts, not vibes", text: "See exactly where each gift went — allocation, fees, delivery date and field proof in one timeline.", accent: "text-violet" },
  { icon: Globe2, title: "Borderless by design", text: "Give in 135 currencies. We handle conversion, local payment methods and cross-border payouts.", accent: "text-coral" },
  { icon: Fingerprint, title: "Privacy is a feature", text: "Give anonymously, keep your data yours, and delete your account in two clicks. No dark patterns.", accent: "text-gold" },
];

export function ImpactFramework() {
  return (
    <section id="how" className="container-x py-24 md:py-32">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="eyebrow">The Givora standard</p>
          <h2 className="section-title mt-4">Good, done <span className="serif-italic gradient-text">visibly.</span></h2>
        </div>
        <p className="max-w-md text-sm leading-7 text-[#9aa7ba]">
          We rebuilt giving around four non-negotiables. They are not marketing claims — they are product constraints.
        </p>
      </div>

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map((pillar, i) => (
          <motion.article
            key={pillar.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="glass card-hover rounded-3xl p-7"
          >
            <pillar.icon className={"h-7 w-7 " + pillar.accent} strokeWidth={1.6} />
            <h3 className="mt-7 text-lg font-extrabold tracking-tight">{pillar.title}</h3>
            <p className="mt-3 text-sm leading-6 text-[#9aa7ba]">{pillar.text}</p>
            <span className="mt-7 flex items-center gap-2 text-xs font-bold text-[#77849a]">
              STD-0{i + 1} <ArrowRight className="h-3 w-3" />
            </span>
          </motion.article>
        ))}
      </div>

      <div className="glass mt-6 flex flex-col gap-5 rounded-3xl p-7 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-mint/10 text-mint">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <div>
            <p className="font-extrabold">Open audit trail</p>
            <p className="text-sm text-[#95a2b6]">Every platform fee, every payout, every verification — publicly queryable.</p>
          </div>
        </div>
        <Link href="/transparency" className="btn btn-ghost btn-sm">See the ledger <Sparkles className="h-4 w-4" /></Link>
      </div>
    </section>
  );
}
