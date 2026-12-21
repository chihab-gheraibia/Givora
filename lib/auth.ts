import "server-only";

import { createHmac, randomInt, timingSafeEqual, createHash } from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

export const ROLES = ["donor", "organiser", "reviewer", "admin"] as const;
export type Role = (typeof ROLES)[number];

export type SessionUser = {
  id: string;
  email: string;
  displayName: string | null;
  role: Role;
  emailVerifiedAt: string;
};

export type Session = {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
  lastSeenAt: string;
  ip?: string;
  userAgent?: string;
};

const COOKIE = "givora_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days
const OTP_TTL_MS = 1000 * 60 * 10;
const MAX_OTP_ATTEMPTS = 5;

function secret() {
  // Preview secret; configure AUTH_SECRET in real deployments.
  const value = process.env.AUTH_SECRET || "givora-dev-auth-secret-change-me";
  return new TextEncoder().encode(value);
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

export function roleLabel(role: Role) {
  return role[0].toUpperCase() + role.slice(1);
}

export function sessionCookieName() {
  return COOKIE;
}

export function sessionCookieOptions(expires: Date) {
  return {
    name: COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  };
}

export async function signSession(payload: { sid: string; uid: string; role: Role }) {
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const token = await new SignJWT({ uid: payload.uid, role: payload.role })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(payload.sid)
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .setIssuer("givora")
    .setAudience("givora-web")
    .sign(secret());
  return { token, expiresAt };
}

export async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret(), {
      issuer: "givora",
      audience: "givora-web",
    });
    const sid = payload.sub;
    const uid = payload.uid;
    const role = payload.role;
    if (typeof sid !== "string" || typeof uid !== "string" || typeof role !== "string" || !isRole(role)) {
      return null;
    }
    return { sid, uid, role };
  } catch {
    return null;
  }
}

export function hashOtp(email: string, code: string) {
  return createHmac("sha256", Buffer.from(secret())).update(`${normalizeEmail(email)}:${code}`).digest("hex");
}

export function safeEqual(a: string, b: string) {
  const aa = Buffer.from(a);
  const bb = Buffer.from(b);
  if (aa.length !== bb.length) return false;
  return timingSafeEqual(aa, bb);
}

export function makeOtpCode() {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function otpExpiresAt() {
  return new Date(Date.now() + OTP_TTL_MS).toISOString();
}

export function sessionExpiresAt() {
  return new Date(Date.now() + SESSION_TTL_MS).toISOString();
}

export function nowIso() {
  return new Date().toISOString();
}

export function makeId(prefix = "id") {
  return `${prefix}_${createHash("sha256").update(crypto.randomUUID() + Date.now()).digest("hex").slice(0, 24)}`;
}

export function makeChallenge() {
  return Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");
}

export async function readSessionCookie() {
  const store = await cookies();
  return store.get(COOKIE)?.value ?? null;
}

export async function setSessionCookie(token: string, expires: Date) {
  const store = await cookies();
  store.set({
    name: COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set({
    name: COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0),
    maxAge: 0,
  });
}

export const authLimits = {
  otpTtlMs: OTP_TTL_MS,
  sessionTtlMs: SESSION_TTL_MS,
  maxOtpAttempts: MAX_OTP_ATTEMPTS,
};
