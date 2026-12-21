"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import { ArrowRight, Fingerprint, Loader2, Mail, ShieldCheck } from "lucide-react";

type User = { id: string; email: string; displayName: string | null; role: string; passkeyCount?: number };

type ApiResult<T> = { ok: true; data: T; meta?: Record<string, unknown> } | { ok: false; error: { message: string } };

async function post<T>(url: string, body: unknown): Promise<ApiResult<T>> {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return (await res.json()) as ApiResult<T>;
}
async function get<T>(url: string): Promise<ApiResult<T>> {
  const res = await fetch(url, { cache: "no-store" });
  return (await res.json()) as ApiResult<T>;
}

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "err" | "info"; text: string } | null>(null);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    get<{ user: User | null }>("/api/auth/session").then((r) => { if (r.ok && r.data.user) setUser(r.data.user); }).catch(() => {});
  }, []);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy("request");
    setMessage(null);
    const r = await post<{ sent: boolean; email: string }>("/api/auth/otp/request", { email });
    setBusy(null);
    if (!r.ok) return setMessage({ tone: "err", text: r.error.message });
    setSent(true);
    const preview = (r.meta?.previewCode as string | undefined) ?? null;
    setMessage({ tone: "info", text: preview ? `Preview code: ${preview}` : "If an account can receive this code, it was sent." });
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy("verify");
    setMessage(null);
    const r = await post<{ user: User }>("/api/auth/otp/verify", { email, code });
    setBusy(null);
    if (!r.ok) return setMessage({ tone: "err", text: r.error.message });
    setUser(r.data.user);
    setMessage({ tone: "ok", text: "Signed in." });
    router.push("/account");
    router.refresh();
  }

  async function registerPasskey() {
    if (!email.trim()) return setMessage({ tone: "err", text: "Enter your email first." });
    setBusy("passkey-register");
    setMessage(null);
    try {
      const optionsRes = await post<{ options: Parameters<typeof startRegistration>[0]["optionsJSON"] }>("/api/auth/passkey/register/options", { email });
      if (!optionsRes.ok) throw new Error(optionsRes.error.message);
      const credential = await startRegistration({ optionsJSON: optionsRes.data.options });
      const verifyRes = await post<{ user: User }>("/api/auth/passkey/register/verify", { email, response: credential });
      if (!verifyRes.ok) throw new Error(verifyRes.error.message);
      setUser(verifyRes.data.user);
      setMessage({ tone: "ok", text: "Passkey added and signed in." });
      router.push("/account");
      router.refresh();
    } catch (e) {
      setMessage({ tone: "err", text: e instanceof Error ? e.message : "Passkey setup failed." });
    } finally {
      setBusy(null);
    }
  }

  async function loginPasskey() {
    setBusy("passkey-login");
    setMessage(null);
    try {
      const optionsRes = await post<{ options: Parameters<typeof startAuthentication>[0]["optionsJSON"] }>("/api/auth/passkey/login/options", { email: email.trim() || undefined });
      if (!optionsRes.ok) throw new Error(optionsRes.error.message);
      const credential = await startAuthentication({ optionsJSON: optionsRes.data.options });
      const verifyRes = await post<{ user: User }>("/api/auth/passkey/login/verify", { response: credential });
      if (!verifyRes.ok) throw new Error(verifyRes.error.message);
      setUser(verifyRes.data.user);
      setMessage({ tone: "ok", text: "Signed in with passkey." });
      router.push("/account");
      router.refresh();
    } catch (e) {
      setMessage({ tone: "err", text: e instanceof Error ? e.message : "Passkey sign-in failed." });
    } finally {
      setBusy(null);
    }
  }

  async function signOut() {
    setBusy("logout");
    await post("/api/auth/logout", {});
    setUser(null);
    setSent(false);
    setCode("");
    setMessage({ tone: "info", text: "Signed out." });
    setBusy(null);
    router.refresh();
  }

  return (
    <div className="glass rounded-[28px] p-6 md:p-8">
      {user ? (
        <div>
          <p className="eyebrow">Signed in</p>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight">{user.email}</h2>
          <p className="mt-2 text-sm text-soft">Role: <span className="font-bold text-ink">{user.role}</span>{typeof user.passkeyCount === "number" ? ` ? ${user.passkeyCount} passkey(s)` : ""}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className="btn btn-primary" href="/account">Open account <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            <button type="button" className="btn btn-ghost" onClick={signOut} disabled={busy !== null}>{busy === "logout" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}Sign out</button>
          </div>
        </div>
      ) : (
        <>
          <p className="eyebrow">Email code</p>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight">Get a one-time code</h2>
          <form onSubmit={sent ? verifyCode : requestCode} className="mt-6 space-y-4">
            <div>
              <label htmlFor="auth-email" className="mb-2 block text-sm font-bold">Email</label>
              <input id="auth-email" type="email" required className="field" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email webauthn" />
            </div>
            {sent && (
              <div>
                <label htmlFor="auth-code" className="mb-2 block text-sm font-bold">6-digit code</label>
                <input id="auth-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required className="field tracking-[0.35em]" placeholder="000000" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} autoComplete="one-time-code" />
              </div>
            )}
            <button type="submit" className="btn btn-primary w-full" disabled={busy !== null}>
              {busy === "request" || busy === "verify" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Mail className="h-4 w-4" aria-hidden="true" />}
              {sent ? "Verify code" : "Send code"}
            </button>
            {sent && <button type="button" className="btn btn-ghost w-full" onClick={() => { setSent(false); setCode(""); }} disabled={busy !== null}>Use a different email</button>}
          </form>

          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-subtle" />
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-muted">or</span>
            <div className="h-px flex-1 bg-subtle" />
          </div>

          <div className="space-y-3">
            <button type="button" className="btn btn-ghost w-full" onClick={loginPasskey} disabled={busy !== null}>
              {busy === "passkey-login" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Fingerprint className="h-4 w-4" aria-hidden="true" />}
              Sign in with a passkey
            </button>
            <button type="button" className="btn btn-ghost w-full" onClick={registerPasskey} disabled={busy !== null}>
              {busy === "passkey-register" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ShieldCheck className="h-4 w-4" aria-hidden="true" />}
              Create a passkey for this email
            </button>
          </div>

          <p className="mt-5 text-xs leading-6 text-muted">
            Preview mode: codes are shown on screen and logged server-side because no email provider is connected yet. Passkeys require a real browser and a matching site origin.
          </p>
        </>
      )}

      {message && (
        <p role="status" className={"mt-5 rounded-2xl border p-4 text-sm " + (message.tone === "err" ? "border-coral/30 bg-coral/10 text-coral" : message.tone === "ok" ? "border-mint/30 bg-mint/10 text-mint" : "border-subtle bg-surface text-soft")}>
          {message.text}
        </p>
      )}
    </div>
  );
}
