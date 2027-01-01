import crypto from 'node:crypto';
import { argon2idAsync } from '@noble/hashes/argon2.js';

// Isolated fallback keys in memory only (never stored in SQLite DB or source files)
const EPHEMERAL_ENCRYPTION_KEY = crypto.randomBytes(32);

function getArgon2Config(): { m: number; t: number; p: number } {
  const memEnv = Number(process.env.ARGON2_MEMORY_COST || 19456);
  const timeEnv = Number(process.env.ARGON2_TIME_COST || 2);
  const parEnv = Number(process.env.ARGON2_PARALLELISM || 1);
  return {
    m: Number.isFinite(memEnv) && memEnv >= 19456 ? memEnv : 19456,
    t: Number.isFinite(timeEnv) && timeEnv >= 2 ? timeEnv : 2,
    p: Number.isFinite(parEnv) && parEnv >= 1 ? parEnv : 1,
  };
}

function getEncryptionKey(): Buffer {
  const raw = process.env.ENCRYPTION_KEY?.trim();
  if (raw) {
    if (/^[0-9a-fA-F]{64}$/.test(raw)) {
      return Buffer.from(raw, 'hex');
    }
    try {
      const b64 = Buffer.from(raw, 'base64');
      if (b64.length >= 32) {
        return b64.subarray(0, 32);
      }
    } catch {
      // fall through to HKDF
    }
    return Buffer.from(
      crypto.hkdfSync(
        'sha256',
        Buffer.from(raw, 'utf8'),
        Buffer.from('prenovia-aes-salt'),
        Buffer.from('health-data-v1'),
        32,
      ),
    );
  }
  return EPHEMERAL_ENCRYPTION_KEY;
}

export async function hashPasswordArgon2id(password: string): Promise<string> {
  const { m, t, p } = getArgon2Config();
  const salt = crypto.randomBytes(16);
  const derived = await argon2idAsync(password, salt, { m, t, p, dkLen: 32 });
  const saltB64 = salt.toString('base64').replace(/=+$/g, '');
  const hashB64 = Buffer.from(derived).toString('base64').replace(/=+$/g, '');
  return `$argon2id$v=19$m=${m},t=${t},p=${p}$${saltB64}$${hashB64}`;
}

export async function verifyPasswordHash(
  password: string,
  storedHash: string,
): Promise<{ valid: boolean; needsRehash: boolean }> {
  if (!storedHash || typeof storedHash !== 'string') {
    return { valid: false, needsRehash: false };
  }

  // Standard PHC Argon2id hash: $argon2id$v=19$m=<m>,t=<t>,p=<p>$<salt>$<hash>
  if (storedHash.startsWith('$argon2id$')) {
    try {
      const parts = storedHash.split('$');
      if (parts.length !== 6) {
        return { valid: false, needsRehash: false };
      }
      const paramPairs = Object.fromEntries(
        parts[3].split(',').map((kv) => {
          const [k, v] = kv.split('=');
          return [k, Number(v)];
        }),
      );
      const m = Number(paramPairs.m);
      const t = Number(paramPairs.t);
      const p = Number(paramPairs.p);
      if (!Number.isFinite(m) || !Number.isFinite(t) || !Number.isFinite(p) || m < 1024 || t < 1 || p < 1) {
        return { valid: false, needsRehash: false };
      }

      const salt = Buffer.from(parts[4], 'base64');
      const expected = Buffer.from(parts[5], 'base64');
      if (salt.length < 8 || expected.length < 16) {
        return { valid: false, needsRehash: false };
      }

      const actual = Buffer.from(
        await argon2idAsync(password, salt, { m, t, p, dkLen: expected.length }),
      );
      const valid =
        actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
      const target = getArgon2Config();
      const needsRehash = valid && (m < target.m || t < target.t || p < target.p);
      return { valid, needsRehash };
    } catch {
      return { valid: false, needsRehash: false };
    }
  }

  // Legacy scrypt fallback for seamless zero-data-loss migration (immediately upgraded on login)
  const parts = storedHash.split(':');
  if (parts.length === 2 && parts[0] && parts[1]) {
    try {
      const expected = Buffer.from(parts[1], 'hex');
      const actual = crypto.scryptSync(password, parts[0], 64);
      if (expected.length === actual.length && crypto.timingSafeEqual(expected, actual)) {
        return { valid: true, needsRehash: true };
      }
    } catch {
      return { valid: false, needsRehash: false };
    }
  }

  return { valid: false, needsRehash: false };
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function encryptSensitiveData(plaintext: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12); // Unique 96-bit nonce per record
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `v1.${iv.toString('base64url')}.${authTag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

export function decryptSensitiveData(ciphertext: string): string {
  const parts = ciphertext.split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') {
    throw new Error('Format ciphertext tidak valid.');
  }
  const [, ivB64, tagB64, dataB64] = parts;
  const key = getEncryptionKey();
  const iv = Buffer.from(ivB64, 'base64url');
  const authTag = Buffer.from(tagB64, 'base64url');
  const encrypted = Buffer.from(dataB64, 'base64url');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString('utf8');
}

// RFC 6238 TOTP MFA (Zero external dependencies, Base32 + HMAC-SHA1)
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Encode(buf: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = '';
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

export function base32Decode(input: string): Buffer {
  const clean = input.toUpperCase().replace(/=+$/g, '').replace(/\s+/g, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) {
      throw new Error('Invalid base32 character');
    }
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotpSecret(): string {
  return base32Encode(crypto.randomBytes(20));
}

export function buildOtpAuthUri(email: string, secret: string, issuer = 'PRENOVIA'): string {
  const label = encodeURIComponent(`${issuer}:${email}`);
  return `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
}

export function generateTotpCode(secret: string, timestampMs = Date.now(), stepSeconds = 30): string {
  const key = base32Decode(secret);
  const counter = Math.floor(timestampMs / 1000 / stepSeconds);
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeBigUInt64BE(BigInt(counter));
  const hmac = crypto.createHmac('sha1', key).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(binary % 1_000_000).padStart(6, '0');
}

export function verifyTotpCode(secret: string, code: string, windowSteps = 1): boolean {
  const clean = code.trim();
  if (!/^\d{6}$/.test(clean)) return false;
  const now = Date.now();
  for (let offset = -windowSteps; offset <= windowSteps; offset += 1) {
    const candidate = generateTotpCode(secret, now + offset * 30_000);
    if (
      candidate.length === clean.length &&
      crypto.timingSafeEqual(Buffer.from(candidate, 'utf8'), Buffer.from(clean, 'utf8'))
    ) {
      return true;
    }
  }
  return false;
}

export function generateRecoveryCodes(count = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const raw = crypto.randomBytes(5).toString('hex').toUpperCase();
    codes.push(`${raw.slice(0, 5)}-${raw.slice(5, 10)}`);
  }
  return codes;
}
