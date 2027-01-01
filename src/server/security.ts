import crypto from 'node:crypto';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import { hashToken } from './crypto';
import { sqliteDb } from './database';

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  return EPHEMERAL_FALLBACK_SECRET;
}

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: 'member' | 'admin';
  sid: string;
  mfaVerified: boolean;
  exp: number;
  iat: number;
}

export function signAccessToken(
  userId: string,
  email: string,
  ttlSeconds = 900,
  options?: { role?: 'member' | 'admin'; sid?: string; mfaVerified?: boolean },
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: AccessTokenPayload = {
    sub: userId,
    email,
    role: options?.role === 'admin' ? 'admin' : 'member',
    sid: options?.sid || `sid-${crypto.randomUUID()}`,
    mfaVerified: options?.mfaVerified ?? false,
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAccessToken(token: string): AccessTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AccessTokenPayload;
    if (!parsed.sub || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function extractSubnetPrefix(rawIp: string): string {
  const cleanIp = rawIp.replace(/^::ffff:/, '').trim();
  if (cleanIp.includes('.')) {
    const parts = cleanIp.split('.');
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.0/24`;
    }
  }
  if (cleanIp.includes(':')) {
    const parts = cleanIp.split(':').slice(0, 3);
    return `${parts.join(':')}::/48`;
  }
  return 'unknown/0';
}

export function getClientContext(req: Request): {
  ip: string;
  ipHash: string;
  subnetHash: string;
  deviceHash: string;
  userAgentSummary: string;
  isAndroidClient: boolean;
} {
  const ip = (req.ip || req.socket.remoteAddress || 'unknown').trim();
  const subnet = extractSubnetPrefix(ip);
  const rawUa = String(req.headers['user-agent'] || 'Unknown').slice(0, 180);
  const deviceId = String(req.headers['x-device-id'] || '').slice(0, 120);
  const clientType = String(req.headers['x-client-type'] || '').toLowerCase();

  return {
    ip,
    ipHash: hashToken(ip),
    subnetHash: hashToken(subnet),
    deviceHash: hashToken(`${deviceId}:${rawUa}`),
    userAgentSummary: rawUa.replace(/[\r\n]/g, ' ').slice(0, 80),
    isAndroidClient: clientType === 'android',
  };
}

export function isRequestSecure(req: Request): boolean {
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;
  const forwardedProto = req.headers['x-forwarded-proto'];
  if (typeof forwardedProto === 'string' && forwardedProto.split(',')[0].trim() === 'https') {
    return true;
  }
  return req.secure;
}

export function issueCsrfToken(req: Request, res: Response): string {
  const csrfToken = crypto.randomBytes(24).toString('base64url');
  const secure = isRequestSecure(req);
  const attrs = [
    `prenovia_csrf=${encodeURIComponent(csrfToken)}`,
    'Path=/',
    `Max-Age=${24 * 60 * 60}`,
    secure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (secure) {
    attrs.push('Secure', 'Partitioned');
  }
  const existing = res.getHeader('Set-Cookie');
  const prevList = Array.isArray(existing)
    ? existing.map(String)
    : existing
      ? [String(existing)]
      : [];
  res.setHeader('Set-Cookie', [...prevList, attrs.join('; ')]);
  return csrfToken;
}

export function setAuthCookies(
  req: Request,
  res: Response,
  accessToken: string,
  refreshToken: string,
  maxRefreshSeconds = 7 * 24 * 60 * 60,
): void {
  const secure = isRequestSecure(req);
  const accessAttrs = [
    `prenovia_access=${encodeURIComponent(accessToken)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${15 * 60}`,
    secure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  const refreshAttrs = [
    `prenovia_refresh=${encodeURIComponent(refreshToken)}`,
    'Path=/api/v1/auth',
    'HttpOnly',
    `Max-Age=${maxRefreshSeconds}`,
    secure ? 'SameSite=None' : 'SameSite=Lax',
  ];

  if (secure) {
    accessAttrs.push('Secure', 'Partitioned');
    refreshAttrs.push('Secure', 'Partitioned');
  }

  const csrfToken = crypto.randomBytes(24).toString('base64url');
  const csrfAttrs = [
    `prenovia_csrf=${encodeURIComponent(csrfToken)}`,
    'Path=/',
    `Max-Age=${maxRefreshSeconds}`,
    secure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (secure) {
    csrfAttrs.push('Secure', 'Partitioned');
  }

  res.setHeader('Set-Cookie', [
    accessAttrs.join('; '),
    refreshAttrs.join('; '),
    csrfAttrs.join('; '),
  ]);
}

export function clearAuthCookies(req: Request, res: Response): void {
  const secure = isRequestSecure(req);
  const httpOnlySuffix = secure
    ? 'HttpOnly; SameSite=None; Secure; Partitioned; Max-Age=0'
    : 'HttpOnly; SameSite=Lax; Max-Age=0';
  const csrfSuffix = secure
    ? 'SameSite=None; Secure; Partitioned; Max-Age=0'
    : 'SameSite=Lax; Max-Age=0';
  res.setHeader('Set-Cookie', [
    `prenovia_access=; Path=/; ${httpOnlySuffix}`,
    `prenovia_refresh=; Path=/api/v1/auth; ${httpOnlySuffix}`,
    `prenovia_csrf=; Path=/; ${csrfSuffix}`,
  ]);
}

export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('X-Download-Options', 'noopen');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

  const connectSrc =
    process.env.NODE_ENV !== 'production'
      ? "connect-src 'self' https: http: ws: wss:"
      : "connect-src 'self' https:";

  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob:",
      connectSrc,
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "trusted-types prenovia-dompurify default",
    ].join('; '),
  );

  if (isRequestSecure(req)) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  next();
}

function getAllowedHostSet(req: Request): Set<string> {
  const allowedHosts = new Set<string>();
  const forwardedHost = req.headers['x-forwarded-host'];
  const hostHeader = typeof forwardedHost === 'string' ? forwardedHost : req.headers.host;
  if (hostHeader) {
    allowedHosts.add(hostHeader.split(',')[0].trim());
  }
  if (process.env.CLIENT_ORIGIN) {
    try {
      allowedHosts.add(new URL(process.env.CLIENT_ORIGIN).host);
    } catch {
      // Ignore malformed env
    }
  }
  if (process.env.APP_URL) {
    try {
      allowedHosts.add(new URL(process.env.APP_URL).host);
    } catch {
      // Ignore malformed env
    }
  }
  return allowedHosts;
}

export function csrfProtectionMiddleware(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }

  const ctx = getClientContext(req);
  const authHeader = String(req.headers.authorization || '');
  const usesBearerAuth = authHeader.startsWith('Bearer ');
  const hasSessionCookie = Boolean(req.cookies?.prenovia_access || req.cookies?.prenovia_refresh);

  // Android native / Bearer token API calls are immune to ambient cookie CSRF, but still require strict header or JSON content-type checks
  const requestedWith = req.headers['x-requested-with'];
  if (!usesBearerAuth && requestedWith !== 'XMLHttpRequest') {
    sqliteDb.logSecurityEvent({
      eventType: 'CSRF_REJECTED',
      severity: 'high',
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
      details: { reason: 'missing_x_requested_with' },
      alertTriggered: true,
    });
    res.status(403).json({
      success: false,
      message: 'Permintaan ditolak oleh perlindungan CSRF.',
      data: null,
    });
    return;
  }

  // Verify double-submit CSRF token whenever a cookie-authenticated session is active (or CSRF cookie exists)
  const csrfCookie = req.cookies?.prenovia_csrf;
  const csrfHeader = req.headers['x-csrf-token'];
  if (hasSessionCookie && csrfCookie) {
    if (
      typeof csrfHeader !== 'string' ||
      csrfHeader.length !== csrfCookie.length ||
      !crypto.timingSafeEqual(Buffer.from(csrfHeader, 'utf8'), Buffer.from(csrfCookie, 'utf8'))
    ) {
      sqliteDb.logSecurityEvent({
        eventType: 'CSRF_REJECTED',
        severity: 'high',
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
        details: { reason: 'csrf_token_mismatch' },
        alertTriggered: true,
      });
      res.status(403).json({
        success: false,
        message: 'Token verifikasi CSRF tidak valid atau hilang.',
        data: null,
      });
      return;
    }
  }

  const allowedHosts = getAllowedHostSet(req);
  const origin = req.headers.origin;
  const referer = req.headers.referer;

  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (allowedHosts.size > 0 && !allowedHosts.has(originHost)) {
        sqliteDb.logSecurityEvent({
          eventType: 'CSRF_REJECTED',
          severity: 'high',
          ipHash: ctx.ipHash,
          subnetHash: ctx.subnetHash,
          deviceHash: ctx.deviceHash,
          route: req.originalUrl,
          details: { reason: 'disallowed_origin' },
          alertTriggered: true,
        });
        res.status(403).json({
          success: false,
          message: 'Origin permintaan tidak diizinkan.',
          data: null,
        });
        return;
      }
    } catch {
      res.status(403).json({
        success: false,
        message: 'Header Origin tidak valid.',
        data: null,
      });
      return;
    }
  } else if (referer) {
    try {
      const refHost = new URL(referer).host;
      if (allowedHosts.size > 0 && !allowedHosts.has(refHost)) {
        res.status(403).json({
          success: false,
          message: 'Referer permintaan tidak diizinkan.',
          data: null,
        });
        return;
      }
    } catch {
      res.status(403).json({
        success: false,
        message: 'Header Referer tidak valid.',
        data: null,
      });
      return;
    }
  }

  next();
}

export function requireJsonContentType(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }
  const hasBody =
    req.headers['content-length'] !== undefined &&
    Number(req.headers['content-length']) > 0;
  if (!hasBody && (!req.body || Object.keys(req.body as Record<string, unknown>).length === 0)) {
    next();
    return;
  }
  const contentType = String(req.headers['content-type'] || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    res.status(415).json({
      success: false,
      message: 'Content-Type harus application/json.',
      data: null,
    });
    return;
  }
  next();
}

// Multi-dimension Distributed Rate Limiter (SQLite-shared + optional Upstash Redis REST)
async function consumeDistributedBucket(
  bucketKey: string,
  maxRequests: number,
  windowMs: number,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const storeMode = (process.env.RATE_LIMIT_STORE || 'sqlite').toLowerCase();
  const redisUrl = process.env.REDIS_REST_URL?.trim();
  const redisToken = process.env.REDIS_REST_TOKEN?.trim();

  if (storeMode === 'upstash_rest' && redisUrl && redisToken) {
    try {
      const ttlSeconds = Math.max(1, Math.ceil(windowMs / 1000));
      const resp = await fetch(`${redisUrl.replace(/\/+$/, '')}/incr/${encodeURIComponent(bucketKey)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${redisToken}` },
      });
      if (resp.ok) {
        const json = (await resp.json()) as { result?: number };
        const count = Number(json.result || 1);
        if (count === 1) {
          void fetch(`${redisUrl.replace(/\/+$/, '')}/expire/${encodeURIComponent(bucketKey)}/${ttlSeconds}`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${redisToken}` },
          });
        }
        if (count > maxRequests) {
          return { allowed: false, retryAfterSeconds: ttlSeconds };
        }
        return { allowed: true, retryAfterSeconds: 0 };
      }
    } catch {
      // Fail-safe fallback to SQLite shared bucket
    }
  }

  const res = sqliteDb.consumeRateLimit(bucketKey, maxRequests, windowMs);
  return { allowed: res.allowed, retryAfterSeconds: res.retryAfterSeconds };
}

