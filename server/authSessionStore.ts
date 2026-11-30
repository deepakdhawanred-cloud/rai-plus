import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import type {
  PersistedAuthSession,
  UserAccount,
  UserLoginHistoryEntry,
} from '../src/types';
import type { DatabaseState } from './seedData.ts';
import {
  SESSION_IDLE_TTL_MS,
  SESSION_MAX_TTL_MS,
  clearSessionCookie,
  parseCookieHeader,
  setSessionCookie,
} from './security.ts';

export const REFRESH_COOKIE_NAME = 'rai_refresh';
export const REFRESH_TOKEN_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14-day persistent refresh ceiling
const MAX_STORED_SESSIONS = 1500;
const MAX_LOGIN_HISTORY = 2000;

export function hashSessionSecret(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function isSecureRequest(req: Request): boolean {
  const fwdProto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  return Boolean(req.secure || fwdProto.split(',').some((p) => p.trim() === 'https'));
}

export function setRefreshCookie(res: Response, refreshToken: string, req: Request): void {
  const attrs = [
    `${REFRESH_COOKIE_NAME}=${encodeURIComponent(refreshToken)}`,
    'HttpOnly',
    'Path=/api/auth',
    'SameSite=Lax',
    `Max-Age=${Math.floor(REFRESH_TOKEN_TTL_MS / 1000)}`,
  ];
  if (isSecureRequest(req)) {
    attrs.push('Secure');
  }
  const existing = res.getHeader('Set-Cookie');
  const nextVal = attrs.join('; ');
  if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, nextVal]);
  } else if (typeof existing === 'string' && existing) {
    res.setHeader('Set-Cookie', [existing, nextVal]);
  } else {
    res.setHeader('Set-Cookie', nextVal);
  }
}

export function clearRefreshCookie(res: Response, req: Request): void {
  const attrs = [
    `${REFRESH_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/api/auth',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isSecureRequest(req)) {
    attrs.push('Secure');
  }
  const existing = res.getHeader('Set-Cookie');
  const nextVal = attrs.join('; ');
  if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, nextVal]);
  } else if (typeof existing === 'string' && existing) {
    res.setHeader('Set-Cookie', [existing, nextVal]);
  } else {
    res.setHeader('Set-Cookie', nextVal);
  }
}

export function extractRefreshToken(req: Request): string | undefined {
  const cookies = parseCookieHeader(req.headers.cookie);
  const raw = cookies[REFRESH_COOKIE_NAME];
  return raw && raw.length >= 16 ? raw : undefined;
}

export function ensureAuthCollections(db: DatabaseState): void {
  if (!Array.isArray(db.authSessions)) db.authSessions = [];
  if (!Array.isArray(db.userLoginHistory)) db.userLoginHistory = [];
}

export function recordLoginHistoryEvent(
  db: DatabaseState,
  params: {
    user: Pick<UserAccount, 'id' | 'username' | 'email' | 'name' | 'role' | 'schoolId'>;
    eventType: UserLoginHistoryEntry['eventType'];
    req?: Request;
    detail?: string;
  },
): UserLoginHistoryEntry {
  ensureAuthCollections(db);
  const entry: UserLoginHistoryEntry = {
    id: `lh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId: params.user.id,
    username: params.user.username,
    email: params.user.email,
    userName: params.user.name,
    role: params.user.role,
    schoolId: params.user.schoolId,
    eventType: params.eventType,
    timestamp: new Date().toISOString(),
    ipAddress: params.req?.ip || undefined,
    userAgent: typeof params.req?.headers['user-agent'] === 'string'
      ? params.req.headers['user-agent'].slice(0, 180)
      : undefined,
    detail: params.detail,
  };
  db.userLoginHistory!.unshift(entry);
  if (db.userLoginHistory!.length > MAX_LOGIN_HISTORY) {
    db.userLoginHistory = db.userLoginHistory!.slice(0, MAX_LOGIN_HISTORY);
  }
  return entry;
}

export function pruneExpiredSessions(db: DatabaseState, nowMs: number = Date.now()): boolean {
  ensureAuthCollections(db);
  const before = db.authSessions!.length;
  db.authSessions = db.authSessions!.filter((s) => {
    if (s.revokedAt) {
      // Keep revoked records briefly (24h) for reuse detection, then prune
      const revokedMs = Date.parse(s.revokedAt);
      return Number.isFinite(revokedMs) && nowMs - revokedMs < 24 * 60 * 60 * 1000;
    }
    return nowMs <= s.refreshExpiresAt;
  });
  if (db.authSessions.length > MAX_STORED_SESSIONS) {
    db.authSessions = db.authSessions.slice(0, MAX_STORED_SESSIONS);
  }
  return db.authSessions.length !== before;
}

export function issuePersistentSession(params: {
  db: DatabaseState;
  user: UserAccount;
  activeSchoolId: string | null;
  res: Response;
  req: Request;
}): { token: string; refreshToken: string; session: PersistedAuthSession } {
  const { db, user, activeSchoolId, res, req } = params;
  ensureAuthCollections(db);
  pruneExpiredSessions(db);

  const now = Date.now();
  const token = crypto.randomBytes(24).toString('hex');
  const refreshToken = crypto.randomBytes(32).toString('hex');

  const session: PersistedAuthSession = {
    id: `sess-${now}-${Math.random().toString(36).slice(2, 6)}`,
    tokenHash: hashSessionSecret(token),
    refreshTokenHash: hashSessionSecret(refreshToken),
    userId: user.id,
    activeSchoolId,
    createdAt: now,
    lastSeenAt: now,
    expiresAt: now + SESSION_IDLE_TTL_MS,
    refreshExpiresAt: now + REFRESH_TOKEN_TTL_MS,
    revokedAt: null,
    ipAddress: req.ip || undefined,
    userAgent: typeof req.headers['user-agent'] === 'string'
      ? req.headers['user-agent'].slice(0, 180)
      : undefined,
  };

  db.authSessions!.unshift(session);
  user.lastLoginAt = new Date(now).toISOString();

  setSessionCookie(res, token, req);
  setRefreshCookie(res, refreshToken, req);

  return { token, refreshToken, session };
}

