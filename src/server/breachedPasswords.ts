import { evaluatePasswordStrength } from '../utils/passwordPolicy';

// Extended server-side breached credential digest patterns (case-insensitive compacted matches)
const SERVER_BREACHED_PATTERNS = [
  '123456789012345',
  'password1234567',
  'admin1234567890',
  'qwerty123456789',
  'supersecretpass',
  'changemechangeme',
  'motherhood12345',
  'prenovia20262027',
  'pregnancy123456',
  'fertility123456',
];

export function validateServerPassword(
  password: string,
  identityHints?: { email?: string; name?: string },
): { ok: boolean; error?: string } {
  const res = evaluatePasswordStrength(password, identityHints);
  if (!res.valid) {
    return { ok: false, error: res.messageId || 'Kata sandi tidak memenuhi standar keamanan.' };
  }
  const compacted = password.toLowerCase().replace(/\s+/g, '');
  if (SERVER_BREACHED_PATTERNS.some((p) => compacted === p)) {
    return {
      ok: false,
      error: 'Kata sandi ini terdeteksi dalam daftar sandi bocor. Gunakan passphrase unik lainnya.',
    };
  }
  return { ok: true };
}