export function createRateLimiter(
  maxRequests: number,
  windowMs: number,
  options?: { scopeName?: string; accountAware?: boolean },
) {
  const scope = options?.scopeName || 'api';
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const ctx = getClientContext(req);
    const keys: { key: string; limit: number }[] = [
      { key: `rl:${scope}:ip:${ctx.ipHash}`, limit: maxRequests },
      { key: `rl:${scope}:sub:${ctx.subnetHash}`, limit: maxRequests * 3 },
      { key: `rl:${scope}:dev:${ctx.deviceHash}`, limit: maxRequests * 2 },
    ];

    if (options?.accountAware && req.body && typeof req.body === 'object' && 'email' in req.body) {
      const rawEmail = String((req.body as { email?: unknown }).email || '').trim().toLowerCase();
      if (rawEmail) {
        keys.push({ key: `rl:${scope}:acct:${hashToken(rawEmail)}`, limit: maxRequests });
      }
    }

    for (const item of keys) {
      const result = await consumeDistributedBucket(item.key, item.limit, windowMs);
      if (!result.allowed) {
        sqliteDb.logSecurityEvent({
          eventType: 'RATE_LIMIT_EXCEEDED',
          severity: 'medium',
          ipHash: ctx.ipHash,
          subnetHash: ctx.subnetHash,
          deviceHash: ctx.deviceHash,
          route: req.originalUrl,
          details: { scope },
          alertTriggered: true,
        });
        res.setHeader('Retry-After', String(result.retryAfterSeconds));
        res.status(429).json({
          success: false,
          message: 'Terlalu banyak permintaan. Silakan tunggu beberapa saat sebelum mencoba lagi.',
          data: { retryAfterSeconds: result.retryAfterSeconds },
        });
        return;
      }
    }

    next();
  };
}

