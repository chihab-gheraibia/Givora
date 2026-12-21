import "server-only";

import { fail } from "@/lib/api/envelope";
import {
  clearSessionCookie,
  readSessionCookie,
  setSessionCookie,
  signSession,
  verifySessionToken,
  type Role,
} from "@/lib/auth";
import {
  createSessionRecord,
  deleteSession,
  getSessionById,
  getUserById,
  touchSession,
} from "@/lib/server/auth-store";

export type AuthContext = {
  sessionId: string;
  user: NonNullable<ReturnType<typeof getUserById>>;
};

export async function getAuth() : Promise<AuthContext | null> {
  const token = await readSessionCookie();
  if (!token) return null;
  const payload = await verifySessionToken(token);
  if (!payload) return null;
  const session = getSessionById(payload.sid);
  if (!session) return null;
  const user = getUserById(session.userId);
  if (!user) {
    deleteSession(payload.sid);
    return null;
  }
  touchSession(payload.sid);
  return { sessionId: payload.sid, user };
}

export async function requireAuth(requestId: string) {
  const auth = await getAuth();
  if (!auth) return { ok: false as const, response: fail(requestId, "UNAUTHORIZED", "Sign in to continue.") };
  return { ok: true as const, auth };
}

export function requireRole(auth: AuthContext, requestId: string, roles: Role[]) {
  if (!roles.includes(auth.user.role)) {
    return { ok: false as const, response: fail(requestId, "FORBIDDEN", "You do not have access to this action.") };
  }
  return { ok: true as const };
}

export async function establishSession(user: { id: string; role: Role }, meta?: { ip?: string; userAgent?: string }) {
  const { token, expiresAt } = await signSession({ sid: crypto.randomUUID(), uid: user.id, role: user.role });
  // Store by sid (JWT subject) - extract from token by re-verifying
  const payload = await verifySessionToken(token);
  const sid = payload?.sid ?? crypto.randomUUID();
  createSessionRecord({ token: sid, userId: user.id, expiresAt: expiresAt.toISOString(), ip: meta?.ip, userAgent: meta?.userAgent });
  await setSessionCookie(token, expiresAt);
  return { token, expiresAt, sid };
}

export async function endSession() {
  const token = await readSessionCookie();
  if (token) {
    const payload = await verifySessionToken(token);
    if (payload) deleteSession(payload.sid);
  }
  await clearSessionCookie();
}

export function authMeta(request: Request) {
  return {
    ip: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local",
    userAgent: request.headers.get("user-agent") || undefined,
  };
}
