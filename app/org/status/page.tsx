import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { VerificationStatus } from "@/components/verification-status";

export const metadata: Metadata = {
  title: "Verification status",
  description: "Track a Givora organisation verification application using its private reference and view token.",
  alternates: { canonical: "/org/status" },
};

export default function OrganisationStatusPage() {
  return (
    <div className="container-x py-16 md:py-24">
      <Link href="/org/apply" className="footer-link inline-flex items-center gap-2">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Organisation application
      </Link>

      <header className="mt-8 max-w-3xl">
        <p className="eyebrow">Verification tracker</p>
        <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.05em] md:text-6xl">
          See where it <span className="serif-italic gradient-text">stands.</span>
        </h1>
        <p className="prose-lead mt-6">
          A reference alone is not enough. Keep the private view token next to it so only someone
          who submitted the application can follow its progress.
        </p>
      </header>

      <div className="mt-12">
        <VerificationStatus />
      </div>
    </div>
  );
}
