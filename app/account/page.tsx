import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccountPanel } from "@/components/account-panel";

export const metadata: Metadata = {
  title: "Account",
  description: "Manage your Givora session, role, passkeys and guest-gift upgrade.",
  alternates: { canonical: "/account" },
};

export default function AccountPage() {
  return (
    <div className="container-x py-16 md:py-24">
      <Link href="/" className="footer-link inline-flex items-center gap-2">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Home
      </Link>

      <header className="mt-8 max-w-3xl">
        <p className="eyebrow">Your account</p>
        <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.05em] md:text-6xl">
          Control, <span className="serif-italic gradient-text">kept simple.</span>
        </h1>
        <p className="prose-lead mt-6">
          See your session, choose a role, add a passkey, or claim local guest gifts after signing in.
        </p>
      </header>

      <div className="mt-12">
        <AccountPanel />
      </div>
    </div>
  );
}