// Signed Adaptive Human Verification Challenge (single-use HMAC token)
const usedChallenges = new Map<string, number>();

export function issueAdaptiveChallenge(req: Request, action: string): {
  challengeToken: string;
  promptId: string;
  promptEn: string;
  expiresInSeconds: number;
} {
  const ctx = getClientContext(req);
  const a = crypto.randomInt(2, 12);
  const b = crypto.randomInt(2, 12);
  const answer = String(a + b);
  const nonce = crypto.randomBytes(8).toString('hex');
  const exp = Math.floor(Date.now() / 1000) + 300;
  const payload = {
    nonce,
    action,
    ipHash: ctx.ipHash,
    ansHash: hashToken(`${nonce}:${answer}`),
    exp,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  return {
    challengeToken: `${encoded}.${sig}`,
    promptId: `Verifikasi keamanan: berapa hasil ${a} + ${b}?`,
    promptEn: `Security check: what is ${a} + ${b}?`,
    expiresInSeconds: 300,
  };
}

export function verifyAdaptiveChallenge(
  req: Request,
  action: string,
  challengeToken: string | undefined,
  challengeAnswer: string | undefined,
): boolean {
  if (!challengeToken || !challengeAnswer) return false;
  const parts = challengeToken.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      nonce: string;
      action: string;
      ipHash: string;
      ansHash: string;
      exp: number;
    };
    const nowSec = Math.floor(Date.now() / 1000);
    if (!parsed.nonce || parsed.exp < nowSec || parsed.action !== action) {
      return false;
    }

    // Prune expired single-use nonces
    for (const [k, expTime] of usedChallenges.entries()) {
      if (expTime < nowSec) usedChallenges.delete(k);
    }
    if (usedChallenges.has(parsed.nonce)) {
      return false;
    }

    const ctx = getClientContext(req);
    if (parsed.ipHash !== ctx.ipHash) {
      return false;
    }

    const actualAnsHash = hashToken(`${parsed.nonce}:${challengeAnswer.trim()}`);
    const match = crypto.timingSafeEqual(
      Buffer.from(actualAnsHash, 'utf8'),
      Buffer.from(parsed.ansHash, 'utf8'),
    );
    if (match) {
      usedChallenges.set(parsed.nonce, parsed.exp);
    }
    return match;
  } catch {
    return false;
  }
}