export function findActiveSessionByAccessToken(
  db: DatabaseState,
  rawToken: string,
  nowMs: number = Date.now(),
): PersistedAuthSession | null {
  ensureAuthCollections(db);
  const hash = hashSessionSecret(rawToken);
  const sess = db.authSessions!.find((s) => s.tokenHash === hash);
  if (!sess) return null;
  if (sess.revokedAt) return null;
  if (nowMs > sess.expiresAt || nowMs - sess.createdAt > SESSION_MAX_TTL_MS) {
    return null;
  }
  return sess;
}

export function rotatePersistentSession(params: {
  db: DatabaseState;
  rawRefreshToken: string;
  res: Response;
  req: Request;
  nowMs?: number;
}): {
  ok: true;
  token: string;
  refreshToken: string;
  session: PersistedAuthSession;
  user: UserAccount;
} | { ok: false; reason: string; status: number } {
  const { db, rawRefreshToken, res, req } = params;
  const now = params.nowMs ?? Date.now();
  ensureAuthCollections(db);
  const refreshHash = hashSessionSecret(rawRefreshToken);
  const existing = db.authSessions!.find((s) => s.refreshTokenHash === refreshHash);

  if (!existing) {
    clearSessionCookie(res, req);
    clearRefreshCookie(res, req);
    return { ok: false, reason: 'Refresh session not found. Please sign in again.', status: 401 };
  }
  if (existing.revokedAt) {
    clearSessionCookie(res, req);
    clearRefreshCookie(res, req);
    return {
      ok: false,
      reason: existing.revokeReason || 'Your session was revoked. Please sign in again.',
      status: 401,
    };
  }
  if (now > existing.refreshExpiresAt) {
    existing.revokedAt = new Date(now).toISOString();
    existing.revokeReason = 'Refresh token expired';
    clearSessionCookie(res, req);
    clearRefreshCookie(res, req);
    return { ok: false, reason: 'Session expired. Please sign in again.', status: 401 };
  }

  const user = db.users.find((u) => u.id === existing.userId);
  if (!user) {
    existing.revokedAt = new Date(now).toISOString();
    clearSessionCookie(res, req);
    clearRefreshCookie(res, req);
    return { ok: false, reason: 'Account no longer exists.', status: 401 };
  }

  if (user.accountStatus === 'Inactive' || user.accountStatus === 'Suspended') {
    revokeAllUserSessions(db, user.id, 'system', `Account is ${user.accountStatus}`);
    clearSessionCookie(res, req);
    clearRefreshCookie(res, req);
    return {
      ok: false,
      reason: `Your account is currently ${user.accountStatus.toLowerCase()}. Contact your administrator.`,
      status: 403,
    };
  }

  // Rotate both access and refresh tokens cleanly
  const newToken = crypto.randomBytes(24).toString('hex');
  const newRefreshToken = crypto.randomBytes(32).toString('hex');
  existing.tokenHash = hashSessionSecret(newToken);
  existing.refreshTokenHash = hashSessionSecret(newRefreshToken);
  existing.createdAt = now;
  existing.lastSeenAt = now;
  existing.expiresAt = now + SESSION_IDLE_TTL_MS;
  // Preserve absolute refresh ceiling (sliding only within remaining window)
  existing.refreshExpiresAt = Math.max(existing.refreshExpiresAt, now + SESSION_MAX_TTL_MS);

  setSessionCookie(res, newToken, req);
  setRefreshCookie(res, newRefreshToken, req);

  return { ok: true, token: newToken, refreshToken: newRefreshToken, session: existing, user };
}

export function revokeSingleSessionByToken(
  db: DatabaseState,
  rawToken: string | undefined,
  rawRefreshToken: string | undefined,
  actorName: string,
  reason: string,
): boolean {
  ensureAuthCollections(db);
  const tokenHash = rawToken ? hashSessionSecret(rawToken) : null;
  const refreshHash = rawRefreshToken ? hashSessionSecret(rawRefreshToken) : null;
  let changed = false;
  const nowIso = new Date().toISOString();
  for (const s of db.authSessions!) {
    if (!s.revokedAt && ((tokenHash && s.tokenHash === tokenHash) || (refreshHash && s.refreshTokenHash === refreshHash))) {
      s.revokedAt = nowIso;
      s.revokedBy = actorName;
      s.revokeReason = reason;
      changed = true;
    }
  }
  return changed;
}

export function revokeAllUserSessions(
  db: DatabaseState,
  userId: string,
  actorName: string,
  reason: string,
): number {
  ensureAuthCollections(db);
  let count = 0;
  const nowIso = new Date().toISOString();
  for (const s of db.authSessions!) {
    if (s.userId === userId && !s.revokedAt) {
      s.revokedAt = nowIso;
      s.revokedBy = actorName;
      s.revokeReason = reason;
      count += 1;
    }
  }
  return count;
}

export function countActiveSessionsForUser(
  db: DatabaseState,
  userId: string,
  nowMs: number = Date.now(),
): number {
  ensureAuthCollections(db);
  return db.authSessions!.filter(
    (s) => s.userId === userId && !s.revokedAt && nowMs <= s.refreshExpiresAt,
  ).length;
}
