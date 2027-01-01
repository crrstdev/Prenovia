import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

// Isolate test database & configure deterministic test keys before loading server modules
const TEST_DATA_DIR = `./data-test-${crypto.randomUUID().slice(0, 8)}`;
process.env.DATA_DIR = TEST_DATA_DIR;
process.env.SESSION_SECRET = 'test-session-secret-prenovia-minimum-32-bytes-long-ok';
process.env.ENCRYPTION_KEY = 'test-encryption-key-prenovia-minimum-32-bytes-long-ok';
process.env.ADMIN_BOOTSTRAP_PASSCODE = 'prenovia-bootstrap-test-secret';
process.env.CLIENT_ORIGIN = 'https://prenovia.id';
process.env.AUTH_MAX_FAILED_ATTEMPTS = '5';
process.env.OTP_MAX_ATTEMPTS = '5';

const { createPrenoviaApp } = await import('../../server');
const { sqliteDb } = await import('./database');
const { assertSafeExternalUrl, assertSafeFilePath } = await import('./security');
const { generateRecoveryCodes, generateTotpSecret, verifyTotpCode, decryptSensitiveData } =
  await import('./crypto');
const { sanitizeRichHtml, sanitizeStrictlyPlainText, isSafeHttpUrl } = await import(
  '../utils/htmlSanitizer'
);
const { evaluatePasswordStrength } = await import('../utils/passwordPolicy');

let server: http.Server;
let baseUrl = '';

function parseCookies(setCookieHeaders: string[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const raw of setCookieHeaders) {
    const pair = raw.split(';')[0] || '';
    const eq = pair.indexOf('=');
    if (eq > 0) {
      map[pair.slice(0, eq).trim()] = decodeURIComponent(pair.slice(eq + 1).trim());
    }
  }
  return map;
}

async function apiCall(
  route: string,
  options: {
    method?: string;
    body?: unknown;
    cookies?: Record<string, string>;
    headers?: Record<string, string>;
    omitRequestedWith?: boolean;
  } = {},
) {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.omitRequestedWith ? {} : { 'X-Requested-With': 'XMLHttpRequest' }),
    ...(options.headers || {}),
  };
  if (options.body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.cookies && Object.keys(options.cookies).length > 0) {
    headers['Cookie'] = Object.entries(options.cookies)
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join('; ');
    if (options.cookies.prenovia_csrf && !headers['X-CSRF-Token'] && options.method !== 'GET') {
      headers['X-CSRF-Token'] = options.cookies.prenovia_csrf;
    }
  }

  const res = await fetch(`${baseUrl}${route}`, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const setCookiesRaw = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  const parsedCookies = parseCookies(setCookiesRaw);
  const text = await res.text();
  let json: { success?: boolean; message?: string; data?: Record<string, unknown> } = {};
  try {
    json = JSON.parse(text);
  } catch {
    // Non-JSON response
  }

  return {
    status: res.status,
    headers: res.headers,
    setCookiesRaw,
    cookies: { ...(options.cookies || {}), ...parsedCookies },
    json,
    text,
  };
}

function solveChallengePrompt(prompt: string): string {
  const match = /(\d+)\s*\+\s*(\d+)/.exec(prompt);
  if (!match) return '0';
  return String(Number(match[1]) + Number(match[2]));
}

