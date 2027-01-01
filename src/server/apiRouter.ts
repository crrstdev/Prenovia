import crypto from 'node:crypto';
import express, { type Request, type Response } from 'express';
import { z } from 'zod';
import { sanitizePlainText } from '../utils/healthCalculators';
import {
  clearAuthCookies,
  createRateLimiter,
  csrfProtectionMiddleware,
  setAuthCookies,
  signAccessToken,
  verifyAccessToken,
} from './security';
import { dbStore, hashPassword, hashToken, toPublicUser, verifyPassword } from './store';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(80),
  email: z.string().trim().email('Format email tidak valid').max(120),
  password: z
    .string()
    .min(8, 'Kata sandi minimal 8 karakter')
    .max(72)
    .regex(/[A-Za-z]/, 'Kata sandi harus mengandung huruf')
    .regex(/[0-9]/, 'Kata sandi harus mengandung angka'),
  journeyStage: z.enum(['fertility', 'planning', 'pregnant', 'postpartum']).default('planning'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid').max(120),
  password: z.string().min(1, 'Kata sandi wajib diisi').max(72),
});

const verifyEmailSchema = z.object({
  email: z.string().trim().email('Format email tidak valid').max(120),
  code: z.string().trim().min(6, 'Kode verifikasi minimal 6 karakter').max(64),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Format email tidak valid').max(120),
});

