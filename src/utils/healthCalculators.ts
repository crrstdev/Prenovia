import type { FertilityEstimate, PregnancyProgress } from '../types/prenovia';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function parseIsoDateUtc(dateStr: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    throw new Error('Format tanggal tidak valid. Gunakan YYYY-MM-DD.');
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error('Tanggal kalender tidak valid.');
  }
  return date;
}

function formatIsoDateUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDaysUtc(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

/**
 * Estimates fertile window and ovulation date based on standard luteal phase (14 days).
 * Informational only — not a medical diagnosis or contraceptive guarantee.
 */
export function calculateFertilityWindow(
  lastPeriodDate: string,
  cycleLengthDays: number,
): FertilityEstimate {
  if (!Number.isFinite(cycleLengthDays) || cycleLengthDays < 21 || cycleLengthDays > 45) {
    throw new Error('Panjang siklus harus antara 21 hingga 45 hari.');
  }

  const lmp = parseIsoDateUtc(lastPeriodDate);
  const lutealPhaseDays = 14;
  const ovulationOffset = cycleLengthDays - lutealPhaseDays;
  const ovulation = addDaysUtc(lmp, ovulationOffset);
  const fertileStart = addDaysUtc(ovulation, -5);
  const fertileEnd = addDaysUtc(ovulation, 1);
  const nextPeriod = addDaysUtc(lmp, cycleLengthDays);

  return {
    lastPeriodDate: formatIsoDateUtc(lmp),
    cycleLengthDays,
    ovulationDate: formatIsoDateUtc(ovulation),
    fertileStartDate: formatIsoDateUtc(fertileStart),
    fertileEndDate: formatIsoDateUtc(fertileEnd),
    nextPeriodDate: formatIsoDateUtc(nextPeriod),
    lutealPhaseDays,
  };
}

const TRIMESTER_SUMMARIES_ID: Record<1 | 2 | 3, string> = {
  1: 'Trimester 1 berfokus pada pembentukan organ dasar janin, pemenuhan asam folat, dan pemeriksaan awal dokter kandungan.',
  2: 'Trimester 2 ditandai pertumbuhan tulang, gerakan janin mulai terasa, serta skrining anatomi melalui USG.',
  3: 'Trimester 3 berfokus pada pematangan paru-paru dan berat badan janin serta persiapan fisik dan perlengkapan persalinan.',
};

const TRIMESTER_SUMMARIES_EN: Record<1 | 2 | 3, string> = {
  1: 'First trimester centers on early organ formation, daily folic acid intake, and your initial prenatal visit.',
  2: 'Second trimester brings bone growth, first gentle fetal movements, and an anatomical ultrasound screening.',
  3: 'Third trimester focuses on fetal lung and weight maturation alongside calm physical and birth-bag preparation.',
};

export function getTrimesterSummary(trimester: 1 | 2 | 3, locale: 'id' | 'en' = 'id'): string {
  return locale === 'en' ? TRIMESTER_SUMMARIES_EN[trimester] : TRIMESTER_SUMMARIES_ID[trimester];
}

/**
 * Estimates gestational age and HPL (Hari Perkiraan Lahir) using Naegele's rule (280 days from LMP).
 */
export function calculatePregnancyProgress(
  lastPeriodDate: string,
  referenceDateStr?: string,
  locale: 'id' | 'en' = 'id',
): PregnancyProgress {
  const lmp = parseIsoDateUtc(lastPeriodDate);
  const ref = referenceDateStr
    ? parseIsoDateUtc(referenceDateStr)
    : parseIsoDateUtc(new Date().toISOString().slice(0, 10));

  const diffDays = Math.floor((ref.getTime() - lmp.getTime()) / MS_PER_DAY);
  if (diffDays < 0) {
    throw new Error(
      locale === 'en'
        ? 'Last menstrual period date cannot be in the future.'
        : 'Tanggal HPHT tidak boleh berada di masa depan.',
    );
  }
  if (diffDays > 300) {
    throw new Error(
      locale === 'en'
        ? 'Gestational range exceeds 42 weeks. Please consult your OB/GYN directly.'
        : 'Rentang usia kehamilan melebihi 42 minggu. Konsultasikan langsung dengan dokter.',
    );
  }

  const gestationalWeeks = Math.floor(diffDays / 7);
  const gestationalDays = diffDays % 7;
  const estimatedDueDate = formatIsoDateUtc(addDaysUtc(lmp, 280));

  let trimester: 1 | 2 | 3 = 1;
  if (gestationalWeeks >= 28) {
    trimester = 3;
  } else if (gestationalWeeks >= 14) {
    trimester = 2;
  }

  const progressPercent = Math.min(100, Math.max(0, Math.round((diffDays / 280) * 100)));

  return {
    lastPeriodDate: formatIsoDateUtc(lmp),
    referenceDate: formatIsoDateUtc(ref),
    gestationalWeeks,
    gestationalDays,
    totalDays: diffDays,
    trimester,
    estimatedDueDate,
    progressPercent,
    milestoneSummary: getTrimesterSummary(trimester, locale),
  };
}

export function formatLocalizedDate(isoDate: string, locale: 'id' | 'en' = 'id'): string {
  const date = parseIsoDateUtc(isoDate);
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatIndonesianDate(isoDate: string): string {
  return formatLocalizedDate(isoDate, 'id');
}

export function sanitizePlainText(input: string, maxLength = 2000): string {
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