test.before(async () => {
  const app = createPrenoviaApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}/api/v1`;
      }
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  sqliteDb.close();
  fs.rmSync(path.resolve(process.cwd(), TEST_DATA_DIR), { recursive: true, force: true });
});

test('1. Password Policy & Argon2id: rejects <15 chars, breached passwords, accepts 64+ char passphrases', async () => {
  assert.equal(evaluatePasswordStrength('Pendek123!').valid, false);
  assert.equal(evaluatePasswordStrength('123456789012345').valid, false);
  assert.equal(evaluatePasswordStrength('nadia@prenovia.id-rahasiaku', { email: 'nadia@prenovia.id' }).valid, false);

  const longPassphrase = 'Matahari Pagi Menyinari Taman Bunga Melati Harum Sekali Tahun Ini 2026!';
  assert.ok(longPassphrase.length >= 64);
  assert.equal(evaluatePasswordStrength(longPassphrase).valid, true);

  const shortReg = await apiCall('/auth/register', {
    method: 'POST',
    body: {
      name: 'Short Test',
      email: 'short@example.com',
      password: 'ShortPassword1',
      journeyStage: 'planning',
      acceptTerms: true,
    },
  });
  assert.equal(shortReg.status, 400);

  const breachedReg = await apiCall('/auth/register', {
    method: 'POST',
    body: {
      name: 'Breach Test',
      email: 'breach@example.com',
      password: 'passwordpassword',
      journeyStage: 'planning',
      acceptTerms: true,
    },
  });
  assert.equal(breachedReg.status, 400);
});

test('2. Mass Assignment & Anti-Account-Enumeration & Email Verification Flow', async () => {
  const passphrase = 'Kopi Susu Hangat Pagi Hari Tenang 2026';
  const email = 'nadia.usera@example.com';

  // Attempt mass-assignment role: 'admin' during registration
  const regRes = await apiCall('/auth/register', {
    method: 'POST',
    body: {
      name: 'Nadia Kusuma',
      email,
      password: passphrase,
      journeyStage: 'pregnant',
      acceptTerms: true,
      role: 'admin',
    },
  });
  assert.equal(regRes.status, 201);
  assert.equal(regRes.json.data?.requiresVerification, true);
  assert.equal((regRes.json.data?.user as { role?: string })?.role, 'member');
  const demoCode = String(regRes.json.data?.verificationDemoCode || '');
  assert.equal(demoCode.length, 6);

  // Duplicate email registration must NOT leak 409 Conflict (anti-enumeration)
  const dupRes = await apiCall('/auth/register', {
    method: 'POST',
    body: {
      name: 'Probe',
      email,
      password: passphrase,
      journeyStage: 'planning',
      acceptTerms: true,
    },
  });
  assert.equal(dupRes.status, 201);
  assert.equal(dupRes.json.data?.verificationDemoCode, undefined);

  // Verify email OTP
  const verifyRes = await apiCall('/auth/verify-email', {
    method: 'POST',
    body: { email, code: demoCode },
  });
  assert.equal(verifyRes.status, 200);
  assert.ok(verifyRes.cookies.prenovia_access);
  assert.ok(verifyRes.cookies.prenovia_refresh);
  assert.ok(verifyRes.cookies.prenovia_csrf);

  // Confirm raw SQLite stored Argon2id hash (never plaintext)
  const userRow = sqliteDb.findUserByEmail(email);
  assert.ok(userRow?.passwordHash.startsWith('$argon2id$'));
  assert.equal(userRow?.role, 'member');
});

test('3. OTP Brute Force Protection invalidates code after 5 failed guesses', async () => {
  const email = 'otp.test@example.com';
  await apiCall('/auth/register', {
    method: 'POST',
    headers: { 'X-Device-Id': 'otp-dev-1' },
    body: {
      name: 'OTP Uji',
      email,
      password: 'Daun Hijau Segar Embun Pagi 2026',
      journeyStage: 'fertility',
      acceptTerms: true,
    },
  });

  // Note: 3rd+ registration from same IP triggers adaptive challenge -> verify via /auth/challenge if needed
  const otpUser = sqliteDb.findUserByEmail(email);
  if (!otpUser) {
    // Handle adaptive challenge triggered by >2 registrations on 127.0.0.1
    const chRes = await apiCall('/auth/challenge?action=register');
    const challenge = chRes.json.data?.challenge as { challengeToken: string; promptId: string };
    const reg2 = await apiCall('/auth/register', {
      method: 'POST',
      body: {
        name: 'OTP Uji',
        email,
        password: 'Daun Hijau Segar Embun Pagi 2026',
        journeyStage: 'fertility',
        acceptTerms: true,
        challengeToken: challenge.challengeToken,
        challengeAnswer: solveChallengePrompt(challenge.promptId),
      },
    });
    assert.equal(reg2.status, 201);
  }

  for (let i = 0; i < 5; i += 1) {
    const badOtp = await apiCall('/auth/verify-email', {
      method: 'POST',
      body: { email, code: '000000' },
    });
    assert.equal(badOtp.status, 400);
  }

  const blockedOtp = await apiCall('/auth/verify-email', {
    method: 'POST',
    body: { email, code: '000000' },
  });
  assert.equal(blockedOtp.status, 429);
});

test('4. Bot Registration Honeypot Silently Blocks Automated Submissions', async () => {
  const botRes = await apiCall('/auth/register', {
    method: 'POST',
    body: {
      name: 'Spam Bot',
      email: 'bot-trap@example.com',
      password: 'BotPasswordHarusDiBlokir2026',
      journeyStage: 'planning',
      acceptTerms: true,
      website: 'https://spam-links.example',
    },
  });
  assert.equal(botRes.status, 201);
  assert.equal(sqliteDb.findUserByEmail('bot-trap@example.com'), undefined);
});

test('5. CSRF, Origin, CORS & Security Headers Enforcement', async () => {
  // Missing X-Requested-With on POST must return 403
  const missingHeader = await apiCall('/contact', {
    method: 'POST',
    omitRequestedWith: true,
    body: {
      name: 'Tester',
      email: 't@example.com',
      subject: 'Uji Keamanan',
      message: 'Menguji perlindungan CSRF server PRENOVIA.',
    },
  });
  assert.equal(missingHeader.status, 403);

  // Unknown CORS origin preflight rejected cleanly (never '*')
  const badCors = await apiCall('/auth/login', {
    method: 'OPTIONS',
    headers: { Origin: 'https://evil-attacker.example' },
  });
  assert.equal(badCors.status, 403);
  assert.equal(badCors.headers.get('access-control-allow-origin'), null);

  // Verify hardened HTTP headers on GET /health
  const health = await apiCall('/health');
  assert.equal(health.status, 200);
  assert.equal(health.headers.get('x-powered-by'), null);
  assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
  assert.ok(health.headers.get('content-security-policy')?.includes("object-src 'none'"));
  assert.ok(health.headers.get('content-security-policy')?.includes('trusted-types prenovia-dompurify'));
});

test('6. Refresh Token Rotation, Reuse Detection (Family Revocation) & IDOR Isolation', async () => {
  // User A logs in
  const chRes = await apiCall('/auth/challenge?action=login');
  const ch = chRes.json.data?.challenge as { challengeToken: string; promptId: string };
  const loginA = await apiCall('/auth/login', {
    method: 'POST',
    body: {
      email: 'nadia.usera@example.com',
      password: 'Kopi Susu Hangat Pagi Hari Tenang 2026',
      challengeToken: ch?.challengeToken,
      challengeAnswer: ch ? solveChallengePrompt(ch.promptId) : undefined,
    },
  });
  assert.equal(loginA.status, 200);
  const cookiesA = loginA.cookies;

  // Mismatched CSRF cookie vs header rejected with 403
  const badCsrf = await apiCall('/user/profile', {
    method: 'PATCH',
    cookies: cookiesA,
    headers: { 'X-CSRF-Token': 'forged-token-value' },
    body: { name: 'Hacked' },
  });
  assert.equal(badCsrf.status, 403);

  // User A saves encrypted health record (AES-256-GCM at rest)
  const syncRes = await apiCall('/sync/push', {
    method: 'POST',
    cookies: cookiesA,
    body: {
      records: [
        {
          id: 'cycle-secret-1',
          recordType: 'fertility_cycle',
          data: { cycleDay: 14, note: 'Rahasia Medis Sensitif Bunda Nadia' },
        },
      ],
    },
  });
  assert.equal(syncRes.status, 200);

  // Inspect raw SQLite bytes to confirm plaintext health note is NEVER stored in plaintext
  const rawDb = new DatabaseSync(sqliteDb.dbPath);
  const encRow = rawDb
    .prepare('SELECT encrypted_payload FROM health_records WHERE id = ?')
    .get('cycle-secret-1') as { encrypted_payload: string };
  rawDb.close();
  assert.ok(encRow.encrypted_payload.startsWith('v1.'));
  assert.equal(encRow.encrypted_payload.includes('Rahasia Medis Sensitif'), false);
  assert.ok(decryptSensitiveData(encRow.encrypted_payload).includes('Rahasia Medis Sensitif'));

  // Register & verify User B
  const chRegB = await apiCall('/auth/challenge?action=register');
  const chB = chRegB.json.data?.challenge as { challengeToken: string; promptId: string };
  const regB = await apiCall('/auth/register', {
    method: 'POST',
    body: {
      name: 'User B',
      email: 'userb@example.com',
      password: 'Langit Biru Cerah Sore Hari 2026',
      journeyStage: 'planning',
      acceptTerms: true,
      challengeToken: chB.challengeToken,
      challengeAnswer: solveChallengePrompt(chB.promptId),
    },
  });
  assert.equal(regB.status, 201);
  const verB = await apiCall('/auth/verify-email', {
    method: 'POST',
    body: { email: 'userb@example.com', code: String(regB.json.data?.verificationDemoCode) },
  });
  assert.equal(verB.status, 200);
  const cookiesB = verB.cookies;

  // IDOR Check: User B cannot pull or delete User A's encrypted record or sessions
  const pullB = await apiCall('/sync/pull', { cookies: cookiesB });
  assert.equal((pullB.json.data?.records as unknown[]).length, 0);

  const delAFromB = await apiCall('/sync/records/cycle-secret-1', {
    method: 'DELETE',
    cookies: cookiesB,
  });
  assert.equal(delAFromB.status, 404);

  // Refresh Token Rotation + Reuse Detection Check for User A
  const oldRefreshCookie = cookiesA.prenovia_refresh;
  const rot1 = await apiCall('/auth/refresh', {
    method: 'POST',
    cookies: cookiesA,
  });
  assert.equal(rot1.status, 200);
  assert.notEqual(rot1.cookies.prenovia_refresh, oldRefreshCookie);

  // Replay the old rotated refresh token -> triggers family-wide revocation (401)
  const replayRes = await apiCall('/auth/refresh', {
    method: 'POST',
    cookies: { ...cookiesA, prenovia_refresh: oldRefreshCookie },
  });
  assert.equal(replayRes.status, 401);

  // Subsequent attempt using the legitimate newer refresh token in that family is now ALSO revoked!
  const afterReplay = await apiCall('/auth/refresh', {
    method: 'POST',
    cookies: rot1.cookies,
  });
  assert.equal(afterReplay.status, 401);
});

test('7. Single-Use Password Reset Token, Anti-Enumeration & SQLi/XSS Sanitization', async () => {
  // SQL Injection payload in login email/password must not bypass auth or expose SQL errors
  const sqliRes = await apiCall('/auth/login', {
    method: 'POST',
    body: {
      email: "admin@example.com",
      password: "' OR '1'='1'; DROP TABLE users;--",
    },
  });
  assert.notEqual(sqliRes.status, 200);
  assert.notEqual(sqliRes.status, 500);

  // Generic forgot-password response for unknown vs known email
  const unknownForgot = await apiCall('/auth/forgot-password', {
    method: 'POST',
    body: { email: 'does-not-exist@example.com' },
  });
  const knownForgot = await apiCall('/auth/forgot-password', {
    method: 'POST',
    body: { email: 'userb@example.com' },
  });
  assert.equal(unknownForgot.status, 200);
  assert.equal(knownForgot.status, 200);
  assert.equal(unknownForgot.json.message, knownForgot.json.message);

  const resetToken = String(knownForgot.json.data?.resetDemoToken);
  const nextPass = 'Anggrek Putih Mekar Indah Pagi 2027';
  const reset1 = await apiCall('/auth/reset-password', {
    method: 'POST',
    body: { email: 'userb@example.com', token: resetToken, newPassword: nextPass },
  });
  assert.equal(reset1.status, 200);

  // Single-use check: reusing token must fail
  const reset2 = await apiCall('/auth/reset-password', {
    method: 'POST',
    body: { email: 'userb@example.com', token: resetToken, newPassword: 'Sandi Lain Yang Panjang 2027!' },
  });
  assert.equal(reset2.status, 400);

  // XSS & URL validation helpers
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl('https://prenovia.id/id/edukasi'), true);
  assert.equal(
    sanitizeStrictlyPlainText('<script>alert(1)</script>Halo Bunda').includes('<script'),
    false,
  );
  assert.equal(sanitizeRichHtml('<p>Aman</p><img src=x onerror=alert(1)>').includes('onerror'), false);
});

test('8. Brute Force Lockout, Credential Stuffing Detection & Password Spraying Detection', async () => {
  // Brute force > 5 failed logins on User B -> temporary escalating lockout (HTTP 429)
  const target = 'userb@example.com';
  let lockedOut = false;
  for (let i = 0; i < 8; i += 1) {
    const res = await apiCall('/auth/login', {
      method: 'POST',
      headers: { 'X-Device-Id': `bf-dev-${i}` },
      body: { email: target, password: `WrongPassAttempt_${i}_12345` },
    });
    if (res.status === 403 && res.json.data?.challenge) {
      const ch = res.json.data.challenge as { challengeToken: string; promptId: string };
      const retry = await apiCall('/auth/login', {
        method: 'POST',
        headers: { 'X-Device-Id': `bf-dev-${i}` },
        body: {
          email: target,
          password: `WrongPassAttempt_${i}_12345`,
          challengeToken: ch.challengeToken,
          challengeAnswer: solveChallengePrompt(ch.promptId),
        },
      });
      if (retry.status === 429) lockedOut = true;
    } else if (res.status === 429) {
      lockedOut = true;
    }
  }
  assert.equal(lockedOut, true);

  // Simulate multi-account password spraying & multi-IP stuffing in SQLite signal analyzer
  const nowEmailHash = 'stuffing-target-hash';
  for (let i = 1; i <= 5; i += 1) {
    sqliteDb.recordAuthAttempt({
      emailHash: nowEmailHash,
      ipHash: `ip-hash-${i}`,
      subnetHash: `sub-hash-${i}`,
      deviceHash: `dev-hash-${i}`,
      success: false,
    });
  }
  const signals = sqliteDb.analyzeAttackSignals({
    emailHash: nowEmailHash,
    ipHash: 'ip-hash-1',
    subnetHash: 'sub-hash-1',
    windowMinutes: 15,
  });
  assert.ok(signals.distinctIpsOnAccount >= 4);
});

test('9. Admin Bootstrap with Mandatory TOTP MFA & Security Dashboard Audit Access', async () => {
  // Member cannot view security summary
  const chRes = await apiCall('/auth/challenge?action=login');
  const ch = chRes.json.data?.challenge as { challengeToken: string; promptId: string };
  const memberLogin = await apiCall('/auth/login', {
    method: 'POST',
    body: {
      email: 'nadia.usera@example.com',
      password: 'Kopi Susu Hangat Pagi Hari Tenang 2026',
      challengeToken: ch?.challengeToken,
      challengeAnswer: ch ? solveChallengePrompt(ch.promptId) : undefined,
    },
  });
  assert.equal(memberLogin.status, 200);

  const memberAdminTry = await apiCall('/admin/security/summary', {
    cookies: memberLogin.cookies,
  });
  assert.equal(memberAdminTry.status, 403);

  // First-run admin bootstrap with configured passcode
  const boot = await apiCall('/admin/bootstrap', {
    method: 'POST',
    body: {
      name: 'Security Lead',
      email: 'admin@prenovia.id',
      password: 'Cahaya Pelangi Senja Menyapa Bumi 2026',
      passcode: process.env.ADMIN_BOOTSTRAP_PASSCODE,
    },
  });
  assert.equal(boot.status, 201);
  assert.equal((boot.json.data?.user as { mfaEnabled?: boolean })?.mfaEnabled, true);
  assert.ok(String(boot.json.data?.mfaSecret).length >= 16);

  // Verify admin can view summary & trigger encrypted backup
  const summaryRes = await apiCall('/admin/security/summary', { cookies: boot.cookies });
  assert.equal(summaryRes.status, 200);
  assert.ok(Array.isArray(summaryRes.json.data?.recentEvents));

  const backupRes = await apiCall('/admin/security/backup', {
    method: 'POST',
    cookies: boot.cookies,
  });
  assert.equal(backupRes.status, 200);

  // Verify TOTP helper & SSRF/Path Traversal guards
  const totpSecret = generateTotpSecret();
  assert.equal(verifyTotpCode(totpSecret, '000000'), false);
  assert.equal(generateRecoveryCodes(4).length, 4);
  assert.throws(() => assertSafeExternalUrl('http://127.0.0.1:8080/internal'));
  assert.throws(() => assertSafeExternalUrl('https://169.254.169.254/latest/meta-data/'));
  assert.throws(() => assertSafeFilePath('/app/data', '../../etc/passwd'));
});