const resetPasswordSchema = z.object({
  email: z.string().trim().email('Format email tidak valid').max(120),
  token: z.string().trim().min(6, 'Token reset tidak valid').max(128),
  newPassword: z
    .string()
    .min(8, 'Kata sandi baru minimal 8 karakter')
    .max(72)
    .regex(/[A-Za-z]/, 'Kata sandi harus mengandung huruf')
    .regex(/[0-9]/, 'Kata sandi harus mengandung angka'),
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
  const first = err.issues[0];
  return first?.message || 'Data yang dikirimkan tidak valid.';
}

function getAuthenticatedUserId(req: Request): string | null {
  const accessCookie = req.cookies?.prenovia_access;
  if (!accessCookie) return null;
  const decoded = verifyAccessToken(String(accessCookie));
  return decoded?.sub || null;
}

function issueUserSession(req: Request, res: Response, userId: string, email: string): void {
  const accessToken = signAccessToken(userId, email, 15 * 60);
  const rawRefresh = crypto.randomBytes(32).toString('hex');
  dbStore.createSession({
    id: `sess-${crypto.randomUUID()}`,
    userId,
    refreshTokenHash: hashToken(rawRefresh),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  });
  setAuthCookies(req, res, accessToken, rawRefresh);
}

function allowDemoCodes(): boolean {
  return process.env.NODE_ENV !== 'production' || process.env.ALLOW_DEMO_VERIFICATION === 'true';
}

export function createApiRouter(): express.Router {
  const router = express.Router();
  const authLimiter = createRateLimiter(25, 15 * 60 * 1000);
  const writeLimiter = createRateLimiter(20, 15 * 60 * 1000);
  const generalLimiter = createRateLimiter(120, 60 * 1000);

  router.use(generalLimiter);
  router.use(csrfProtectionMiddleware);

  router.get('/health', (_req: Request, res: Response) => {
    res.json({
      success: true,
      message: 'Layanan PRENOVIA aktif',
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
      },
    });
  });

  router.post('/auth/register', authLimiter, (req: Request, res: Response) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const cleanName = sanitizePlainText(parsed.data.name, 80);
    if (dbStore.findUserByEmail(email)) {
      res.status(409).json({
        success: false,
        message: 'Email ini sudah terdaftar. Silakan masuk atau gunakan menu lupa kata sandi.',
        data: null,
      });
      return;
    }

    const verificationCode = String(crypto.randomInt(100000, 999999));
    const user = dbStore.createUser({
      id: `usr-${crypto.randomUUID()}`,
      name: cleanName,
      email,
      passwordHash: hashPassword(parsed.data.password),
      journeyStage: parsed.data.journeyStage,
      emailVerified: false,
      verificationCodeHash: hashToken(verificationCode),
      verificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      resetTokenHash: null,
      resetExpiresAt: null,
      createdAt: new Date().toISOString(),
    });

    res.status(201).json({
      success: true,
      message: 'Registrasi berhasil. Silakan verifikasi email Anda untuk mulai masuk.',
      data: {
        user: toPublicUser(user),
        requiresVerification: true,
        ...(allowDemoCodes() ? { verificationDemoCode: verificationCode } : {}),
      },
    });
  });

  router.post('/auth/verify-email', authLimiter, (req: Request, res: Response) => {
    const parsed = verifyEmailSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = dbStore.findUserByEmail(email);
    if (!user) {
      res.status(400).json({ success: false, message: 'Kode verifikasi tidak valid atau kedaluwarsa.', data: null });
      return;
    }

    if (user.emailVerified) {
      issueUserSession(req, res, user.id, user.email);
      res.json({
        success: true,
        message: 'Email sudah terverifikasi.',
        data: { user: toPublicUser(user) },
      });
      return;
    }

    const isExpired =
      !user.verificationExpiresAt || new Date(user.verificationExpiresAt).getTime() < Date.now();
    if (!user.verificationCodeHash || isExpired || hashToken(parsed.data.code) !== user.verificationCodeHash) {
      res.status(400).json({
        success: false,
        message: 'Kode verifikasi tidak sesuai atau sudah kedaluwarsa.',
        data: null,
      });
      return;
    }

    const updated = dbStore.updateUser(user.id, {
      emailVerified: true,
      verificationCodeHash: null,
      verificationExpiresAt: null,
    });

    if (updated) {
      issueUserSession(req, res, updated.id, updated.email);
    }

    res.json({
      success: true,
      message: 'Email berhasil diverifikasi dan sesi Anda telah aktif.',
      data: { user: updated ? toPublicUser(updated) : toPublicUser(user) },
    });
  });

  router.post('/auth/login', authLimiter, (req: Request, res: Response) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = dbStore.findUserByEmail(email);
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      res.status(401).json({
        success: false,
        message: 'Email atau kata sandi tidak sesuai.',
        data: null,
      });
      return;
    }

    if (!user.emailVerified) {
      const freshCode = String(crypto.randomInt(100000, 999999));
      dbStore.updateUser(user.id, {
        verificationCodeHash: hashToken(freshCode),
        verificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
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

    issueUserSession(req, res, user.id, user.email);
    res.json({
      success: true,
      message: 'Berhasil masuk ke akun PRENOVIA.',
      data: { user: toPublicUser(user) },
    });
  });

  router.post('/auth/refresh', (req: Request, res: Response) => {
    const refreshCookie = req.cookies?.prenovia_refresh;
    if (!refreshCookie) {
      res.status(401).json({ success: false, message: 'Sesi tidak ditemukan.', data: null });
      return;
    }

    const session = dbStore.findSessionByRefreshHash(hashToken(String(refreshCookie)));
    if (!session) {
      clearAuthCookies(req, res);
      res.status(401).json({ success: false, message: 'Sesi telah berakhir.', data: null });
      return;
    }

    const user = dbStore.findUserById(session.userId);
    if (!user) {
      dbStore.deleteSessionById(session.id);
      clearAuthCookies(req, res);
      res.status(401).json({ success: false, message: 'Akun tidak ditemukan.', data: null });
      return;
    }

    dbStore.deleteSessionById(session.id);
    issueUserSession(req, res, user.id, user.email);
    res.json({
      success: true,
      message: 'Sesi diperbarui.',
      data: { user: toPublicUser(user) },
    });
  });

  router.post('/auth/logout', (req: Request, res: Response) => {
    const refreshCookie = req.cookies?.prenovia_refresh;
    if (refreshCookie) {
      const session = dbStore.findSessionByRefreshHash(hashToken(String(refreshCookie)));
      if (session) {
        dbStore.deleteSessionById(session.id);
      }
    }
    clearAuthCookies(req, res);
    res.json({
      success: true,
      message: 'Anda telah keluar dari PRENOVIA.',
      data: null,
    });
  });

  router.post('/auth/forgot-password', authLimiter, (req: Request, res: Response) => {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = dbStore.findUserByEmail(email);
    let demoResetToken: string | undefined;

    if (user) {
      const rawToken = crypto.randomBytes(16).toString('hex');
      dbStore.updateUser(user.id, {
        resetTokenHash: hashToken(rawToken),
        resetExpiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      });
      if (allowDemoCodes()) {
        demoResetToken = rawToken;
      }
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

  router.post('/auth/reset-password', authLimiter, (req: Request, res: Response) => {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = dbStore.findUserByEmail(email);
    const isExpired =
      !user?.resetExpiresAt || new Date(user.resetExpiresAt).getTime() < Date.now();

    if (
      !user ||
      !user.resetTokenHash ||
      isExpired ||
      hashToken(parsed.data.token) !== user.resetTokenHash
    ) {
      res.status(400).json({
        success: false,
        message: 'Tautan atau token reset kata sandi tidak valid atau kedaluwarsa.',
        data: null,
      });
      return;
    }

    dbStore.updateUser(user.id, {
      passwordHash: hashPassword(parsed.data.newPassword),
      resetTokenHash: null,
      resetExpiresAt: null,
    });
    dbStore.deleteSessionsByUserId(user.id);
    clearAuthCookies(req, res);

    res.json({
      success: true,
      message: 'Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru Anda.',
      data: null,
    });
  });

  router.get('/auth/session', (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);
    if (userId) {
      const user = dbStore.findUserById(userId);
      if (user) {
        res.json({ success: true, data: { authenticated: true, user: toPublicUser(user) } });
        return;
      }
    }

    const refreshCookie = req.cookies?.prenovia_refresh;
    if (refreshCookie) {
      const session = dbStore.findSessionByRefreshHash(hashToken(String(refreshCookie)));
      if (session) {
        const user = dbStore.findUserById(session.userId);
        if (user) {
          dbStore.deleteSessionById(session.id);
          issueUserSession(req, res, user.id, user.email);
          res.json({ success: true, data: { authenticated: true, user: toPublicUser(user) } });
          return;
        }
      }
    }

    res.json({ success: true, data: { authenticated: false, user: null } });
  });

  router.get('/users/me', (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Silakan masuk terlebih dahulu.',
        data: null,
      });
      return;
    }

    const user = dbStore.findUserById(userId);
    if (!user) {
      clearAuthCookies(req, res);
      res.status(401).json({
        success: false,
        message: 'Sesi pengguna tidak valid.',
        data: null,
      });
      return;
    }

    res.json({
      success: true,
      data: { user: toPublicUser(user) },
    });
  });

  router.get('/community/posts', (_req: Request, res: Response) => {
    res.json({
      success: true,
      data: { posts: dbStore.listPublishedPosts() },
    });
  });

  router.post('/community/posts', writeLimiter, (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);
    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Silakan masuk untuk membagikan cerita di komunitas.',
        data: null,
      });
      return;
    }

    const user = dbStore.findUserById(userId);
    if (!user) {
      res.status(401).json({ success: false, message: 'Sesi tidak valid.', data: null });
      return;
    }

    const parsed = createPostSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: formatZodError(parsed.error), data: null });
      return;
    }

    const cleanTitle = sanitizePlainText(parsed.data.title, 120);
    const cleanContent = sanitizePlainText(parsed.data.content, 1500);
    const cleanStage = sanitizePlainText(parsed.data.stageLabel, 50);

    const nameParts = user.name.split(/\s+/).filter(Boolean);
    const maskedDisplay =
      nameParts.length > 1
        ? `${nameParts[0]} ${nameParts[1][0].toUpperCase()}.`
        : nameParts[0] || 'Bunda PRENOVIA';

    const created = dbStore.createCommunityPost({
      id: `post-${crypto.randomUUID()}`,
      authorId: user.id,
      authorDisplay: maskedDisplay,
      stageLabel: cleanStage,
      topic: parsed.data.topic,
      title: cleanTitle,
      excerpt: cleanContent.slice(0, 155) + (cleanContent.length > 155 ? '...' : ''),
      content: cleanContent,
      createdAt: new Date().toISOString(),
      repliesCount: 0,
      helpfulCount: 1,
      isModeratedVerified: false,
      reportCount: 0,
      status: 'published',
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
    const ipHash = hashToken(req.ip || 'anonymous');
    const ok = dbStore.reportCommunityPost(
      postId,
      parsed.data.reason,
      sanitizePlainText(parsed.data.details, 400),
      ipHash,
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

    // Honeypot anti-spam trap: silently succeed without storing if bot fills hidden field
    if (parsed.data.website.trim().length > 0) {
      res.status(200).json({
        success: true,
        message: 'Pesan Anda telah kami terima.',
        data: null,
      });
      return;
    }

    dbStore.saveContactMessage({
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
