"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, BarChart3, BadgeCheck, Users } from "lucide-react";

const perks = [
  { icon: BadgeCheck, label: "Verify once, fundraise everywhere" },
  { icon: Users, label: "Tap into a global donor network" },
  { icon: BarChart3, label: "Real-time reporting, no spreadsheets" },
];

export function OrganisationCTA() {
  return (
    <section id="organisations" className="container-x py-24 md:py-32">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-[36px] border border-white/10 p-8 md:p-14"
      >
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-violet/20 via-ink to-coral/15" />
        <div className="absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-mint/10 blur-3xl" />

        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="eyebrow">For organisations</p>
            <h2 className="section-title mt-4">Your mission, without the <span className="serif-italic text-coral">platform tax.</span></h2>
            <p className="mt-6 max-w-lg text-base leading-7 text-[#a9b5c7]">
              Givora is built as a white-label engine too. Launch under your own brand, in your own language, with your own impact data — in weeks, not years.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/org/apply" className="btn btn-primary">
                Apply as an organisation <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a href="mailto:hello@givora.example?subject=Givora%20for%20organisations" className="btn btn-ghost">Book a demo</a>
            </div>
          </div>

          <div className="space-y-4">
            {perks.map((perk) => (
              <div key={perk.label} className="glass flex items-center gap-4 rounded-2xl p-5">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/8 text-mint"><perk.icon className="h-5 w-5" /></span>
                <span className="text-sm font-bold text-[#dbe2ed]">{perk.label}</span>
              </div>
            ))}
            <p className="pt-2 text-xs text-[#7f8ba0]">White-label · Multi-currency · API-first · Self-hosted option</p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
