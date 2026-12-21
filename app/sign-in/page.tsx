import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { SignInForm } from "@/components/sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Givora with a one-time email code or a passkey. No password required.",
  alternates: { canonical: "/sign-in" },
};

export default function SignInPage() {
  return (
    <div className="container-x py-16 md:py-24">
      <Link href="/" className="footer-link inline-flex items-center gap-2">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Home
      </Link>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_.9fr] lg:items-start">
        <div>
          <p className="eyebrow">Account access</p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.05em] md:text-6xl">
            Sign in, <span className="serif-italic gradient-text">without passwords.</span>
          </h1>
          <p className="prose-lead mt-6 max-w-2xl">
            Use a one-time email code or a passkey. Guest giving still works without an account; sign in when you want to manage gifts, roles, or organisation tools.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Mail, title: "Email code", body: "A 6-digit one-time code. No password to reuse or leak." },
              { icon: KeyRound, title: "Passkeys", body: "Device-backed sign-in with biometrics or a security key." },
              { icon: ShieldCheck, title: "Session security", body: "HttpOnly cookie, server-side session record, easy sign-out." },
            ].map((item) => (
              <div key={item.title} className="glass rounded-3xl p-5">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-mint/10 text-mint">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-4 font-bold">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-soft">{item.body}</p>
              </div>
            ))}
          </div>
        </div>

        <SignInForm />
      </div>
    </div>
  );
}
