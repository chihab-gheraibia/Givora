"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Check, Play } from "lucide-react";

const fade = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pb-20 pt-16 md:pb-28 md:pt-24">
      <div className="container-x grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.div initial="hidden" animate="visible" transition={{ duration: 0.7 }} variants={fade}>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 py-2 text-xs font-semibold text-[#c9d3e2]">
            <span className="live-dot h-2 w-2 rounded-full bg-mint" />
            Live in 40+ countries · 135 currencies
          </div>

          <h1 className="hero-title">
            Give better.
            <br />
            <span className="accent">Together.</span>
          </h1>

          <p className="mt-8 max-w-xl text-lg leading-8 text-[#aeb9ca] md:text-xl">
            Discover vetted causes, give in your own currency, and watch your impact land — with proof, not promises.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/donate" className="btn btn-primary">
              Make your first gift <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/discover" className="btn btn-ghost">
              <Play className="h-4 w-4" fill="currentColor" /> Explore causes
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-[#93a0b4]">
            {["No platform fee on gifts", "Verified organisations", "Anonymous giving option"].map((item) => (
              <span key={item} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-mint" /> {item}
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="relative mx-auto w-full max-w-[520px]"
        >
          <div className="absolute inset-0 -z-10 rounded-full bg-mint/10 blur-[90px]" />
          <div className="orbit-ring" />
          <div className="orbit-ring second" />

          <div className="glass floaty relative overflow-hidden rounded-[32px] p-6 shadow-2xl shadow-black/40">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#8b98ae]">Your impact, live</p>
                <p className="mt-1 text-2xl font-extrabold tracking-tight">$2,480.00</p>
              </div>
              <span className="rounded-full border border-mint/30 bg-mint/10 px-3 py-1 text-xs font-bold text-mint">+18% this month</span>
            </div>

            <div className="mt-6 flex h-28 items-end gap-2">
              {[36, 52, 44, 68, 55, 82, 64, 92, 74, 100, 86, 112].map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: h + "%" }}
                  transition={{ duration: 0.8, delay: 0.3 + i * 0.04 }}
                  className="flex-1 rounded-t-md bg-gradient-to-t from-mint/10 to-mint"
                />
              ))}
            </div>

            <div className="mt-6 space-y-3">
              {[
                { emoji: "📚", label: "School kits delivered", value: "24", color: "bg-violet" },
                { emoji: "🧪", label: "Clean water points", value: "7", color: "bg-coral" },
                { emoji: "🌱", label: "Trees planted", value: "310", color: "bg-mint" },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/4 p-3">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/8 text-lg">{row.emoji}</span>
                  <span className="flex-1 text-sm text-[#c4cedd]">{row.label}</span>
                  <span className="text-sm font-extrabold">{row.value}</span>
                  <span className={"h-2 w-2 rounded-full " + row.color} />
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center gap-2 text-xs text-[#8b98ae]">
              <span className="h-1.5 w-1.5 rounded-full bg-mint" /> Last verified 2 minutes ago
              <ArrowDownRight className="ml-auto h-4 w-4" />
            </div>
          </div>

          <div className="glass absolute -bottom-6 -left-6 hidden rounded-2xl px-4 py-3 sm:block">
            <p className="text-xs text-[#8b98ae]">Giver since 2023</p>
            <p className="text-sm font-bold">⭐⭐⭐⭐⭐</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
