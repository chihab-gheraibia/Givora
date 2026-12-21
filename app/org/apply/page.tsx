import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileCheck2, LockKeyhole, ShieldCheck } from "lucide-react";
import { OrganisationApplication } from "@/components/organisation-application";

export const metadata: Metadata = {
  title: "Apply to fundraise",
  description: "Apply to Givora as a verified organisation. Capture your legal recipient, country of registration, purpose of funds and verification documents.",
  alternates: { canonical: "/org/apply" },
};

const promises = [
  { icon: ShieldCheck, text: "Verification happens before any campaign goes live." },
  { icon: FileCheck2, text: "Legal recipient, country and purpose are shown to donors." },
  { icon: LockKeyhole, text: "Documents are checked and hashed; no copies are kept in this preview." },
];

export default function OrganisationApplyPage() {
  return (
    <div className="container-x py-16 md:py-24">
      <Link href="/verify" className="footer-link inline-flex items-center gap-2">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to verification guide
      </Link>

      <header className="mt-8 max-w-3xl">
        <p className="eyebrow">Organisation onboarding</p>
        <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.05em] md:text-6xl">
          Apply once. <span className="serif-italic gradient-text">Fundraise clearly.</span>
        </h1>
        <p className="prose-lead mt-6">
          Four short steps: identify the legal entity, describe how funds will be used, attach documents
          and review everything before submission. You do not need an account yet.
        </p>
      </header>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
        <OrganisationApplication />

        <aside className="glass rounded-3xl p-6 md:p-8">
          <h2 className="text-lg font-extrabold">What to have ready</h2>
          <ul className="mt-5 space-y-4">
            {promises.map((promise) => (
              <li key={promise.text} className="flex items-start gap-3 text-sm leading-7 text-soft">
                <promise.icon className="mt-1 h-5 w-5 shrink-0 text-mint" aria-hidden="true" />
                <span>{promise.text}</span>
              </li>
            ))}
          </ul>
          <div className="mt-7 border-t border-subtle pt-6">
            <h3 className="text-sm font-extrabold">What happens after submitting</h3>
            <p className="mt-3 text-sm leading-7 text-soft">
              You receive a private reference and view token. The status page shows the application
              moving through document check and review. No reviewer is connected in this build.
            </p>
            <Link href="/org/status" className="footer-link mt-4 inline-flex text-mint hover:text-white">
              Check an existing application →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
