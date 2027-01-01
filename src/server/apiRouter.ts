import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { sanitizePlainText } from '../utils/healthCalculators';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../utils/passwordPolicy';
import { validateServerPassword } from './breachedPasswords';
import {
  buildOtpAuthUri,
  decryptSensitiveData,
  encryptSensitiveData,
  generateRecoveryCodes,
  generateTotpSecret,
  hashPasswordArgon2id,
  hashToken,
  verifyPasswordHash,
  verifyTotpCode,
} from './crypto';
import { sqliteDb, toPublicUser, type HealthSyncRecord, type StoredUserRow } from './database';
import {
  clearAuthCookies,
  createRateLimiter,
  csrfProtectionMiddleware,
  detectAttackIndicators,
  getClientContext,
  issueAdaptiveChallenge,
  issueCsrfToken,
  setAuthCookies,
  signAccessToken,
  verifyAccessToken,
  verifyAdaptiveChallenge,
  type AccessTokenPayload,
} from './security';

interface AuthenticatedRequest extends Request {
  auth?: AccessTokenPayload;
  authUser?: StoredUserRow;
}

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(80),
  email: z.string().trim().email('Format email tidak valid').max(120),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Kata sandi minimal ${PASSWORD_MIN_LENGTH} karakter`)
    .max(PASSWORD_MAX_LENGTH, `Kata sandi maksimal ${PASSWORD_MAX_LENGTH} karakter`),
  journeyStage: z.enum(['fertility', 'planning', 'pregnant', 'postpartum']).default('planning'),
  acceptTerms: z.literal(true, {
    error: 'Anda harus menyetujui Kebijakan Privasi dan Syarat Ketentuan.',
  }),
  website: z.string().max(100).optional().default(''),
  challengeToken: z.string().max(512).optional(),
  challengeAnswer: z.string().max(32).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid').max(120),
  password: z.string().min(1, 'Kata sandi wajib diisi').max(PASSWORD_MAX_LENGTH),
  rememberSession: z.boolean().optional().default(false),
  website: z.string().max(100).optional().default(''),
  challengeToken: z.string().max(512).optional(),
  challengeAnswer: z.string().max(32).optional(),
});

const mfaVerifyLoginSchema = z.object({
  mfaTicket: z.string().min(10).max(512),
  code: z.string().trim().min(6, 'Kode MFA minimal 6 karakter').max(24),
  rememberSession: z.boolean().optional().default(false),
});

const verifyEmailSchema = z.object({
  email: z.string().trim().email('Format email tidak valid').max(120),
  code: z.string().trim().min(6, 'Kode verifikasi minimal 6 karakter').max(32),
});

const resendOtpSchema = z.object({
  email: z.string().trim().email('Format email tidak valid').max(120),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Format email tidak valid').max(120),
  website: z.string().max(100).optional().default(''),
  challengeToken: z.string().max(512).optional(),
  challengeAnswer: z.string().max(32).optional(),
});

const resetPasswordSchema = z.object({
  email: z.string().trim().email('Format email tidak valid').max(120),
  token: z.string().trim().min(12, 'Token reset tidak valid').max(128),
  newPassword: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Kata sandi baru minimal ${PASSWORD_MIN_LENGTH} karakter`)
    .max(PASSWORD_MAX_LENGTH, `Kata sandi maksimal ${PASSWORD_MAX_LENGTH} karakter`),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Kata sandi saat ini wajib diisi').max(PASSWORD_MAX_LENGTH),
  newPassword: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Kata sandi baru minimal ${PASSWORD_MIN_LENGTH} karakter`)
    .max(PASSWORD_MAX_LENGTH),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(80).optional(),
  journeyStage: z.enum(['fertility', 'planning', 'pregnant', 'postpartum']).optional(),
});

const syncPushSchema = z.object({
  records: z
    .array(
      z.object({
        id: z
          .string()
          .trim()
          .regex(/^[a-zA-Z0-9_-]{4,64}$/, 'ID catatan tidak valid'),
        recordType: z.enum(['fertility_cycle', 'pregnancy_log', 'birth_checklist', 'daily_notes']),
        data: z.record(z.string().max(64), z.union([z.string().max(600), z.number(), z.boolean(), z.null()])),
      }),
    )
    .min(1)
    .max(25),
});

const mfaCodeSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, 'Kode TOTP harus 6 digit angka'),
});

const adminBootstrapSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
  passcode: z.string().max(128).optional().default(''),
});

const createPostSchema = z.object({
  topic: z.enum(['Cerita Kehamilan', 'Pengalaman Promil', 'Diskusi Edukatif']),
  stageLabel: z.string().trim().min(3).max(50),
  title: z.string().trim().min(8, 'Judul minimal 8 karakter').max(120),
  content: z.string().trim().min(20, 'Cerita minimal 20 karakter').max(1500),
});

const reportPostSchema = z.object({
  reason: z.enum([
    'Data Kesehatan Pribadi',
    'Klaim Medis Menyesatkan',
    'Spam atau Promosi',
    'Bahasa Tidak Pantas',
  ]),
  details: z.string().trim().max(400).optional().default(''),
});

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(80),
  email: z.string().trim().email('Format email tidak valid').max(120),
  subject: z.string().trim().min(4, 'Subjek minimal 4 karakter').max(120),
  message: z.string().trim().min(12, 'Pesan minimal 12 karakter').max(2000),
  website: z.string().max(100).optional().default(''),
});

function formatZodError(err: z.ZodError): string {
  return err.issues[0]?.message || 'Data yang dikirimkan tidak valid.';
}

function getEnvNumber(name: string, fallback: number): number {
  const val = Number(process.env[name]);
  return Number.isFinite(val) && val > 0 ? val : fallback;
}

function allowDemoCodes(): boolean {
  return process.env.NODE_ENV !== 'production' && process.env.ALLOW_DEMO_VERIFICATION !== 'never';
}

function getSessionDurations(rememberSession: boolean): {
  idleMs: number;
  absoluteSeconds: number;
} {
  const idleMinutes = getEnvNumber('SESSION_IDLE_MINUTES', 30);
  const maxHours = rememberSession
    ? getEnvNumber('SESSION_REMEMBER_HOURS', 24 * 30)
    : getEnvNumber('SESSION_MAX_HOURS', 24 * 7);
  return {
    idleMs: idleMinutes * 60 * 1000,
    absoluteSeconds: maxHours * 60 * 60,
  };
}

function extractAccessToken(req: Request): string | null {
  const authHeader = String(req.headers.authorization || '');
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieToken = req.cookies?.prenovia_access;
  return cookieToken ? String(cookieToken) : null;
}

function issueUserSession(
  req: Request,
  res: Response,
  user: StoredUserRow,
  options?: {
    rememberSession?: boolean;
    mfaVerified?: boolean;
    tokenFamilyId?: string;
  },
): { accessToken: string; refreshToken: string; sessionId: string } {
  const ctx = getClientContext(req);
  const rememberSession = options?.rememberSession ?? false;
  const { idleMs, absoluteSeconds } = getSessionDurations(rememberSession);

  const sessionId = `sess-${crypto.randomUUID()}`;
  const tokenFamilyId = options?.tokenFamilyId || `fam-${crypto.randomUUID()}`;
  const rawRefresh = crypto.randomBytes(32).toString('hex');
  const now = Date.now();

  sqliteDb.createSession({
    id: sessionId,
    userId: user.id,
    tokenFamilyId,
    refreshTokenHash: hashToken(rawRefresh),
    idleExpiresAt: new Date(now + idleMs).toISOString(),
    absoluteExpiresAt: new Date(now + absoluteSeconds * 1000).toISOString(),
    rememberSession,
    ipHash: ctx.ipHash,
    deviceHash: ctx.deviceHash,
    userAgentSummary: ctx.userAgentSummary,
    createdAt: new Date(now).toISOString(),
    lastSeenAt: new Date(now).toISOString(),
  });

  const accessToken = signAccessToken(user.id, user.email, 15 * 60, {
    role: user.role,
    sid: sessionId,
    mfaVerified: options?.mfaVerified ?? !user.mfaEnabled,
  });

  if (!ctx.isAndroidClient) {
    setAuthCookies(req, res, accessToken, rawRefresh, absoluteSeconds);
  }

  return { accessToken, refreshToken: rawRefresh, sessionId };
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractAccessToken(req);
  const ctx = getClientContext(req);

  if (!token) {
    sqliteDb.logSecurityEvent({
      eventType: 'UNAUTHORIZED_ACCESS',
      severity: 'medium',
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
      details: { reason: 'missing_token' },
      alertTriggered: false,
    });
    res.status(401).json({ success: false, message: 'Silakan masuk terlebih dahulu.', data: null });
    return;
  }

  const decoded = verifyAccessToken(token);
  if (!decoded) {
    sqliteDb.logSecurityEvent({
      eventType: 'TOKEN_TAMPERING_OR_EXPIRED',
      severity: 'medium',
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
      details: { reason: 'invalid_access_token' },
      alertTriggered: false,
    });
    res.status(401).json({ success: false, message: 'Sesi tidak valid atau telah berakhir.', data: null });
    return;
  }

  const session = sqliteDb.findSessionById(decoded.sid);
  const nowMs = Date.now();
  if (
    !session ||
    session.userId !== decoded.sub ||
    session.revokedAt !== null ||
    new Date(session.absoluteExpiresAt).getTime() <= nowMs ||
    new Date(session.idleExpiresAt).getTime() <= nowMs
  ) {
    clearAuthCookies(req, res);
    res.status(401).json({ success: false, message: 'Sesi Anda telah berakhir. Silakan masuk ulang.', data: null });
    return;
  }

  const user = sqliteDb.findUserById(decoded.sub);
  if (!user) {
    clearAuthCookies(req, res);
    res.status(401).json({ success: false, message: 'Akun tidak ditemukan.', data: null });
    return;
  }

  // Sliding idle timeout extension
  const { idleMs } = getSessionDurations(session.rememberSession);
  sqliteDb.touchSessionActivity(session.id, new Date(nowMs + idleMs).toISOString());

  req.auth = decoded;
  req.authUser = user;
  next();
}

function requireAdminMfa(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const ctx = getClientContext(req);
  if (!req.authUser || req.authUser.role !== 'admin') {
    sqliteDb.logSecurityEvent({
      eventType: 'UNAUTHORIZED_ADMIN_ACCESS',
      severity: 'high',
      userId: req.authUser?.id || null,
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
      details: { role: req.authUser?.role || 'anonymous' },
      alertTriggered: true,
    });
    res.status(403).json({ success: false, message: 'Akses khusus administrator diperlukan.', data: null });
    return;
  }
  if (!req.authUser.mfaEnabled || !req.auth?.mfaVerified) {
    res.status(403).json({
      success: false,
      message: 'Autentikasi dua faktor (TOTP MFA) wajib aktif dan terverifikasi untuk akses administrator.',
      data: { requiresMfaSetup: !req.authUser.mfaEnabled, requiresMfaVerify: req.authUser.mfaEnabled },
    });
    return;
  }
  next();
}

async function applyProgressiveDelay(failuresCount: number): Promise<void> {
  if (failuresCount <= 1) return;
  const delayMs = Math.min(1200, (failuresCount - 1) * 200);
  await new Promise((resolve) => setTimeout(resolve, delayMs));
}

export function createApiRouter(): express.Router {
  const router = express.Router();

  const maxFailedAttempts = getEnvNumber('AUTH_MAX_FAILED_ATTEMPTS', 5);
  const lockoutWindowMinutes = getEnvNumber('AUTH_LOCKOUT_WINDOW_MINUTES', 15);
  const otpMaxAttempts = getEnvNumber('OTP_MAX_ATTEMPTS', 5);
  const otpTtlMinutes = getEnvNumber('OTP_TTL_MINUTES', 10);
  const otpMaxSends = getEnvNumber('OTP_MAX_SENDS_PER_WINDOW', 3);
  const resetTtlMinutes = getEnvNumber('RESET_TOKEN_TTL_MINUTES', 15);

  const authIpLimiter = createRateLimiter(30, 15 * 60 * 1000, {
    scopeName: 'auth',
    accountAware: true,
  });
  const strictOtpLimiter = createRateLimiter(12, 15 * 60 * 1000, {
    scopeName: 'otp',
    accountAware: true,
  });
  const writeLimiter = createRateLimiter(25, 15 * 60 * 1000, {
    scopeName: 'write',
  });
  const generalLimiter = createRateLimiter(180, 60 * 1000, {
    scopeName: 'general',
  });

  router.get('/health', (req: Request, res: Response) => {
    if (!req.cookies?.prenovia_csrf) {
      issueCsrfToken(req, res);
    }
    res.json({
      success: true,
      message: 'Layanan PRENOVIA aktif',
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
      },
    });
  });

  router.use(generalLimiter);
  router.use(csrfProtectionMiddleware);
  router.use((req, _res, next) => {
    detectAttackIndicators(req);
    next();
  });

  router.get('/auth/challenge', (req: Request, res: Response) => {
    const action = sanitizePlainText(String(req.query.action || 'auth'), 32) || 'auth';
    const challenge = issueAdaptiveChallenge(req, action);
    res.json({ success: true, data: { challenge } });
  });

  // 1. REGISTER
  router.post('/auth/register', authIpLimiter, async (req: Request, res: Response) => {
    const ctx = getClientContext(req);
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    // Bot trap
    if (parsed.data.website.trim().length > 0) {
      sqliteDb.logSecurityEvent({
        eventType: 'BOT_REGISTRATION_BLOCKED',
        severity: 'medium',
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
        details: { trap: 'honeypot' },
        alertTriggered: true,
      });
      res.status(201).json({
        success: true,
        message: 'Permintaan pendaftaran diterima. Periksa email Anda untuk langkah verifikasi.',
        data: { requiresVerification: true },
      });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const cleanName = sanitizePlainText(parsed.data.name, 80);

    const passwordCheck = validateServerPassword(parsed.data.password, {
      email,
      name: cleanName,
    });
    if (!passwordCheck.ok) {
      res.status(400).json({
        success: false,
        message: passwordCheck.error || 'Kata sandi tidak memenuhi kebijakan keamanan.',
        data: null,
      });
      return;
    }

    // Require adaptive CAPTCHA if same IP registered > 3 accounts in 15 minutes
    const regVelocity = sqliteDb.consumeRateLimit(`regvel:${ctx.ipHash}`, 3, 15 * 60 * 1000);
    if (!regVelocity.allowed) {
      const ok = verifyAdaptiveChallenge(
        req,
        'register',
        parsed.data.challengeToken,
        parsed.data.challengeAnswer,
      );
      if (!ok) {
        sqliteDb.logSecurityEvent({
          eventType: 'ADAPTIVE_CAPTCHA_REQUIRED',
          severity: 'medium',
          ipHash: ctx.ipHash,
          subnetHash: ctx.subnetHash,
          deviceHash: ctx.deviceHash,
          route: req.originalUrl,
          details: { action: 'register' },
        });
        res.status(403).json({
          success: false,
          message: 'Selesaikan verifikasi keamanan singkat sebelum melanjutkan pendaftaran.',
          data: {
            requiresCaptcha: true,
            challenge: issueAdaptiveChallenge(req, 'register'),
          },
        });
        return;
      }
    }

    // Anti-account-enumeration: if account already exists, respond with generic message (NO 409 leak!)
    const existingUser = sqliteDb.findUserByEmail(email);
    if (existingUser) {
      sqliteDb.logSecurityEvent({
        eventType: 'REGISTER_EXISTING_EMAIL_PROBE',
        severity: 'low',
        emailHash: hashToken(email),
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
      });
      res.status(201).json({
        success: true,
        message:
          'Permintaan pendaftaran diterima. Jika email memenuhi syarat aktivasi, instruksi verifikasi telah disiapkan.',
        data: {
          user: {
            id: 'pending',
            name: cleanName,
            email,
            emailVerified: false,
            journeyStage: parsed.data.journeyStage,
            createdAt: new Date().toISOString(),
          },
          requiresVerification: true,
        },
      });
      return;
    }

    const passwordHash = await hashPasswordArgon2id(parsed.data.password);
    const verificationCode = String(crypto.randomInt(100000, 999999));

    const user = sqliteDb.createUser({
      id: `usr-${crypto.randomUUID()}`,
      name: cleanName,
      email,
      passwordHash,
      role: 'member', // Least privilege: hardcoded member role regardless of request body
      journeyStage: parsed.data.journeyStage,
      emailVerified: false,
      consentAcceptedAt: new Date().toISOString(),
      verificationCodeHash: hashToken(verificationCode),
      verificationExpiresAt: new Date(Date.now() + otpTtlMinutes * 60 * 1000).toISOString(),
    });

    sqliteDb.logSecurityEvent({
      eventType: 'USER_REGISTERED',
      severity: 'low',
      userId: user.id,
      emailHash: hashToken(email),
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
    });

    res.status(201).json({
      success: true,
      message:
        'Permintaan pendaftaran diterima. Silakan verifikasi email Anda dalam 10 menit untuk mengaktifkan akun.',
      data: {
        user: toPublicUser(user),
        requiresVerification: true,
        ...(allowDemoCodes() ? { verificationDemoCode: verificationCode } : {}),
      },
    });
  });

  // 2. RESEND EMAIL OTP (rate-limited)
  router.post('/auth/resend-verification', strictOtpLimiter, (req: Request, res: Response) => {
    const ctx = getClientContext(req);
    const parsed = resendOtpSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = sqliteDb.findUserByEmail(email);
    let demoCode: string | undefined;

    if (user && !user.emailVerified) {
      const winStart = user.verificationWindowStart
        ? new Date(user.verificationWindowStart).getTime()
        : 0;
      const withinWindow = Date.now() - winStart < 15 * 60 * 1000;
      const sendCount = withinWindow ? user.verificationSendCount : 0;

      if (sendCount >= otpMaxSends) {
        res.status(429).json({
          success: false,
          message: 'Batas pengiriman ulang kode OTP tercapai. Tunggu 15 menit.',
          data: null,
        });
        return;
      }

      const freshCode = String(crypto.randomInt(100000, 999999));
      sqliteDb.updateUserFields(user.id, {
        verificationCodeHash: hashToken(freshCode),
        verificationExpiresAt: new Date(Date.now() + otpTtlMinutes * 60 * 1000).toISOString(),
        verificationAttempts: 0,
        verificationSendCount: sendCount + 1,
        verificationWindowStart: withinWindow
          ? user.verificationWindowStart
          : new Date().toISOString(),
      });
      if (allowDemoCodes()) demoCode = freshCode;

      sqliteDb.logSecurityEvent({
        eventType: 'OTP_RESENT',
        severity: 'low',
        userId: user.id,
        emailHash: hashToken(email),
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
      });
    }

    res.json({
      success: true,
      message: 'Jika email terdaftar dan belum aktif, kode verifikasi baru telah disiapkan.',
      data: {
        ...(demoCode ? { verificationDemoCode: demoCode } : {}),
      },
    });
  });

  // 3. VERIFY EMAIL OTP (attempt limited & 10-minute expiration)
  router.post('/auth/verify-email', strictOtpLimiter, (req: Request, res: Response) => {
    const ctx = getClientContext(req);
    const parsed = verifyEmailSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = sqliteDb.findUserByEmail(email);
    if (!user) {
      res.status(400).json({ success: false, message: 'Kode verifikasi tidak valid atau kedaluwarsa.', data: null });
      return;
    }

    if (user.emailVerified) {
      const issued = issueUserSession(req, res, user, { mfaVerified: !user.mfaEnabled });
      res.json({
        success: true,
        message: 'Email sudah terverifikasi.',
        data: {
          user: toPublicUser(user),
          ...(ctx.isAndroidClient
            ? { accessToken: issued.accessToken, refreshToken: issued.refreshToken }
            : {}),
        },
      });
      return;
    }

    if (user.verificationAttempts >= otpMaxAttempts) {
      sqliteDb.updateUserFields(user.id, {
        verificationCodeHash: null,
        verificationExpiresAt: null,
      });
      sqliteDb.logSecurityEvent({
        eventType: 'OTP_BRUTEFORCE_BLOCKED',
        severity: 'high',
        userId: user.id,
        emailHash: hashToken(email),
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
        alertTriggered: true,
      });
      res.status(429).json({
        success: false,
        message: 'Terlalu banyak percobaan OTP gagal. Silakan minta kode verifikasi baru.',
        data: null,
      });
      return;
    }

    const isExpired =
      !user.verificationExpiresAt || new Date(user.verificationExpiresAt).getTime() < Date.now();
    const submittedHash = hashToken(parsed.data.code);
    const expectedHash = user.verificationCodeHash || '';
    const codeMatches =
      expectedHash.length === submittedHash.length &&
      crypto.timingSafeEqual(Buffer.from(submittedHash, 'utf8'), Buffer.from(expectedHash, 'utf8'));

    if (!user.verificationCodeHash || isExpired || !codeMatches) {
      sqliteDb.updateUserFields(user.id, {
        verificationAttempts: user.verificationAttempts + 1,
      });
      sqliteDb.logSecurityEvent({
        eventType: 'OTP_FAILED',
        severity: 'medium',
        userId: user.id,
        emailHash: hashToken(email),
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
        details: { attempts: user.verificationAttempts + 1 },
      });
      res.status(400).json({
        success: false,
        message: 'Kode verifikasi tidak valid atau kedaluwarsa.',
        data: null,
      });
      return;
    }

    const updated = sqliteDb.updateUserFields(user.id, {
      emailVerified: true,
      verificationCodeHash: null,
      verificationExpiresAt: null,
      verificationAttempts: 0,
    })!;

    // Regenerate session identifier after privilege/verification elevation
    const issued = issueUserSession(req, res, updated, { mfaVerified: !updated.mfaEnabled });

    sqliteDb.logSecurityEvent({
      eventType: 'EMAIL_VERIFIED',
      severity: 'low',
      userId: updated.id,
      emailHash: hashToken(email),
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
    });

    res.json({
      success: true,
      message: 'Email berhasil diverifikasi dan sesi Anda telah aktif.',
      data: {
        user: toPublicUser(updated),
        ...(ctx.isAndroidClient
          ? { accessToken: issued.accessToken, refreshToken: issued.refreshToken }
          : {}),
      },
    });
  });

  // 4. LOGIN (Brute force, stuffing, spraying, temporary lockout, adaptive CAPTCHA, MFA)
  router.post('/auth/login', authIpLimiter, async (req: Request, res: Response) => {
    const ctx = getClientContext(req);
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    if (parsed.data.website.trim().length > 0) {
      sqliteDb.logSecurityEvent({
        eventType: 'BOT_LOGIN_BLOCKED',
        severity: 'high',
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
        alertTriggered: true,
      });
      res.status(401).json({ success: false, message: 'Email atau kata sandi tidak sesuai.', data: null });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const emailHash = hashToken(email);
    const user = sqliteDb.findUserByEmail(email);

    // Check active temporary account lockout (escalating, never permanent DoS lock)
    if (user?.lockedUntil && new Date(user.lockedUntil).getTime() > Date.now()) {
      const waitMinutes = Math.max(
        1,
        Math.ceil((new Date(user.lockedUntil).getTime() - Date.now()) / 60000),
      );
      sqliteDb.logSecurityEvent({
        eventType: 'LOCKED_LOGIN_ATTEMPT',
        severity: 'medium',
        userId: user.id,
        emailHash,
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
        details: { waitMinutes },
      });
      res.status(429).json({
        success: false,
        message: `Akun dikunci sementara demi keamanan. Coba lagi dalam ${waitMinutes} menit.`,
        data: { retryAfterMinutes: waitMinutes },
      });
      return;
    }

    // Analyze rolling credential stuffing & password spraying patterns
    const signals = sqliteDb.analyzeAttackSignals({
      emailHash,
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      windowMinutes: lockoutWindowMinutes,
    });

    const isStuffing = signals.distinctIpsOnAccount >= 4;
    const isSpraying = signals.distinctAccountsFromIp >= 4 || signals.distinctAccountsFromSubnet >= 6;
    const needsAdaptiveCaptcha =
      isStuffing ||
      isSpraying ||
      signals.failuresFromIp >= 3 ||
      (user && user.failedLoginCount >= 2);

    if (isStuffing) {
      sqliteDb.logSecurityEvent({
        eventType: 'CREDENTIAL_STUFFING_DETECTED',
        severity: 'critical',
        userId: user?.id || null,
        emailHash,
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
        details: { distinctIps: signals.distinctIpsOnAccount },
        alertTriggered: true,
      });
    }
    if (isSpraying) {
      sqliteDb.logSecurityEvent({
        eventType: 'PASSWORD_SPRAYING_DETECTED',
        severity: 'critical',
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
        details: { distinctAccountsFromIp: signals.distinctAccountsFromIp },
        alertTriggered: true,
      });
    }

    if (needsAdaptiveCaptcha) {
      const challengeOk = verifyAdaptiveChallenge(
        req,
        'login',
        parsed.data.challengeToken,
        parsed.data.challengeAnswer,
      );
      if (!challengeOk) {
        res.status(403).json({
          success: false,
          message: 'Aktivitas login memerlukan verifikasi keamanan tambahan.',
          data: {
            requiresCaptcha: true,
            challenge: issueAdaptiveChallenge(req, 'login'),
          },
        });
        return;
      }
    }

    // Constant-shape password verification
    const pwVerify = user
      ? await verifyPasswordHash(parsed.data.password, user.passwordHash)
      : { valid: false, needsRehash: false };

    if (!user || !pwVerify.valid) {
      sqliteDb.recordAuthAttempt({
        emailHash,
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        success: false,
      });

      if (user) {
        const nextFails = user.failedLoginCount + 1;
        let lockedUntil: string | null = null;
        let lockoutTier = user.lockoutTier;

        if (nextFails >= maxFailedAttempts) {
          lockoutTier = Math.min(3, user.lockoutTier + 1);
          const durationMin = lockoutTier === 1 ? 2 : lockoutTier === 2 ? 10 : 30;
          lockedUntil = new Date(Date.now() + durationMin * 60 * 1000).toISOString();
          sqliteDb.logSecurityEvent({
            eventType: 'TEMPORARY_LOCKOUT_TRIGGERED',
            severity: 'high',
            userId: user.id,
            emailHash,
            ipHash: ctx.ipHash,
            subnetHash: ctx.subnetHash,
            deviceHash: ctx.deviceHash,
            route: req.originalUrl,
            details: { tier: lockoutTier, durationMinutes: durationMin },
            alertTriggered: true,
          });
        }

        sqliteDb.updateUserFields(user.id, {
          failedLoginCount: nextFails,
          lockedUntil,
          lockoutTier,
        });

        await applyProgressiveDelay(nextFails);
      } else {
        await applyProgressiveDelay(signals.failuresFromIp + 1);
      }

      sqliteDb.logSecurityEvent({
        eventType: 'FAILED_LOGIN',
        severity: signals.failuresFromIp >= 4 ? 'high' : 'medium',
        userId: user?.id || null,
        emailHash,
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
      });

      res.status(401).json({
        success: false,
        message: 'Email atau kata sandi tidak sesuai.',
        data: null,
      });
      return;
    }

    // Transparent Argon2id rehash upgrade if migrated from legacy hash
    if (pwVerify.needsRehash) {
      const upgraded = await hashPasswordArgon2id(parsed.data.password);
      sqliteDb.updateUserFields(user.id, { passwordHash: upgraded });
    }

    if (!user.emailVerified) {
      const freshCode = String(crypto.randomInt(100000, 999999));
      sqliteDb.updateUserFields(user.id, {
        verificationCodeHash: hashToken(freshCode),
        verificationExpiresAt: new Date(Date.now() + otpTtlMinutes * 60 * 1000).toISOString(),
        verificationAttempts: 0,
      });
      res.status(403).json({
        success: false,
        message: 'Email Anda belum diverifikasi. Masukkan kode verifikasi yang dikirimkan.',
        data: {
          requiresVerification: true,
          email: user.email,
          ...(allowDemoCodes() ? { verificationDemoCode: freshCode } : {}),
        },
      });
      return;
    }

    // Reset lockout counters & record successful attempt
    sqliteDb.recordAuthAttempt({
      emailHash,
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      success: true,
    });

    const isUnusualDevice =
      Boolean(user.lastLoginDeviceHash) &&
      (user.lastLoginDeviceHash !== ctx.deviceHash || user.lastLoginIpHash !== ctx.ipHash);

    sqliteDb.updateUserFields(user.id, {
      failedLoginCount: 0,
      lockedUntil: null,
      lockoutTier: 0,
      lastLoginAt: new Date().toISOString(),
      lastLoginIpHash: ctx.ipHash,
      lastLoginDeviceHash: ctx.deviceHash,
    });

    if (isUnusualDevice) {
      sqliteDb.logSecurityEvent({
        eventType: 'UNUSUAL_DEVICE_LOGIN',
        severity: 'medium',
        userId: user.id,
        emailHash,
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
        details: { userAgent: ctx.userAgentSummary },
        alertTriggered: true,
      });
    }

    // Enforce TOTP MFA verification step if enabled (or mandatory for admin)
    if (user.mfaEnabled) {
      const mfaTicket = signAccessToken(user.id, user.email, 5 * 60, {
        role: user.role,
        sid: `mfa-${crypto.randomUUID()}`,
        mfaVerified: false,
      });
      res.status(200).json({
        success: true,
        message: 'Masukkan kode verifikasi 6 digit dari aplikasi authenticator Anda.',
        data: {
          requiresMfa: true,
          mfaTicket,
          rememberSession: parsed.data.rememberSession,
        },
      });
      return;
    }

    // Fresh session ID regeneration upon login
    const issued = issueUserSession(req, res, user, {
      rememberSession: parsed.data.rememberSession,
      mfaVerified: true,
    });

    sqliteDb.logSecurityEvent({
      eventType: 'LOGIN_SUCCESS',
      severity: 'low',
      userId: user.id,
      emailHash,
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
    });

    res.json({
      success: true,
      message: 'Berhasil masuk ke akun PRENOVIA.',
      data: {
        user: toPublicUser(user),
        ...(user.role === 'admin' && !user.mfaEnabled ? { adminRequiresMfaSetup: true } : {}),
        ...(ctx.isAndroidClient
          ? { accessToken: issued.accessToken, refreshToken: issued.refreshToken }
          : {}),
      },
    });
  });

  // 5. MFA LOGIN COMPLETION (TOTP or Single-use Recovery Code)
  router.post('/auth/mfa/login-verify', authIpLimiter, (req: Request, res: Response) => {
    const ctx = getClientContext(req);
    const parsed = mfaVerifyLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const ticket = verifyAccessToken(parsed.data.mfaTicket);
    if (!ticket || !ticket.sid.startsWith('mfa-')) {
      res.status(401).json({ success: false, message: 'Sesi verifikasi MFA kedaluwarsa. Silakan masuk ulang.', data: null });
      return;
    }

    const user = sqliteDb.findUserById(ticket.sub);
    if (!user || !user.mfaEnabled || !user.mfaSecretEncrypted) {
      res.status(401).json({ success: false, message: 'Verifikasi MFA gagal.', data: null });
      return;
    }

    let secret = '';
    try {
      secret = decryptSensitiveData(user.mfaSecretEncrypted);
    } catch {
      res.status(500).json({ success: false, message: 'Gagal memverifikasi kunci MFA.', data: null });
      return;
    }

    let verified = verifyTotpCode(secret, parsed.data.code);
    if (!verified && user.mfaRecoveryHashesJson) {
      const normalizedRecovery = parsed.data.code.trim().toUpperCase();
      const recoveryHash = hashToken(normalizedRecovery);
      const hashes = JSON.parse(user.mfaRecoveryHashesJson) as string[];
      if (hashes.includes(recoveryHash)) {
        verified = true;
        sqliteDb.updateUserFields(user.id, {
          mfaRecoveryHashesJson: JSON.stringify(hashes.filter((h) => h !== recoveryHash)),
        });
      }
    }

    if (!verified) {
      sqliteDb.logSecurityEvent({
        eventType: 'MFA_FAILED',
        severity: 'high',
        userId: user.id,
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
        alertTriggered: true,
      });
      res.status(401).json({ success: false, message: 'Kode authenticator atau recovery code tidak valid.', data: null });
      return;
    }

    const issued = issueUserSession(req, res, user, {
      rememberSession: parsed.data.rememberSession,
      mfaVerified: true,
    });

    res.json({
      success: true,
      message: 'Verifikasi MFA berhasil. Selamat datang kembali.',
      data: {
        user: toPublicUser(user),
        ...(ctx.isAndroidClient
          ? { accessToken: issued.accessToken, refreshToken: issued.refreshToken }
          : {}),
      },
    });
  });

  // 6. MFA SETUP / ENABLE / DISABLE (Authenticated)
  router.post('/auth/mfa/setup', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const secret = generateTotpSecret();
    const otpauthUri = buildOtpAuthUri(user.email, secret, 'PRENOVIA');
    // Store encrypted secret pending confirmation (mfaEnabled stays false until code confirmed)
    sqliteDb.updateUserFields(user.id, {
      mfaSecretEncrypted: encryptSensitiveData(secret),
    });
    res.json({
      success: true,
      message: 'Scan atau masukkan secret authenticator, lalu konfirmasi dengan 6 digit kode.',
      data: { secret, otpauthUri },
    });
  });

  router.post('/auth/mfa/enable', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const ctx = getClientContext(req);
    const parsed = mfaCodeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const user = req.authUser!;
    if (!user.mfaSecretEncrypted) {
      res.status(400).json({ success: false, message: 'Mulai pengaturan MFA terlebih dahulu.', data: null });
      return;
    }

    const secret = decryptSensitiveData(user.mfaSecretEncrypted);
    if (!verifyTotpCode(secret, parsed.data.code)) {
      res.status(400).json({ success: false, message: 'Kode TOTP tidak cocok. Periksa waktu perangkat Anda.', data: null });
      return;
    }

    const recoveryCodes = generateRecoveryCodes(8);
    const recoveryHashes = recoveryCodes.map((c) => hashToken(c));
    const updated = sqliteDb.updateUserFields(user.id, {
      mfaEnabled: true,
      mfaRecoveryHashesJson: JSON.stringify(recoveryHashes),
    })!;

    // Regenerate session identifier on privilege / MFA elevation
    sqliteDb.revokeSessionById(req.auth!.sid, user.id);
    const issued = issueUserSession(req, res, updated, { mfaVerified: true });

    sqliteDb.logSecurityEvent({
      eventType: 'MFA_ENABLED',
      severity: 'low',
      userId: user.id,
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
    });

    res.json({
      success: true,
      message: 'Autentikasi dua faktor (TOTP MFA) aktif. Simpan recovery code di tempat aman.',
      data: {
        user: toPublicUser(updated),
        recoveryCodes,
        ...(ctx.isAndroidClient
          ? { accessToken: issued.accessToken, refreshToken: issued.refreshToken }
          : {}),
      },
    });
  });

  router.post('/auth/mfa/disable', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    if (user.role === 'admin') {
      res.status(403).json({
        success: false,
        message: 'Akun administrator wajib mempertahankan MFA aktif.',
        data: null,
      });
      return;
    }
    const updated = sqliteDb.updateUserFields(user.id, {
      mfaEnabled: false,
      mfaSecretEncrypted: null,
      mfaRecoveryHashesJson: null,
    })!;
    res.json({
      success: true,
      message: 'MFA telah dinonaktifkan.',
      data: { user: toPublicUser(updated) },
    });
  });

  // 7. REFRESH TOKEN ROTATION & REUSE DETECTION
  router.post('/auth/refresh', (req: Request, res: Response) => {
    const ctx = getClientContext(req);
    const bodyToken =
      req.body && typeof req.body === 'object' && 'refreshToken' in req.body
        ? String((req.body as { refreshToken?: unknown }).refreshToken || '')
        : '';
    const refreshRaw = req.cookies?.prenovia_refresh
      ? String(req.cookies.prenovia_refresh)
      : bodyToken;

    if (!refreshRaw) {
      res.status(401).json({ success: false, message: 'Sesi tidak ditemukan.', data: null });
      return;
    }

    const session = sqliteDb.findSessionByRefreshHash(hashToken(refreshRaw));
    if (!session) {
      clearAuthCookies(req, res);
      res.status(401).json({ success: false, message: 'Sesi telah berakhir.', data: null });
      return;
    }

    // REFRESH TOKEN REUSE DETECTION: If already rotated/used or revoked, revoke entire family!
    if (session.usedAt !== null || session.revokedAt !== null) {
      sqliteDb.revokeTokenFamily(session.tokenFamilyId);
      clearAuthCookies(req, res);
      sqliteDb.logSecurityEvent({
        eventType: 'REFRESH_TOKEN_REUSE_DETECTED',
        severity: 'critical',
        userId: session.userId,
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
        details: { familyRevoked: session.tokenFamilyId },
        alertTriggered: true,
      });
      res.status(401).json({
        success: false,
        message: 'Terdeteksi penggunaan ulang token sesi. Seluruh sesi perangkat telah dicabut demi keamanan.',
        data: null,
      });
      return;
    }

    const nowMs = Date.now();
    if (
      new Date(session.absoluteExpiresAt).getTime() <= nowMs ||
      new Date(session.idleExpiresAt).getTime() <= nowMs
    ) {
      sqliteDb.revokeSessionById(session.id);
      clearAuthCookies(req, res);
      res.status(401).json({ success: false, message: 'Batas waktu sesi telah berakhir.', data: null });
      return;
    }

    const user = sqliteDb.findUserById(session.userId);
    if (!user) {
      sqliteDb.revokeSessionById(session.id);
      clearAuthCookies(req, res);
      res.status(401).json({ success: false, message: 'Akun tidak ditemukan.', data: null });
      return;
    }

    // Mark old token used & issue rotated token within same family
    sqliteDb.markSessionRefreshUsed(session.id);
    const issued = issueUserSession(req, res, user, {
      rememberSession: session.rememberSession,
      mfaVerified: true,
      tokenFamilyId: session.tokenFamilyId,
    });

    res.json({
      success: true,
      message: 'Sesi diperbarui.',
      data: {
        user: toPublicUser(user),
        ...(ctx.isAndroidClient
          ? { accessToken: issued.accessToken, refreshToken: issued.refreshToken }
          : {}),
      },
    });
  });

  // 8. LOGOUT & LOGOUT ALL DEVICES
  router.post('/auth/logout', (req: Request, res: Response) => {
    const refreshCookie = req.cookies?.prenovia_refresh;
    const accessToken = extractAccessToken(req);
    if (refreshCookie) {
      const session = sqliteDb.findSessionByRefreshHash(hashToken(String(refreshCookie)));
      if (session) sqliteDb.revokeSessionById(session.id);
    }
    if (accessToken) {
      const decoded = verifyAccessToken(accessToken);
      if (decoded?.sid) sqliteDb.revokeSessionById(decoded.sid);
    }
    clearAuthCookies(req, res);
    res.json({ success: true, message: 'Anda telah keluar dari PRENOVIA.', data: null });
  });

  router.post('/auth/logout-all', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const ctx = getClientContext(req);
    const revokedCount = sqliteDb.revokeAllUserSessions(req.authUser!.id);
    clearAuthCookies(req, res);
    sqliteDb.logSecurityEvent({
      eventType: 'LOGOUT_ALL_DEVICES',
      severity: 'low',
      userId: req.authUser!.id,
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
      details: { revokedCount },
    });
    res.json({
      success: true,
      message: 'Seluruh sesi aktif pada semua perangkat telah dihentikan.',
      data: { revokedCount },
    });
  });

  // 9. FORGOT PASSWORD & RESET PASSWORD (Single-use cryptographic 15-min token + generic response)
  router.post('/auth/forgot-password', strictOtpLimiter, (req: Request, res: Response) => {
    const ctx = getClientContext(req);
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    if (parsed.data.website.trim().length > 0) {
      res.json({
        success: true,
        message: 'Jika email terdaftar di sistem kami, instruksi pengaturan ulang kata sandi telah disiapkan.',
        data: {},
      });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = sqliteDb.findUserByEmail(email);
    let demoResetToken: string | undefined;

    if (user) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      sqliteDb.updateUserFields(user.id, {
        resetTokenHash: hashToken(rawToken),
        resetExpiresAt: new Date(Date.now() + resetTtlMinutes * 60 * 1000).toISOString(),
        resetUsed: false,
      });
      if (allowDemoCodes()) {
        demoResetToken = rawToken;
      }
      sqliteDb.logSecurityEvent({
        eventType: 'PASSWORD_RESET_REQUESTED',
        severity: 'low',
        userId: user.id,
        emailHash: hashToken(email),
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
      });
    }

    res.json({
      success: true,
      message:
        'Jika email terdaftar di sistem kami, instruksi pengaturan ulang kata sandi telah disiapkan.',
      data: {
        ...(demoResetToken ? { resetDemoToken: demoResetToken } : {}),
      },
    });
  });

  router.post('/auth/reset-password', strictOtpLimiter, async (req: Request, res: Response) => {
    const ctx = getClientContext(req);
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = sqliteDb.findUserByEmail(email);
    const isExpired =
      !user?.resetExpiresAt || new Date(user.resetExpiresAt).getTime() < Date.now();
    const tokenHash = hashToken(parsed.data.token);
    const matches =
      Boolean(user?.resetTokenHash) &&
      user!.resetTokenHash!.length === tokenHash.length &&
      crypto.timingSafeEqual(Buffer.from(tokenHash, 'utf8'), Buffer.from(user!.resetTokenHash!, 'utf8'));

    if (!user || user.resetUsed || isExpired || !matches) {
      sqliteDb.logSecurityEvent({
        eventType: 'PASSWORD_RESET_FAILED',
        severity: 'medium',
        emailHash: hashToken(email),
        ipHash: ctx.ipHash,
        subnetHash: ctx.subnetHash,
        deviceHash: ctx.deviceHash,
        route: req.originalUrl,
      });
      res.status(400).json({
        success: false,
        message: 'Tautan atau token reset kata sandi tidak valid atau telah digunakan.',
        data: null,
      });
      return;
    }

    const pwCheck = validateServerPassword(parsed.data.newPassword, { email: user.email, name: user.name });
    if (!pwCheck.ok) {
      res.status(400).json({ success: false, message: pwCheck.error || 'Kata sandi terlalu lemah.', data: null });
      return;
    }

    const newHash = await hashPasswordArgon2id(parsed.data.newPassword);
    sqliteDb.updateUserFields(user.id, {
      passwordHash: newHash,
      resetTokenHash: null,
      resetExpiresAt: null,
      resetUsed: true,
      failedLoginCount: 0,
      lockedUntil: null,
      lockoutTier: 0,
    });
    sqliteDb.revokeAllUserSessions(user.id);
    clearAuthCookies(req, res);

    sqliteDb.logSecurityEvent({
      eventType: 'PASSWORD_RESET_COMPLETED_NOTIFY',
      severity: 'medium',
      userId: user.id,
      emailHash: hashToken(email),
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
      details: { securityEmailNotified: true },
      alertTriggered: true,
    });

    res.json({
      success: true,
      message: 'Kata sandi berhasil diperbarui. Notifikasi keamanan dikirim ke email Anda dan seluruh sesi lama telah dihentikan.',
      data: null,
    });
  });

  // 10. CHANGE PASSWORD (Authenticated)
  router.post('/auth/change-password', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const ctx = getClientContext(req);
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const user = req.authUser!;
    const currentCheck = await verifyPasswordHash(parsed.data.currentPassword, user.passwordHash);
    if (!currentCheck.valid) {
      res.status(401).json({ success: false, message: 'Kata sandi saat ini tidak sesuai.', data: null });
      return;
    }

    const pwCheck = validateServerPassword(parsed.data.newPassword, { email: user.email, name: user.name });
    if (!pwCheck.ok) {
      res.status(400).json({ success: false, message: pwCheck.error || 'Kata sandi baru belum memenuhi kebijakan.', data: null });
      return;
    }

    const newHash = await hashPasswordArgon2id(parsed.data.newPassword);
    sqliteDb.updateUserFields(user.id, { passwordHash: newHash });
    sqliteDb.revokeAllUserSessions(user.id);

    const issued = issueUserSession(req, res, user, { mfaVerified: req.auth?.mfaVerified });

    sqliteDb.logSecurityEvent({
      eventType: 'PASSWORD_CHANGED_NOTIFY',
      severity: 'medium',
      userId: user.id,
      emailHash: hashToken(user.email),
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
      details: { securityEmailNotified: true },
      alertTriggered: true,
    });

    res.json({
      success: true,
      message: 'Kata sandi berhasil diubah dan sesi perangkat lain telah dicabut.',
      data: {
        user: toPublicUser(user),
        ...(ctx.isAndroidClient
          ? { accessToken: issued.accessToken, refreshToken: issued.refreshToken }
          : {}),
      },
    });
  });

  // 11. SESSION STATUS CHECK
  router.get('/auth/session', (req: Request, res: Response) => {
    if (!req.cookies?.prenovia_csrf) {
      issueCsrfToken(req, res);
    }
    const token = extractAccessToken(req);
    if (token) {
      const decoded = verifyAccessToken(token);
      if (decoded) {
        const session = sqliteDb.findSessionById(decoded.sid);
        const nowMs = Date.now();
        if (
          session &&
          session.revokedAt === null &&
          new Date(session.absoluteExpiresAt).getTime() > nowMs &&
          new Date(session.idleExpiresAt).getTime() > nowMs
        ) {
          const user = sqliteDb.findUserById(decoded.sub);
          if (user) {
            res.json({ success: true, data: { authenticated: true, user: toPublicUser(user) } });
            return;
          }
        }
      }
    }

    const refreshCookie = req.cookies?.prenovia_refresh;
    if (refreshCookie) {
      const session = sqliteDb.findSessionByRefreshHash(hashToken(String(refreshCookie)));
      const nowMs = Date.now();
      if (
        session &&
        session.usedAt === null &&
        session.revokedAt === null &&
        new Date(session.absoluteExpiresAt).getTime() > nowMs &&
        new Date(session.idleExpiresAt).getTime() > nowMs
      ) {
        const user = sqliteDb.findUserById(session.userId);
        if (user) {
          sqliteDb.markSessionRefreshUsed(session.id);
          issueUserSession(req, res, user, {
            rememberSession: session.rememberSession,
            mfaVerified: true,
            tokenFamilyId: session.tokenFamilyId,
          });
          res.json({ success: true, data: { authenticated: true, user: toPublicUser(user) } });
          return;
        }
      }
    }

    res.json({ success: true, data: { authenticated: false, user: null } });
  });

  // 12. PROTECTED USER PROFILE & SESSION MANAGEMENT (/user/profile, /user/sessions)
  const getProfileHandler = (req: AuthenticatedRequest, res: Response) => {
    res.json({ success: true, data: { user: toPublicUser(req.authUser!) } });
  };
  router.get('/user/profile', requireAuth, getProfileHandler);
  router.get('/users/me', requireAuth, getProfileHandler);

  router.patch('/user/profile', requireAuth, writeLimiter, (req: AuthenticatedRequest, res: Response) => {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    // Mass-assignment defense: only allow name & journeyStage
    const patch: Partial<StoredUserRow> = {};
    if (parsed.data.name) patch.name = sanitizePlainText(parsed.data.name, 80);
    if (parsed.data.journeyStage) patch.journeyStage = parsed.data.journeyStage;

    const updated = sqliteDb.updateUserFields(req.authUser!.id, patch)!;
    res.json({
      success: true,
      message: 'Profil Anda berhasil diperbarui.',
      data: { user: toPublicUser(updated) },
    });
  });

  router.get('/user/sessions', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const active = sqliteDb.listActiveUserSessions(req.authUser!.id);
    const currentSid = req.auth?.sid;
    res.json({
      success: true,
      data: {
        sessions: active.map((s) => ({
          id: s.id,
          userAgentSummary: s.userAgentSummary,
          rememberSession: s.rememberSession,
          createdAt: s.createdAt,
          lastSeenAt: s.lastSeenAt,
          idleExpiresAt: s.idleExpiresAt,
          absoluteExpiresAt: s.absoluteExpiresAt,
          isCurrent: s.id === currentSid,
        })),
      },
    });
  });

  router.delete('/user/sessions/:sessionId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const targetSid = sanitizePlainText(String(req.params.sessionId || ''), 80);
    // Object-level ownership verification: userId MUST match req.authUser.id (stops IDOR)
    const revoked = sqliteDb.revokeSessionById(targetSid, req.authUser!.id);
    if (!revoked) {
      res.status(404).json({ success: false, message: 'Sesi tidak ditemukan.', data: null });
      return;
    }
    res.json({ success: true, message: 'Sesi perangkat berhasil dicabut.', data: null });
  });

  // 13. ENCRYPTED MATERNAL HEALTH SYNC (/sync/push, /sync/pull) with AES-256-GCM & strict IDOR isolation
  router.post('/sync/push', requireAuth, writeLimiter, (req: AuthenticatedRequest, res: Response) => {
    const ctx = getClientContext(req);
    const parsed = syncPushSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const userId = req.authUser!.id;
    const saved: HealthSyncRecord[] = [];
    for (const item of parsed.data.records) {
      const cleanPayload: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(item.data)) {
        const cleanKey = sanitizePlainText(k, 64);
        cleanPayload[cleanKey] = typeof v === 'string' ? sanitizePlainText(v, 600) : v;
      }
      saved.push(
        sqliteDb.upsertEncryptedHealthRecord({
          id: item.id,
          userId,
          recordType: item.recordType,
          payload: cleanPayload,
        }),
      );
    }

    // Never log health data payload contents!
    sqliteDb.logSecurityEvent({
      eventType: 'HEALTH_SYNC_PUSH',
      severity: 'low',
      userId,
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
      details: { recordsCount: saved.length },
    });

    res.json({
      success: true,
      message: 'Data kesehatan tersimpan terenkripsi (AES-256-GCM).',
      data: { records: saved },
    });
  });

  router.get('/sync/pull', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const records = sqliteDb.listDecryptedHealthRecords(req.authUser!.id);
    res.json({
      success: true,
      data: { records },
    });
  });

  router.delete('/sync/records/:id', requireAuth, writeLimiter, (req: AuthenticatedRequest, res: Response) => {
    const id = sanitizePlainText(String(req.params.id || ''), 64);
    const deleted = sqliteDb.deleteHealthRecordForUser(id, req.authUser!.id);
    if (!deleted) {
      res.status(404).json({ success: false, message: 'Catatan tidak ditemukan.', data: null });
      return;
    }
    res.json({ success: true, message: 'Catatan berhasil dihapus.', data: null });
  });

  // 14. FIRST-RUN ADMIN BOOTSTRAP & SECURITY MONITORING DASHBOARD
  router.get('/admin/bootstrap/status', (_req: Request, res: Response) => {
    const hasAdmin = sqliteDb.hasAnyAdmin();
    const envPasscodeSet = Boolean(process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim());
    res.json({
      success: true,
      data: {
        hasAdmin,
        bootstrapOpen: !hasAdmin,
        requiresPasscode: envPasscodeSet,
      },
    });
  });

  router.post('/admin/bootstrap', authIpLimiter, async (req: Request, res: Response) => {
    const ctx = getClientContext(req);
    if (sqliteDb.hasAnyAdmin()) {
      res.status(403).json({
        success: false,
        message: 'Akun administrator sudah ditetapkan. Masuk menggunakan kredensial administrator.',
        data: null,
      });
      return;
    }

    const parsed = adminBootstrapSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const configuredPasscode = process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim();
    if (configuredPasscode) {
      const submittedBuf = Buffer.from(parsed.data.passcode || '', 'utf8');
      const expectedBuf = Buffer.from(configuredPasscode, 'utf8');
      if (
        submittedBuf.length !== expectedBuf.length ||
        !crypto.timingSafeEqual(submittedBuf, expectedBuf)
      ) {
        res.status(403).json({ success: false, message: 'Passcode bootstrap administrator tidak sesuai.', data: null });
        return;
      }
    }

    const email = parsed.data.email.toLowerCase();
    const cleanName = sanitizePlainText(parsed.data.name, 80);
    const pwCheck = validateServerPassword(parsed.data.password, { email, name: cleanName });
    if (!pwCheck.ok) {
      res.status(400).json({ success: false, message: pwCheck.error || 'Kata sandi terlalu lemah.', data: null });
      return;
    }

    const passwordHash = await hashPasswordArgon2id(parsed.data.password);
    const totpSecret = generateTotpSecret();
    const recoveryCodes = generateRecoveryCodes(8);

    const adminUser = sqliteDb.createUser({
      id: `adm-${crypto.randomUUID()}`,
      name: cleanName,
      email,
      passwordHash,
      role: 'admin',
      journeyStage: 'planning',
      emailVerified: true,
      consentAcceptedAt: new Date().toISOString(),
      verificationCodeHash: null,
      verificationExpiresAt: null,
      mfaEnabled: true,
      mfaSecretEncrypted: encryptSensitiveData(totpSecret),
      mfaRecoveryHashesJson: JSON.stringify(recoveryCodes.map((c) => hashToken(c))),
    });

    issueUserSession(req, res, adminUser, { mfaVerified: true });

    sqliteDb.logSecurityEvent({
      eventType: 'ADMIN_BOOTSTRAPPED',
      severity: 'high',
      userId: adminUser.id,
      emailHash: hashToken(email),
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
      alertTriggered: true,
    });

    res.status(201).json({
      success: true,
      message: 'Akun administrator & MFA TOTP wajib berhasil diaktifkan.',
      data: {
        user: toPublicUser(adminUser),
        mfaSecret: totpSecret,
        otpauthUri: buildOtpAuthUri(adminUser.email, totpSecret, 'PRENOVIA-ADMIN'),
        recoveryCodes,
      },
    });
  });

  router.get('/admin/security/summary', requireAuth, requireAdminMfa, (req: AuthenticatedRequest, res: Response) => {
    const ctx = getClientContext(req);
    const summary = sqliteDb.getSecurityDashboardSummary();

    sqliteDb.logSecurityEvent({
      eventType: 'ADMIN_SECURITY_AUDIT_VIEW',
      severity: 'low',
      userId: req.authUser!.id,
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
    });

    res.json({
      success: true,
      data: {
        metrics: summary.metrics,
        recentEvents: summary.recentEvents.map((e) => ({
          id: e.id,
          eventType: e.eventType,
          severity: e.severity,
          route: e.route,
          alertTriggered: e.alertTriggered,
          createdAt: e.createdAt,
          details: (() => {
            try {
              return JSON.parse(e.detailsJson) as Record<string, unknown>;
            } catch {
              return {};
            }
          })(),
        })),
      },
    });
  });

  router.post('/admin/security/backup', requireAuth, requireAdminMfa, (req: AuthenticatedRequest, res: Response) => {
    const ctx = getClientContext(req);
    const backupMeta = sqliteDb.createEncryptedBackup();
    sqliteDb.logSecurityEvent({
      eventType: 'ENCRYPTED_BACKUP_CREATED',
      severity: 'low',
      userId: req.authUser!.id,
      ipHash: ctx.ipHash,
      subnetHash: ctx.subnetHash,
      deviceHash: ctx.deviceHash,
      route: req.originalUrl,
      details: { sizeBytes: backupMeta.sizeBytes },
    });
    res.json({
      success: true,
      message: 'Cadangan database terenkripsi AES-256-GCM berhasil dibuat.',
      data: { backup: backupMeta },
    });
  });

  // 15. COMMUNITY & CONTACT ENDPOINTS (XSS sanitized & parameterized SQLite)
  router.get('/community/posts', (_req: Request, res: Response) => {
    res.json({
      success: true,
      data: { posts: sqliteDb.listPublishedPosts() },
    });
  });

  router.post('/community/posts', requireAuth, writeLimiter, (req: AuthenticatedRequest, res: Response) => {
    const parsed = createPostSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const user = req.authUser!;
    const cleanTitle = sanitizePlainText(parsed.data.title, 120);
    const cleanContent = sanitizePlainText(parsed.data.content, 1500);
    const cleanStage = sanitizePlainText(parsed.data.stageLabel, 50);

    const nameParts = user.name.split(/\s+/).filter(Boolean);
    const maskedDisplay =
      nameParts.length > 1
        ? `${nameParts[0]} ${nameParts[1][0].toUpperCase()}.`
        : nameParts[0] || 'Bunda PRENOVIA';

    const created = sqliteDb.createCommunityPost({
      id: `post-${crypto.randomUUID()}`,
      authorId: user.id,
      authorDisplay: maskedDisplay,
      stageLabel: cleanStage,
      topic: parsed.data.topic,
      title: cleanTitle,
      excerpt: cleanContent.slice(0, 155) + (cleanContent.length > 155 ? '...' : ''),
      content: cleanContent,
    });

    res.status(201).json({
      success: true,
      message: 'Cerita berhasil diterbitkan ke ruang komunitas.',
      data: { post: created },
    });
  });

  router.post('/community/posts/:id/report', writeLimiter, (req: Request, res: Response) => {
    const parsed = reportPostSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const postId = sanitizePlainText(String(req.params.id || ''), 80);
    const ctx = getClientContext(req);
    const ok = sqliteDb.reportCommunityPost(
      postId,
      parsed.data.reason,
      sanitizePlainText(parsed.data.details, 400),
      ctx.ipHash,
    );

    if (!ok) {
      res.status(404).json({ success: false, message: 'Konten tidak ditemukan.', data: null });
      return;
    }

    res.json({
      success: true,
      message: 'Laporan Anda telah diterima dan akan ditinjau oleh tim moderasi PRENOVIA.',
      data: null,
    });
  });

  router.post('/contact', writeLimiter, (req: Request, res: Response) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    if (parsed.data.website.trim().length > 0) {
      res.status(200).json({ success: true, message: 'Pesan Anda telah kami terima.', data: null });
      return;
    }

    sqliteDb.saveContactMessage({
      name: sanitizePlainText(parsed.data.name, 80),
      email: parsed.data.email.toLowerCase(),
      subject: sanitizePlainText(parsed.data.subject, 120),
      message: sanitizePlainText(parsed.data.message, 2000),
    });

    res.status(201).json({
      success: true,
      message: 'Terima kasih. Pesan Anda telah tercatat dan tim kami akan merespons melalui email.',
      data: null,
    });
  });

  return router;
}
