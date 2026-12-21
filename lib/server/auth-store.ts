import "server-only";

import { makeId, normalizeEmail, nowIso, otpExpiresAt, type Role, type Session, type SessionUser } from "@/lib/auth";

export type StoredUser = SessionUser & {
  createdAt: string;
  updatedAt: string;
  passkeys: StoredPasskey[];
};

export type StoredPasskey = {
  id: string; // base64url credential id
  publicKey: string; // base64url
  counter: number;
  transports?: string[];
  deviceType: "singleDevice" | "multiDevice";
  backedUp: boolean;
  createdAt: string;
  lastUsedAt?: string;
  label: string;
};

export type OtpRecord = {
  email: string;
  codeHash: string;
  expiresAt: string;
  attempts: number;
  createdAt: string;
  purpose: "sign-in";
};

export type ChallengeRecord = {
  challenge: string;
  email: string;
  userId?: string;
  expiresAt: string;
  kind: "register" | "login";
};

type Store = {
  usersById: Map<string, StoredUser>;
  userIdByEmail: Map<string, string>;
  sessionsById: Map<string, Session>;
  otpByEmail: Map<string, OtpRecord>;
  challenges: Map<string, ChallengeRecord>; // key=challenge
};

const globalFor = globalThis as typeof globalThis & { __givoraAuthStore?: Store };
const store: Store = (globalFor.__givoraAuthStore ??= {
  usersById: new Map(),
  userIdByEmail: new Map(),
  sessionsById: new Map(),
  otpByEmail: new Map(),
  challenges: new Map(),
});

export function getUserByEmail(email: string) {
  const id = store.userIdByEmail.get(normalizeEmail(email));
  return id ? store.usersById.get(id) ?? null : null;
}

export function getUserById(id: string) {
  return store.usersById.get(id) ?? null;
}

export function createUser(input: { email: string; displayName?: string | null; role?: Role }) {
  const email = normalizeEmail(input.email);
  const existing = getUserByEmail(email);
  if (existing) return existing;
  const now = nowIso();
  const user: StoredUser = {
    id: makeId("usr"),
    email,
    displayName: input.displayName?.trim() || null,
    role: input.role ?? "donor",
    emailVerifiedAt: now,
    createdAt: now,
    updatedAt: now,
    passkeys: [],
  };
  store.usersById.set(user.id, user);
  store.userIdByEmail.set(email, user.id);
  return user;
}

export function upsertUserFromOtp(email: string) {
  const existing = getUserByEmail(email);
  if (existing) {
    if (!existing.emailVerifiedAt) {
      existing.emailVerifiedAt = nowIso();
      existing.updatedAt = existing.emailVerifiedAt;
    }
    return existing;
  }
  return createUser({ email, role: "donor" });
}

export function setUserRole(userId: string, role: Role) {
  const user = store.usersById.get(userId);
  if (!user) return null;
  user.role = role;
  user.updatedAt = nowIso();
  return user;
}

export function updateDisplayName(userId: string, displayName: string | null) {
  const user = store.usersById.get(userId);
  if (!user) return null;
  user.displayName = displayName?.trim() || null;
  user.updatedAt = nowIso();
  return user;
}

export function saveOtp(email: string, codeHash: string) {
  const record: OtpRecord = {
    email: normalizeEmail(email),
    codeHash,
    expiresAt: otpExpiresAt(),
    attempts: 0,
    createdAt: nowIso(),
    purpose: "sign-in",
  };
  store.otpByEmail.set(record.email, record);
  return record;
}

export function getOtp(email: string) {
  const record = store.otpByEmail.get(normalizeEmail(email));
  if (!record) return null;
  if (Date.parse(record.expiresAt) < Date.now()) {
    store.otpByEmail.delete(record.email);
    return null;
  }
  return record;
}

export function consumeOtp(email: string) {
  store.otpByEmail.delete(normalizeEmail(email));
}

export function bumpOtpAttempt(email: string) {
  const record = store.otpByEmail.get(normalizeEmail(email));
  if (!record) return null;
  record.attempts += 1;
  return record;
}

export function saveSession(session: Session) {
  store.sessionsById.set(session.token, session);
  return session;
}

export function getSessionById(id: string) {
  const session = store.sessionsById.get(id);
  if (!session) return null;
  if (Date.parse(session.expiresAt) < Date.now()) {
    store.sessionsById.delete(id);
    return null;
  }
  return session;
}

export function touchSession(id: string) {
  const session = getSessionById(id);
  if (!session) return null;
  session.lastSeenAt = nowIso();
  return session;
}

export function deleteSession(id: string) {
  store.sessionsById.delete(id);
}

export function listSessionsForUser(userId: string) {
  const now = Date.now();
  return Array.from(store.sessionsById.values()).filter((s) => s.userId === userId && Date.parse(s.expiresAt) > now);
}

export function createSessionRecord(input: { token: string; userId: string; expiresAt: string; ip?: string; userAgent?: string }) {
  const now = nowIso();
  return saveSession({
    token: input.token,
    userId: input.userId,
    createdAt: now,
    expiresAt: input.expiresAt,
    lastSeenAt: now,
    ip: input.ip,
    userAgent: input.userAgent?.slice(0, 200),
  });
}

export function saveChallenge(record: ChallengeRecord) {
  store.challenges.set(record.challenge, record);
}

export function getChallenge(challenge: string) {
  const record = store.challenges.get(challenge);
  if (!record) return null;
  if (Date.parse(record.expiresAt) < Date.now()) {
    store.challenges.delete(challenge);
    return null;
  }
  return record;
}

export function consumeChallenge(challenge: string) {
  store.challenges.delete(challenge);
}

export function addPasskey(userId: string, passkey: StoredPasskey) {
  const user = store.usersById.get(userId);
  if (!user) return null;
  const existing = user.passkeys.find((p) => p.id === passkey.id);
  if (!existing) user.passkeys.push(passkey);
  user.updatedAt = nowIso();
  return passkey;
}

export function getPasskeyById(userId: string, credentialId: string) {
  const user = store.usersById.get(userId);
  return user?.passkeys.find((p) => p.id === credentialId) ?? null;
}

export function getUserByPasskeyId(credentialId: string) {
  for (const user of store.usersById.values()) {
    const passkey = user.passkeys.find((p) => p.id === credentialId);
    if (passkey) return { user, passkey };
  }
  return null;
}

export function updatePasskeyCounter(userId: string, credentialId: string, counter: number) {
  const passkey = getPasskeyById(userId, credentialId);
  if (!passkey) return null;
  passkey.counter = counter;
  passkey.lastUsedAt = nowIso();
  return passkey;
}

export function publicUser(user: StoredUser) {
  const { passkeys, ...safe } = user;
  return { ...safe, passkeyCount: passkeys.length };
}
