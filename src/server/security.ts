import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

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
  exp: number;
}

export function signAccessToken(userId: string, email: string, ttlSeconds = 900): string {
  const payload: AccessTokenPayload = {
    sub: userId,
    email,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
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

export function isRequestSecure(req: Request): boolean {
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;
  const forwardedProto = req.headers['x-forwarded-proto'];
  if (typeof forwardedProto === 'string' && forwardedProto.split(',')[0].trim() === 'https') {
    return true;
  }
  return req.secure;
}

export function setAuthCookies(
  req: Request,
  res: Response,
  accessToken: string,
  refreshToken: string,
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
    `Max-Age=${7 * 24 * 60 * 60}`,
    secure ? 'SameSite=None' : 'SameSite=Lax',
  ];

  if (secure) {
    accessAttrs.push('Secure', 'Partitioned');
    refreshAttrs.push('Secure', 'Partitioned');
  }

  res.setHeader('Set-Cookie', [accessAttrs.join('; '), refreshAttrs.join('; ')]);
}

export function clearAuthCookies(req: Request, res: Response): void {
  const secure = isRequestSecure(req);
  const baseSuffix = secure
    ? 'HttpOnly; SameSite=None; Secure; Partitioned; Max-Age=0'
    : 'HttpOnly; SameSite=Lax; Max-Age=0';
  res.setHeader('Set-Cookie', [
    `prenovia_access=; Path=/; ${baseSuffix}`,
    `prenovia_refresh=; Path=/api/v1/auth; ${baseSuffix}`,
  ]);
}

export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  const connectSrc =
    process.env.NODE_ENV !== 'production'
      ? "connect-src 'self' https: http: ws: wss:"
      : "connect-src 'self' https: http:";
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
    ].join('; '),
  );

  if (isRequestSecure(req)) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

export function csrfProtectionMiddleware(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }

  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith !== 'XMLHttpRequest') {
    res.status(403).json({
      success: false,
      message: 'Permintaan ditolak oleh perlindungan CSRF.',
      data: null,
    });
    return;
  }

  const origin = req.headers.origin;
  if (origin) {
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
        // Ignore invalid CLIENT_ORIGIN format
      }
    }
    if (process.env.APP_URL) {
      try {
        allowedHosts.add(new URL(process.env.APP_URL).host);
      } catch {
        // Ignore invalid APP_URL format
      }
    }
    try {
      const originHost = new URL(origin).host;
      if (allowedHosts.size > 0 && !allowedHosts.has(originHost)) {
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
  }

  next();
}

interface RateBucket {
  count: number;
  resetAt: number;
}

export function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, RateBucket>();
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${ip}:${req.baseUrl}`;
    const now = Date.now();
    const current = buckets.get(key);

    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (current.count >= maxRequests) {
      const retryAfter = Math.ceil((current.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfter));
      res.status(429).json({
        success: false,
        message: 'Terlalu banyak permintaan. Silakan tunggu beberapa saat sebelum mencoba lagi.',
        data: null,
      });
      return;
    }

    current.count += 1;
    next();
  };
}