// SSRF Protection Helper for external URL fetches
function isPrivateIpv4(hostname: string): boolean {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(hostname);
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  if (a === 10) return true;
  if (a === 127) return true;
  if (a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

export function assertSafeExternalUrl(rawUrl: string, allowedHosts: string[] = []): URL {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:') {
    throw new Error('Hanya URL HTTPS yang diizinkan.');
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    isPrivateIpv4(host)
  ) {
    throw new Error('Tujuan URL internal atau loopback diblokir oleh kebijakan SSRF.');
  }
  if (allowedHosts.length > 0 && !allowedHosts.includes(host)) {
    throw new Error('Host URL berada di luar daftar allowlist.');
  }
  return parsed;
}

export function assertSafeFilePath(baseDir: string, requestedRelative: string): string {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, requestedRelative);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Akses jalur file di luar direktori yang diizinkan ditolak.');
  }
  return resolvedTarget;
}

// Payload inspection for XSS / SQLi intrusion telemetry (never alters/evaluates code)
export function detectAttackIndicators(req: Request): void {
  if (!req.body || typeof req.body !== 'object') return;
  const ctx = getClientContext(req);
  const serialized = JSON.stringify(req.body);
  const sqliPattern = /('(\s|%20)*(or|union|select|drop|delete|insert)\b|--\s|;\s*drop\s+table)/i;
  const xssPattern = /(<\s*script\b|javascript\s*:|\bonerror\s*=|\bonload\s*=)/i;

  if (sqliPattern.test(serialized)) {
    sqliteDb.logSecurityEvent({
      eventType: 'SQLI_PATTERN_DETECTED',
      severity: 'high',
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
      details: { blockedByParameterizedSql: true },
      alertTriggered: true,
    });
  }
  if (xssPattern.test(serialized)) {
    sqliteDb.logSecurityEvent({
      eventType: 'XSS_ATTEMPT_BLOCKED',
      severity: 'high',
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
      details: { sanitizedAtBoundary: true },
      alertTriggered: true,
    });
  }
}
