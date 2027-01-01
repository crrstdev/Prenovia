export enum EducationCategory {
  ALL = 'Semua Kategori',
  FEMALE_FERTILITY = 'Kesuburan Wanita',
  REPRODUCTIVE_HEALTH = 'Kesehatan Reproduksi',
  PREGNANCY_PLANNING = 'Program Kehamilan',
  TRIMESTER_1 = 'Kehamilan Trimester 1',
  TRIMESTER_2 = 'Kehamilan Trimester 2',
  TRIMESTER_3 = 'Kehamilan Trimester 3',
  BIRTH_PREP = 'Persiapan Persalinan',
  BABY_CARE = 'Perawatan Bayi',
}

export interface MedicalReference {
  title: string;
  organization: string;
  year: string;
  url: string;
}

export interface EducationArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: Exclude<EducationCategory, EducationCategory.ALL>;
  publishedAt: string;
  readMinutes: number;
  authorName: string;
  authorRole: string;
  reviewerName: string;
  featured?: boolean;
  imagePath?: string;
  imageAlt?: string;
  visualTheme: 'rose' | 'lavender' | 'plum';
  keyTakeaways: string[];
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
  references: MedicalReference[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  journeyStage: 'fertility' | 'planning' | 'pregnant' | 'postpartum';
  createdAt: string;
  role?: 'member' | 'admin';
  mfaEnabled?: boolean;
}

export interface ActiveSessionInfo {
  id: string;
  userAgentSummary: string;
  rememberSession: boolean;
  createdAt: string;
  lastSeenAt: string;
  idleExpiresAt: string;
  absoluteExpiresAt: string;
  isCurrent: boolean;
}

export interface AdaptiveChallengePayload {
  challengeToken: string;
  promptId: string;
  promptEn: string;
  expiresInSeconds: number;
}

export interface SecurityEventDto {
  id: string;
  eventType: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  route: string;
  alertTriggered: boolean;
  createdAt: string;
  details: Record<string, unknown>;
}

export interface SecurityDashboardSummaryDto {
  metrics: {
    totalEvents24h: number;
    highCriticalAlerts24h: number;
    failedLogins24h: number;
    activeLockouts: number;
    activeSessionsCount: number;
    encryptedHealthRecordsCount: number;
    mfaEnabledUsersCount: number;
    totalUsersCount: number;
  };
  recentEvents: SecurityEventDto[];
  adminBootstrapRequired?: boolean;
}

export interface SyncHealthRecordItem {
  id: string;
  recordType: 'fertility_cycle' | 'pregnancy_log' | 'birth_checklist' | 'daily_notes';
  data: Record<string, unknown>;
  updatedAt: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorDisplay: string;
  stageLabel: string;
  topic: 'Cerita Kehamilan' | 'Pengalaman Promil' | 'Diskusi Edukatif' | 'Info Komunitas';
  title: string;
  excerpt: string;
  content: string;
  createdAt: string;
  repliesCount: number;
  helpfulCount: number;
  isModeratedVerified: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface FertilityEstimate {
  lastPeriodDate: string;
  cycleLengthDays: number;
  ovulationDate: string;
  fertileStartDate: string;
  fertileEndDate: string;
  nextPeriodDate: string;
  lutealPhaseDays: number;
}

export interface PregnancyProgress {
  lastPeriodDate: string;
  referenceDate: string;
  gestationalWeeks: number;
  gestationalDays: number;
  totalDays: number;
  trimester: 1 | 2 | 3;
  estimatedDueDate: string;
  progressPercent: number;
  milestoneSummary: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}
