export const PASSWORD_MIN_LENGTH = 15;
export const PASSWORD_MAX_LENGTH = 128;

// Common leaked / trivial passwords & passphrases blocked across client & server
const COMMON_COMPROMISED_PASSWORDS = new Set<string>([
  '123456789012345',
  '1234567890123456',
  'passwordpassword',
  'password12345678',
  'qwertyuiop12345',
  'qwertyuiopasdfg',
  'letmeinletmein1',
  'adminadminadmin',
  'welcome12345678',
  'prenovia1234567',
  'prenoviamotherhood',
  'ibuhamil1234567',
  'programhamil123',
  'aaaaaaaaaaaaaaa',
  '000000000000000',
  '111111111111111',
  'correcthorsebatterystaple',
  'iloveyouiloveyou',
  'abcdefg12345678',
]);

export interface PasswordValidationResult {
  valid: boolean;
  score: 0 | 1 | 2 | 3 | 4;
  labelId: string;
  labelEn: string;
  reasonCode?: 'too_short' | 'too_long' | 'compromised' | 'repetitive' | 'contains_identity';
  messageId?: string;
  messageEn?: string;
}

export function normalizePasswordCandidate(input: string): string {
  return input.toLowerCase().replace(/\s+/g, '');
}

export function isCompromisedPassword(password: string): boolean {
  const lowered = password.toLowerCase();
  const compacted = normalizePasswordCandidate(password);
  if (COMMON_COMPROMISED_PASSWORDS.has(lowered) || COMMON_COMPROMISED_PASSWORDS.has(compacted)) {
    return true;
  }
  if (/^(.)\1{6,}$/.test(compacted)) {
    return true;
  }
  if (/^(0123456789|9876543210|abcdefghij|qwertyuiop)+/i.test(compacted) && new Set(compacted).size < 6) {
    return true;
  }
  return false;
}

export function evaluatePasswordStrength(
  password: string,
  identityHints?: { email?: string; name?: string },
): PasswordValidationResult {
  const length = password.length;

  if (length === 0) {
    return {
      valid: false,
      score: 0,
      labelId: 'Belum diisi',
      labelEn: 'Empty',
      reasonCode: 'too_short',
      messageId: `Kata sandi minimal ${PASSWORD_MIN_LENGTH} karakter.`,
      messageEn: `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`,
    };
  }

  if (length > PASSWORD_MAX_LENGTH) {
    return {
      valid: false,
      score: 1,
      labelId: 'Terlalu panjang',
      labelEn: 'Too long',
      reasonCode: 'too_long',
      messageId: `Kata sandi maksimal ${PASSWORD_MAX_LENGTH} karakter.`,
      messageEn: `Password must be at most ${PASSWORD_MAX_LENGTH} characters.`,
    };
  }

  if (isCompromisedPassword(password)) {
    return {
      valid: false,
      score: 1,
      labelId: 'Terdeteksi lemah / pernah bocor',
      labelEn: 'Known breached / trivial password',
      reasonCode: 'compromised',
      messageId: 'Kata sandi ini terdeteksi dalam daftar sandi bocor atau terlalu mudah ditebak.',
      messageEn: 'This password appears on a compromised password list or is too predictable.',
    };
  }

  const uniqueChars = new Set(password).size;
  if (length >= PASSWORD_MIN_LENGTH && uniqueChars < 5) {
    return {
      valid: false,
      score: 1,
      labelId: 'Terlalu repetitif',
      labelEn: 'Too repetitive',
      reasonCode: 'repetitive',
      messageId: 'Gunakan variasi karakter atau rangkaian beberapa kata yang lebih beragam.',
      messageEn: 'Use a more varied mix of words or characters.',
    };
  }

  const compactedLower = password.toLowerCase();
  if (identityHints?.email) {
    const emailLocal = identityHints.email.split('@')[0]?.trim().toLowerCase() || '';
    if (emailLocal.length >= 4 && compactedLower.includes(emailLocal)) {
      return {
        valid: false,
        score: 1,
        labelId: 'Mengandung alamat email',
        labelEn: 'Contains email',
        reasonCode: 'contains_identity',
        messageId: 'Hindari menggunakan bagian alamat email Anda sebagai kata sandi.',
        messageEn: 'Avoid including parts of your email address inside your password.',
      };
    }
  }
  if (identityHints?.name) {
    const nameTokens = identityHints.name
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 4);
    if (nameTokens.some((tok) => compactedLower.includes(tok))) {
      return {
        valid: false,
        score: 1,
        labelId: 'Mengandung nama pribadi',
        labelEn: 'Contains personal name',
        reasonCode: 'contains_identity',
        messageId: 'Hindari menggunakan nama pribadi Anda di dalam kata sandi.',
        messageEn: 'Avoid including your personal name inside your password.',
      };
    }
  }

  if (length < PASSWORD_MIN_LENGTH) {
    return {
      valid: false,
      score: length >= 10 ? 2 : 1,
      labelId: `Kurang ${PASSWORD_MIN_LENGTH - length} karakter`,
      labelEn: `${PASSWORD_MIN_LENGTH - length} more characters needed`,
      reasonCode: 'too_short',
      messageId: `Kata sandi minimal ${PASSWORD_MIN_LENGTH} karakter (mendukung passphrase).`,
      messageEn: `Minimum ${PASSWORD_MIN_LENGTH} characters (passphrases supported).`,
    };
  }

  // Score calculation prioritizing length & entropy (passphrase friendly, zero forced regex rules)
  const wordCount = password.trim().split(/\s+/).filter(Boolean).length;
  let score: 0 | 1 | 2 | 3 | 4 = 3;
  if (length >= 22 || (length >= 18 && uniqueChars >= 10) || (wordCount >= 4 && length >= 18)) {
    score = 4;
  }

  return {
    valid: true,
    score,
    labelId: score === 4 ? 'Sangat Kuat (Passphrase Aman)' : 'Kuat',
    labelEn: score === 4 ? 'Very Strong (Passphrase)' : 'Strong',
  };
}
