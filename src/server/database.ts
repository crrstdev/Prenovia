import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { CommunityPost, UserProfile } from '../types/prenovia';
import {
  decryptSensitiveData,
  encryptSensitiveData,
  hashToken,
} from './crypto';

export type UserRole = 'member' | 'admin';

export interface StoredUserRow {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  journeyStage: UserProfile['journeyStage'];
  emailVerified: boolean;
  consentAcceptedAt: string | null;
  verificationCodeHash: string | null;
  verificationExpiresAt: string | null;
  verificationAttempts: number;
  verificationSendCount: number;
  verificationWindowStart: string | null;
  resetTokenHash: string | null;
  resetExpiresAt: string | null;
  resetUsed: boolean;
  mfaEnabled: boolean;
  mfaSecretEncrypted: string | null;
  mfaRecoveryHashesJson: string | null;
  failedLoginCount: number;
  lockedUntil: string | null;
  lockoutTier: number;
  lastLoginAt: string | null;
  lastLoginIpHash: string | null;
  lastLoginDeviceHash: string | null;
  createdAt: string;
}

export interface StoredSessionRow {
  id: string;
  userId: string;
  tokenFamilyId: string;
  refreshTokenHash: string;
  usedAt: string | null;
  revokedAt: string | null;
  idleExpiresAt: string;
  absoluteExpiresAt: string;
  rememberSession: boolean;
  ipHash: string;
  deviceHash: string;
  userAgentSummary: string;
  createdAt: string;
  lastSeenAt: string;
}

export interface HealthSyncRecord {
  id: string;
  recordType: 'fertility_cycle' | 'pregnancy_log' | 'birth_checklist' | 'daily_notes';
  data: Record<string, unknown>;
  updatedAt: string;
  createdAt: string;
}

export type SecuritySeverity = 'low' | 'medium' | 'high' | 'critical';

export interface SecurityEventRow {
  id: string;
  eventType: string;
  severity: SecuritySeverity;
  userId: string | null;
  emailHash: string | null;
  ipHash: string;
  subnetHash: string;
  deviceHash: string;
  route: string;
  detailsJson: string;
  alertTriggered: boolean;
  createdAt: string;
}

const DEFAULT_COMMUNITY_POSTS = [
  {
    id: 'post-seed-1',
    authorId: null,
    authorDisplay: 'Nadia K.',
    stageLabel: 'Trimester 2 · Minggu 20',
    topic: 'Cerita Kehamilan' as const,
    title: 'Menemukan ketenangan di trimester kedua setelah mual berkurang',
    excerpt:
      'Berbagi rutinitas pagi sederhana, catatan gerak janin pertama, dan cara mempersiapkan daftar pertanyaan untuk kontrol USG rutin.',
    content:
      'Memasuki minggu ke-20, energi saya mulai pulih dibandingkan trimester pertama. Saya membiasakan berjalan santai 20 menit setiap pagi dan mencatat semua pertanyaan di aplikasi sebelum jadwal kontrol ke dokter kandungan. Menulis catatan singkat membuat konsultasi terasa jauh lebih terarah dan menenangkan.',
    createdAt: '2026-12-18T08:30:00.000Z',
    repliesCount: 14,
    helpfulCount: 38,
    isModeratedVerified: 1,
    reportCount: 0,
    status: 'published',
  },
  {
    id: 'post-seed-2',
    authorId: null,
    authorDisplay: 'Rani & Dimas',
    stageLabel: 'Program Kehamilan · Bulan ke-5',
    topic: 'Pengalaman Promil' as const,
    title: 'Menyamakan ritme jadwal bersama pasangan saat menjalani promil',
    excerpt:
      'Bagaimana kami membagi peran agar proses pemantauan siklus tetap terasa hangat tanpa tekanan emosional berlebih.',
    content:
      'Awalnya kami merasa cemas setiap menunggu akhir siklus. Setelah berdiskusi dengan dokter dan mulai mencatat pola tidur serta hidrasi secara teratur, kami sepakat menjadikan waktu evaluasi mingguan sebagai momen komunikasi berdua, bukan beban target semata.',
    createdAt: '2026-12-20T10:15:00.000Z',
    repliesCount: 9,
    helpfulCount: 27,
    isModeratedVerified: 1,
    reportCount: 0,
    status: 'published',
  },
  {
    id: 'post-seed-3',
    authorId: null,
    authorDisplay: 'Sari M.',
    stageLabel: 'Persiapan Persalinan · Minggu 34',
    topic: 'Diskusi Edukatif' as const,
    title: 'Daftar perlengkapan tas bersalin yang benar-benar terpakai',
    excerpt:
      'Ringkasan barang esensial ibu, bayi baru lahir, serta dokumen administrasi rumah sakit agar tidak membawa koper terlalu penuh.',
    content:
      'Setelah berdiskusi dengan bidan pendamping, saya memisahkan tas menjadi dua bagian: dokumen dan kebutuhan ruang bersalin di tas kecil, serta perlengkapan rawat inap 2-3 hari di tas utama. Fokus pada pakaian berkancing depan, dokumen BPJS/asuransi, dan bedong lembut secukupnya.',
    createdAt: '2026-12-22T14:00:00.000Z',
    repliesCount: 19,
    helpfulCount: 52,
    isModeratedVerified: 1,
    reportCount: 0,
    status: 'published',
  },
  {
    id: 'post-seed-4',
    authorId: null,
    authorDisplay: 'Tim Edukasi PRENOVIA',
    stageLabel: 'Moderasi Komunitas',
    topic: 'Info Komunitas' as const,
    title: 'Panduan menjaga privasi dan etika berbagi di ruang komunitas',
    excerpt:
      'Komunitas PRENOVIA hadir untuk saling menguatkan tanpa membagikan data medis sensitif atau memberikan saran pengobatan pribadi.',
    content:
      'Demi kenyamanan bersama, hindari mengunggah nomor identitas, hasil laboratorium lengkap, atau resep obat pribadi. Setiap cerita yang mengandung klaim terapi tanpa dasar medis atau promosi produk tidak terverifikasi akan ditinjau oleh tim moderasi.',
    createdAt: '2026-12-24T09:00:00.000Z',
    repliesCount: 6,
    helpfulCount: 44,
    isModeratedVerified: 1,
    reportCount: 0,
    status: 'published',
  },
];

export function resolveConfinedDataDir(overrideDir?: string): string {
  const baseDir = process.cwd();
  const target = (overrideDir ?? process.env.DATA_DIR ?? './data').trim() || './data';
  const resolved = path.resolve(baseDir, target);
  if (!resolved.startsWith(baseDir + path.sep) && resolved !== baseDir) {
    return path.resolve(baseDir, 'data');
  }
  return resolved;
}

function tightenFilePermissions(filePath: string, mode: number): void {
  try {
    if (fs.existsSync(filePath)) {
      fs.chmodSync(filePath, mode);
    }
  } catch {
    // Best-effort on non-POSIX environments
  }
}

export class PrenoviaSqliteDatabase {
  private db: DatabaseSync;
  public readonly dbPath: string;
  public readonly dataDir: string;

  constructor(options?: { dataDir?: string; dbFileName?: string }) {
    this.dataDir = resolveConfinedDataDir(options?.dataDir);
    fs.mkdirSync(this.dataDir, { recursive: true, mode: 0o700 });
    tightenFilePermissions(this.dataDir, 0o700);

    const fileName = path.basename(options?.dbFileName || 'prenovia.sqlite');
    this.dbPath = path.join(this.dataDir, fileName);
    this.db = new DatabaseSync(this.dbPath);
    tightenFilePermissions(this.dbPath, 0o600);

    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec('PRAGMA foreign_keys = ON;');
    this.db.exec('PRAGMA busy_timeout = 5000;');

    this.runMigrations();
    this.migrateLegacyJsonIfPresent();
    this.seedCommunityPostsIfEmpty();
  }

  public close(): void {
    this.db.close();
  }

  private runInTransaction<T>(fn: () => T): T {
    this.db.exec('BEGIN IMMEDIATE;');
    try {
      const result = fn();
      this.db.exec('COMMIT;');
      return result;
    } catch (err) {
      this.db.exec('ROLLBACK;');
      throw err;
    }
  }

  private runMigrations(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        applied_at TEXT NOT NULL
      );
    `);

    const appliedRows = this.db
      .prepare('SELECT version FROM schema_migrations')
      .all() as { version: number }[];
    const applied = new Set(appliedRows.map((r) => r.version));

    if (!applied.has(1)) {
      this.runInTransaction(() => {
        this.db.exec(`
          CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'member',
            journey_stage TEXT NOT NULL DEFAULT 'planning',
            email_verified INTEGER NOT NULL DEFAULT 0,
            consent_accepted_at TEXT,
            verification_code_hash TEXT,
            verification_expires_at TEXT,
            verification_attempts INTEGER NOT NULL DEFAULT 0,
            verification_send_count INTEGER NOT NULL DEFAULT 0,
            verification_window_start TEXT,
            reset_token_hash TEXT,
            reset_expires_at TEXT,
            reset_used INTEGER NOT NULL DEFAULT 0,
            mfa_enabled INTEGER NOT NULL DEFAULT 0,
            mfa_secret_encrypted TEXT,
            mfa_recovery_hashes_json TEXT,
            failed_login_count INTEGER NOT NULL DEFAULT 0,
            locked_until TEXT,
            lockout_tier INTEGER NOT NULL DEFAULT 0,
            last_login_at TEXT,
            last_login_ip_hash TEXT,
            last_login_device_hash TEXT,
            created_at TEXT NOT NULL
          );

          CREATE TABLE IF NOT EXISTS sessions (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            token_family_id TEXT NOT NULL,
            refresh_token_hash TEXT NOT NULL,
            used_at TEXT,
            revoked_at TEXT,
            idle_expires_at TEXT NOT NULL,
            absolute_expires_at TEXT NOT NULL,
            remember_session INTEGER NOT NULL DEFAULT 0,
            ip_hash TEXT NOT NULL,
            device_hash TEXT NOT NULL,
            user_agent_summary TEXT NOT NULL,
            created_at TEXT NOT NULL,
            last_seen_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
          );
          CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
          CREATE INDEX IF NOT EXISTS idx_sessions_refresh ON sessions(refresh_token_hash);
          CREATE INDEX IF NOT EXISTS idx_sessions_family ON sessions(token_family_id);

          CREATE TABLE IF NOT EXISTS health_records (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            record_type TEXT NOT NULL,
            encrypted_payload TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
          );
          CREATE INDEX IF NOT EXISTS idx_health_user ON health_records(user_id);

          CREATE TABLE IF NOT EXISTS security_events (
            id TEXT PRIMARY KEY,
            event_type TEXT NOT NULL,
            severity TEXT NOT NULL,
            user_id TEXT,
            email_hash TEXT,
            ip_hash TEXT NOT NULL,
            subnet_hash TEXT NOT NULL,
            device_hash TEXT NOT NULL,
            route TEXT NOT NULL,
            details_json TEXT NOT NULL,
            alert_triggered INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
          );
          CREATE INDEX IF NOT EXISTS idx_security_events_created ON security_events(created_at);
          CREATE INDEX IF NOT EXISTS idx_security_events_severity ON security_events(severity);

          CREATE TABLE IF NOT EXISTS auth_attempts (
            id TEXT PRIMARY KEY,
            email_hash TEXT NOT NULL,
            ip_hash TEXT NOT NULL,
            subnet_hash TEXT NOT NULL,
            device_hash TEXT NOT NULL,
            success INTEGER NOT NULL,
            created_at TEXT NOT NULL
          );
          CREATE INDEX IF NOT EXISTS idx_auth_attempts_email_time ON auth_attempts(email_hash, created_at);
          CREATE INDEX IF NOT EXISTS idx_auth_attempts_ip_time ON auth_attempts(ip_hash, created_at);

          CREATE TABLE IF NOT EXISTS rate_limits (
            bucket_key TEXT PRIMARY KEY,
            count INTEGER NOT NULL,
            window_reset_at INTEGER NOT NULL,
            blocked_until INTEGER NOT NULL DEFAULT 0
          );

          CREATE TABLE IF NOT EXISTS community_posts (
            id TEXT PRIMARY KEY,
            author_id TEXT,
            author_display TEXT NOT NULL,
            stage_label TEXT NOT NULL,
            topic TEXT NOT NULL,
            title TEXT NOT NULL,
            excerpt TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at TEXT NOT NULL,
            replies_count INTEGER NOT NULL DEFAULT 0,
            helpful_count INTEGER NOT NULL DEFAULT 1,
            is_moderated_verified INTEGER NOT NULL DEFAULT 0,
            report_count INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'published'
          );

          CREATE TABLE IF NOT EXISTS community_reports (
            id TEXT PRIMARY KEY,
            post_id TEXT NOT NULL,
            reason TEXT NOT NULL,
            details TEXT NOT NULL,
            reporter_ip_hash TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE
          );

          CREATE TABLE IF NOT EXISTS contact_messages (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            subject TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TEXT NOT NULL
          );
        `);

        this.db
          .prepare('INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)')
          .run(1, 'initial_hardened_schema', new Date().toISOString());
      });
    }
  }

  private migrateLegacyJsonIfPresent(): void {
    const legacyPath = path.join(this.dataDir, 'prenovia-db.json');
    if (!fs.existsSync(legacyPath)) return;

    const existingUsers = this.db.prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number };
    if (existingUsers.cnt > 0) return;

    try {
      const raw = fs.readFileSync(legacyPath, 'utf8');
      const parsed = JSON.parse(raw) as {
        users?: Array<{
          id: string;
          name: string;
          email: string;
          passwordHash: string;
          journeyStage: string;
          emailVerified: boolean;
          verificationCodeHash?: string | null;
          verificationExpiresAt?: string | null;
          resetTokenHash?: string | null;
          resetExpiresAt?: string | null;
          createdAt: string;
        }>;
        communityPosts?: Array<{
          id: string;
          authorId?: string | null;
          authorDisplay: string;
          stageLabel: string;
          topic: string;
          title: string;
          excerpt: string;
          content: string;
          createdAt: string;
          repliesCount: number;
          helpfulCount: number;
          isModeratedVerified: boolean;
          reportCount?: number;
          status?: string;
        }>;
      };

      this.runInTransaction(() => {
        if (Array.isArray(parsed.users)) {
          const insertUser = this.db.prepare(`
            INSERT OR IGNORE INTO users (
              id, name, email, password_hash, role, journey_stage, email_verified,
              verification_code_hash, verification_expires_at, reset_token_hash, reset_expires_at, created_at
            ) VALUES (?, ?, ?, ?, 'member', ?, ?, ?, ?, ?, ?, ?)
          `);
          for (const u of parsed.users) {
            insertUser.run(
              u.id,
              u.name,
              u.email.toLowerCase(),
              u.passwordHash,
              u.journeyStage || 'planning',
              u.emailVerified ? 1 : 0,
              u.verificationCodeHash ?? null,
              u.verificationExpiresAt ?? null,
              u.resetTokenHash ?? null,
              u.resetExpiresAt ?? null,
              u.createdAt,
            );
          }
        }

        if (Array.isArray(parsed.communityPosts)) {
          const insertPost = this.db.prepare(`
            INSERT OR IGNORE INTO community_posts (
              id, author_id, author_display, stage_label, topic, title, excerpt, content,
              created_at, replies_count, helpful_count, is_moderated_verified, report_count, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);
          for (const p of parsed.communityPosts) {
            insertPost.run(
              p.id,
              p.authorId ?? null,
              p.authorDisplay,
              p.stageLabel,
              p.topic,
              p.title,
              p.excerpt,
              p.content,
              p.createdAt,
              p.repliesCount ?? 0,
              p.helpfulCount ?? 0,
              p.isModeratedVerified ? 1 : 0,
              p.reportCount ?? 0,
              p.status || 'published',
            );
          }
        }
      });
    } catch {
      // Ignore malformed legacy file
    }
  }

  private seedCommunityPostsIfEmpty(): void {
    const countRow = this.db
      .prepare('SELECT COUNT(*) as cnt FROM community_posts')
      .get() as { cnt: number };
    if (countRow.cnt > 0) return;

    this.runInTransaction(() => {
      const stmt = this.db.prepare(`
        INSERT OR IGNORE INTO community_posts (
          id, author_id, author_display, stage_label, topic, title, excerpt, content,
          created_at, replies_count, helpful_count, is_moderated_verified, report_count, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const post of DEFAULT_COMMUNITY_POSTS) {
        stmt.run(
          post.id,
          post.authorId,
          post.authorDisplay,
          post.stageLabel,
          post.topic,
          post.title,
          post.excerpt,
          post.content,
          post.createdAt,
          post.repliesCount,
          post.helpfulCount,
          post.isModeratedVerified,
          post.reportCount,
          post.status,
        );
      }
    });
  }

  private mapUserRow(row: Record<string, unknown> | undefined): StoredUserRow | undefined {
    if (!row) return undefined;
    return {
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      passwordHash: String(row.password_hash),
      role: (row.role === 'admin' ? 'admin' : 'member') as UserRole,
      journeyStage: row.journey_stage as UserProfile['journeyStage'],
      emailVerified: Number(row.email_verified) === 1,
      consentAcceptedAt: row.consent_accepted_at ? String(row.consent_accepted_at) : null,
      verificationCodeHash: row.verification_code_hash ? String(row.verification_code_hash) : null,
      verificationExpiresAt: row.verification_expires_at ? String(row.verification_expires_at) : null,
      verificationAttempts: Number(row.verification_attempts || 0),
      verificationSendCount: Number(row.verification_send_count || 0),
      verificationWindowStart: row.verification_window_start ? String(row.verification_window_start) : null,
      resetTokenHash: row.reset_token_hash ? String(row.reset_token_hash) : null,
      resetExpiresAt: row.reset_expires_at ? String(row.reset_expires_at) : null,
      resetUsed: Number(row.reset_used) === 1,
      mfaEnabled: Number(row.mfa_enabled) === 1,
      mfaSecretEncrypted: row.mfa_secret_encrypted ? String(row.mfa_secret_encrypted) : null,
      mfaRecoveryHashesJson: row.mfa_recovery_hashes_json ? String(row.mfa_recovery_hashes_json) : null,
      failedLoginCount: Number(row.failed_login_count || 0),
      lockedUntil: row.locked_until ? String(row.locked_until) : null,
      lockoutTier: Number(row.lockout_tier || 0),
      lastLoginAt: row.last_login_at ? String(row.last_login_at) : null,
      lastLoginIpHash: row.last_login_ip_hash ? String(row.last_login_ip_hash) : null,
      lastLoginDeviceHash: row.last_login_device_hash ? String(row.last_login_device_hash) : null,
      createdAt: String(row.created_at),
    };
  }

  private mapSessionRow(row: Record<string, unknown> | undefined): StoredSessionRow | undefined {
    if (!row) return undefined;
    return {
      id: String(row.id),
      userId: String(row.user_id),
      tokenFamilyId: String(row.token_family_id),
      refreshTokenHash: String(row.refresh_token_hash),
      usedAt: row.used_at ? String(row.used_at) : null,
      revokedAt: row.revoked_at ? String(row.revoked_at) : null,
      idleExpiresAt: String(row.idle_expires_at),
      absoluteExpiresAt: String(row.absolute_expires_at),
      rememberSession: Number(row.remember_session) === 1,
      ipHash: String(row.ip_hash),
      deviceHash: String(row.device_hash),
      userAgentSummary: String(row.user_agent_summary),
      createdAt: String(row.created_at),
      lastSeenAt: String(row.last_seen_at),
    };
  }

  // Least-privilege auth operations
  public findUserByEmail(email: string): StoredUserRow | undefined {
    const row = this.db
      .prepare('SELECT * FROM users WHERE email = ? LIMIT 1')
      .get(email.trim().toLowerCase()) as Record<string, unknown> | undefined;
    return this.mapUserRow(row);
  }

  public findUserById(id: string): StoredUserRow | undefined {
    const row = this.db
      .prepare('SELECT * FROM users WHERE id = ? LIMIT 1')
      .get(id) as Record<string, unknown> | undefined;
    return this.mapUserRow(row);
  }

  public hasAnyAdmin(): boolean {
    const row = this.db
      .prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin'")
      .get() as { cnt: number };
    return row.cnt > 0;
  }

  public createUser(input: {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role?: UserRole;
    journeyStage: UserProfile['journeyStage'];
    emailVerified?: boolean;
    consentAcceptedAt: string;
    verificationCodeHash: string | null;
    verificationExpiresAt: string | null;
    mfaEnabled?: boolean;
    mfaSecretEncrypted?: string | null;
    mfaRecoveryHashesJson?: string | null;
  }): StoredUserRow {
    const now = new Date().toISOString();
    const email = input.email.trim().toLowerCase();
    // Strict least-privilege: ignore unexpected roles unless explicitly set server-side
    const safeRole: UserRole = input.role === 'admin' ? 'admin' : 'member';
    this.runInTransaction(() => {
      this.db
        .prepare(`
          INSERT INTO users (
            id, name, email, password_hash, role, journey_stage, email_verified,
            consent_accepted_at, verification_code_hash, verification_expires_at,
            verification_attempts, verification_send_count, verification_window_start,
            mfa_enabled, mfa_secret_encrypted, mfa_recovery_hashes_json, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, ?, ?, ?, ?, ?)
        `)
        .run(
          input.id,
          input.name,
          email,
          input.passwordHash,
          safeRole,
          input.journeyStage,
          input.emailVerified ? 1 : 0,
          input.consentAcceptedAt,
          input.verificationCodeHash,
          input.verificationExpiresAt,
          now,
          input.mfaEnabled ? 1 : 0,
          input.mfaSecretEncrypted ?? null,
          input.mfaRecoveryHashesJson ?? null,
          now,
        );
    });
    return this.findUserById(input.id)!;
  }

  public updateUserFields(id: string, fields: Partial<StoredUserRow>): StoredUserRow | undefined {
    const allowedColumns: Record<string, string> = {
      name: 'name',
      passwordHash: 'password_hash',
      role: 'role',
      journeyStage: 'journey_stage',
      emailVerified: 'email_verified',
      verificationCodeHash: 'verification_code_hash',
      verificationExpiresAt: 'verification_expires_at',
      verificationAttempts: 'verification_attempts',
      verificationSendCount: 'verification_send_count',
      verificationWindowStart: 'verification_window_start',
      resetTokenHash: 'reset_token_hash',
      resetExpiresAt: 'reset_expires_at',
      resetUsed: 'reset_used',
      mfaEnabled: 'mfa_enabled',
      mfaSecretEncrypted: 'mfa_secret_encrypted',
      mfaRecoveryHashesJson: 'mfa_recovery_hashes_json',
      failedLoginCount: 'failed_login_count',
      lockedUntil: 'locked_until',
      lockoutTier: 'lockout_tier',
      lastLoginAt: 'last_login_at',
      lastLoginIpHash: 'last_login_ip_hash',
      lastLoginDeviceHash: 'last_login_device_hash',
    };

    const setClauses: string[] = [];
    const values: (string | number | null)[] = [];

    for (const [key, value] of Object.entries(fields)) {
      const col = allowedColumns[key];
      if (!col || value === undefined) continue;
      setClauses.push(`${col} = ?`);
      if (typeof value === 'boolean') {
        values.push(value ? 1 : 0);
      } else {
        values.push(value as string | number | null);
      }
    }

    if (setClauses.length === 0) return this.findUserById(id);
    values.push(id);

    this.runInTransaction(() => {
      this.db
        .prepare(`UPDATE users SET ${setClauses.join(', ')} WHERE id = ?`)
        .run(...values);
    });
    return this.findUserById(id);
  }

  // Session & Refresh Token Rotation + Reuse Detection
  public createSession(input: Omit<StoredSessionRow, 'usedAt' | 'revokedAt'>): void {
    const nowIso = new Date().toISOString();
    this.runInTransaction(() => {
      // Prune expired sessions
      this.db
        .prepare('DELETE FROM sessions WHERE absolute_expires_at <= ?')
        .run(nowIso);
      this.db
        .prepare(`
          INSERT INTO sessions (
            id, user_id, token_family_id, refresh_token_hash, used_at, revoked_at,
            idle_expires_at, absolute_expires_at, remember_session,
            ip_hash, device_hash, user_agent_summary, created_at, last_seen_at
          ) VALUES (?, ?, ?, ?, NULL, NULL, ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
          input.id,
          input.userId,
          input.tokenFamilyId,
          input.refreshTokenHash,
          input.idleExpiresAt,
          input.absoluteExpiresAt,
          input.rememberSession ? 1 : 0,
          input.ipHash,
          input.deviceHash,
          input.userAgentSummary,
          input.createdAt,
          input.lastSeenAt,
        );
    });
  }

  public findSessionByRefreshHash(refreshTokenHash: string): StoredSessionRow | undefined {
    const row = this.db
      .prepare('SELECT * FROM sessions WHERE refresh_token_hash = ? LIMIT 1')
      .get(refreshTokenHash) as Record<string, unknown> | undefined;
    return this.mapSessionRow(row);
  }

  public findSessionById(sessionId: string): StoredSessionRow | undefined {
    const row = this.db
      .prepare('SELECT * FROM sessions WHERE id = ? LIMIT 1')
      .get(sessionId) as Record<string, unknown> | undefined;
    return this.mapSessionRow(row);
  }

  public markSessionRefreshUsed(sessionId: string): void {
    this.db
      .prepare('UPDATE sessions SET used_at = ? WHERE id = ?')
      .run(new Date().toISOString(), sessionId);
  }

  public touchSessionActivity(sessionId: string, newIdleExpiresAt: string): void {
    this.db
      .prepare('UPDATE sessions SET last_seen_at = ?, idle_expires_at = ? WHERE id = ? AND revoked_at IS NULL')
      .run(new Date().toISOString(), newIdleExpiresAt, sessionId);
  }

  public revokeSessionById(sessionId: string, userId?: string): boolean {
    const now = new Date().toISOString();
    const res = userId
      ? this.db
          .prepare('UPDATE sessions SET revoked_at = ? WHERE id = ? AND user_id = ?')
          .run(now, sessionId, userId)
      : this.db.prepare('UPDATE sessions SET revoked_at = ? WHERE id = ?').run(now, sessionId);
    return Number(res.changes) > 0;
  }

  public revokeTokenFamily(tokenFamilyId: string): void {
    this.db
      .prepare('UPDATE sessions SET revoked_at = ? WHERE token_family_id = ?')
      .run(new Date().toISOString(), tokenFamilyId);
  }

  public revokeAllUserSessions(userId: string): number {
    const res = this.db
      .prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL')
      .run(new Date().toISOString(), userId);
    return Number(res.changes);
  }

  public listActiveUserSessions(userId: string): StoredSessionRow[] {
    const now = new Date().toISOString();
    const rows = this.db
      .prepare(`
        SELECT * FROM sessions
        WHERE user_id = ? AND revoked_at IS NULL AND used_at IS NULL
          AND absolute_expires_at > ? AND idle_expires_at > ?
        ORDER BY last_seen_at DESC
      `)
      .all(userId, now, now) as Record<string, unknown>[];
    return rows.map((r) => this.mapSessionRow(r)!).filter(Boolean);
  }

  // AES-256-GCM Encrypted Sensitive Maternal Health Records (Object-Level Auth by userId)
  public upsertEncryptedHealthRecord(input: {
    id: string;
    userId: string;
    recordType: HealthSyncRecord['recordType'];
    payload: Record<string, unknown>;
  }): HealthSyncRecord {
    const now = new Date().toISOString();
    const ciphertext = encryptSensitiveData(JSON.stringify(input.payload));

    this.runInTransaction(() => {
      const existing = this.db
        .prepare('SELECT id FROM health_records WHERE id = ? AND user_id = ?')
        .get(input.id, input.userId) as { id: string } | undefined;

      if (existing) {
        this.db
          .prepare('UPDATE health_records SET record_type = ?, encrypted_payload = ?, updated_at = ? WHERE id = ? AND user_id = ?')
          .run(input.recordType, ciphertext, now, input.id, input.userId);
      } else {
        this.db
          .prepare('INSERT INTO health_records (id, user_id, record_type, encrypted_payload, updated_at, created_at) VALUES (?, ?, ?, ?, ?, ?)')
          .run(input.id, input.userId, input.recordType, ciphertext, now, now);
      }
    });

    return {
      id: input.id,
      recordType: input.recordType,
      data: input.payload,
      updatedAt: now,
      createdAt: now,
    };
  }

  public getRawEncryptedHealthRecordForUser(id: string, userId: string): { id: string; encryptedPayload: string } | null {
    const row = this.db
      .prepare('SELECT id, encrypted_payload FROM health_records WHERE id = ? AND user_id = ?')
      .get(id, userId) as { id: string; encrypted_payload: string } | undefined;
    if (!row) return null;
    return { id: row.id, encryptedPayload: row.encrypted_payload };
  }

  public listDecryptedHealthRecords(userId: string): HealthSyncRecord[] {
    const rows = this.db
      .prepare('SELECT id, record_type, encrypted_payload, updated_at, created_at FROM health_records WHERE user_id = ? ORDER BY updated_at DESC')
      .all(userId) as Array<{
      id: string;
      record_type: HealthSyncRecord['recordType'];
      encrypted_payload: string;
      updated_at: string;
      created_at: string;
    }>;

    return rows.map((row) => {
      let decoded: Record<string, unknown> = {};
      try {
        decoded = JSON.parse(decryptSensitiveData(row.encrypted_payload)) as Record<string, unknown>;
      } catch {
        decoded = { error: 'decryption_mismatch' };
      }
      return {
        id: row.id,
        recordType: row.record_type,
        data: decoded,
        updatedAt: row.updated_at,
        createdAt: row.created_at,
      };
    });
  }

  public deleteHealthRecordForUser(recordId: string, userId: string): boolean {
    const res = this.db
      .prepare('DELETE FROM health_records WHERE id = ? AND user_id = ?')
      .run(recordId, userId);
    return Number(res.changes) > 0;
  }

  // Persistent Rate Limit Buckets (SQLite-backed multi-process/shared store)
  public consumeRateLimit(
    bucketKey: string,
    maxRequests: number,
    windowMs: number,
    blockDurationMs = 0,
  ): { allowed: boolean; remaining: number; retryAfterSeconds: number; count: number } {
    const now = Date.now();
    return this.runInTransaction(() => {
      const existing = this.db
        .prepare('SELECT bucket_key, count, window_reset_at, blocked_until FROM rate_limits WHERE bucket_key = ?')
        .get(bucketKey) as
        | { bucket_key: string; count: number; window_reset_at: number; blocked_until: number }
        | undefined;

      if (existing && existing.blocked_until > now) {
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.max(1, Math.ceil((existing.blocked_until - now) / 1000)),
          count: existing.count,
        };
      }

      if (!existing || existing.window_reset_at <= now) {
        const nextReset = now + windowMs;
        this.db
          .prepare('INSERT OR REPLACE INTO rate_limits (bucket_key, count, window_reset_at, blocked_until) VALUES (?, 1, ?, 0)')
          .run(bucketKey, nextReset);
        return {
          allowed: true,
          remaining: Math.max(0, maxRequests - 1),
          retryAfterSeconds: 0,
          count: 1,
        };
      }

      if (existing.count >= maxRequests) {
        const blockedUntil = blockDurationMs > 0 ? now + blockDurationMs : existing.window_reset_at;
        this.db
          .prepare('UPDATE rate_limits SET blocked_until = ? WHERE bucket_key = ?')
          .run(blockedUntil, bucketKey);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.max(1, Math.ceil((blockedUntil - now) / 1000)),
          count: existing.count,
        };
      }

      const nextCount = existing.count + 1;
      this.db
        .prepare('UPDATE rate_limits SET count = ? WHERE bucket_key = ?')
        .run(nextCount, bucketKey);
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - nextCount),
        retryAfterSeconds: 0,
        count: nextCount,
      };
    });
  }

  // Rolling auth attempts telemetry (Credential Stuffing & Password Spraying detection)
  public recordAuthAttempt(input: {
    emailHash: string;
    ipHash: string;
    subnetHash: string;
    deviceHash: string;
    success: boolean;
  }): void {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    this.db.prepare('DELETE FROM auth_attempts WHERE created_at < ?').run(cutoff);
    this.db
      .prepare('INSERT INTO auth_attempts (id, email_hash, ip_hash, subnet_hash, device_hash, success, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(
        `att-${crypto.randomUUID()}`,
        input.emailHash,
        input.ipHash,
        input.subnetHash,
        input.deviceHash,
        input.success ? 1 : 0,
        new Date().toISOString(),
      );
  }

  public analyzeAttackSignals(input: {
    emailHash: string;
    ipHash: string;
    subnetHash: string;
    windowMinutes: number;
  }): {
    distinctIpsOnAccount: number;
    distinctAccountsFromIp: number;
    distinctAccountsFromSubnet: number;
    failuresFromIp: number;
    failuresOnAccount: number;
  } {
    const sinceIso = new Date(Date.now() - input.windowMinutes * 60 * 1000).toISOString();

    const distinctIpsRow = this.db
      .prepare('SELECT COUNT(DISTINCT ip_hash) as cnt FROM auth_attempts WHERE email_hash = ? AND success = 0 AND created_at >= ?')
      .get(input.emailHash, sinceIso) as { cnt: number };

    const distinctAccIpRow = this.db
      .prepare('SELECT COUNT(DISTINCT email_hash) as cnt FROM auth_attempts WHERE ip_hash = ? AND success = 0 AND created_at >= ?')
      .get(input.ipHash, sinceIso) as { cnt: number };

    const distinctAccSubRow = this.db
      .prepare('SELECT COUNT(DISTINCT email_hash) as cnt FROM auth_attempts WHERE subnet_hash = ? AND success = 0 AND created_at >= ?')
      .get(input.subnetHash, sinceIso) as { cnt: number };

    const failuresIpRow = this.db
      .prepare('SELECT COUNT(*) as cnt FROM auth_attempts WHERE ip_hash = ? AND success = 0 AND created_at >= ?')
      .get(input.ipHash, sinceIso) as { cnt: number };

    const failuresAccRow = this.db
      .prepare('SELECT COUNT(*) as cnt FROM auth_attempts WHERE email_hash = ? AND success = 0 AND created_at >= ?')
      .get(input.emailHash, sinceIso) as { cnt: number };

    return {
      distinctIpsOnAccount: Number(distinctIpsRow.cnt || 0),
      distinctAccountsFromIp: Number(distinctAccIpRow.cnt || 0),
      distinctAccountsFromSubnet: Number(distinctAccSubRow.cnt || 0),
      failuresFromIp: Number(failuresIpRow.cnt || 0),
      failuresOnAccount: Number(failuresAccRow.cnt || 0),
    };
  }

  // Security Audit Events & Retention
  public logSecurityEvent(input: {
    eventType: string;
    severity: SecuritySeverity;
    userId?: string | null;
    emailHash?: string | null;
    ipHash: string;
    subnetHash: string;
    deviceHash: string;
    route: string;
    details?: Record<string, string | number | boolean | null>;
    alertTriggered?: boolean;
  }): void {
    const retentionDays = Math.max(7, Number(process.env.AUDIT_LOG_RETENTION_DAYS || 90));
    const retentionCutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000).toISOString();
    this.db.prepare('DELETE FROM security_events WHERE created_at < ?').run(retentionCutoff);

    this.db
      .prepare(`
        INSERT INTO security_events (
          id, event_type, severity, user_id, email_hash, ip_hash, subnet_hash, device_hash,
          route, details_json, alert_triggered, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        `sec-${crypto.randomUUID()}`,
        input.eventType,
        input.severity,
        input.userId ?? null,
        input.emailHash ?? null,
        input.ipHash,
        input.subnetHash,
        input.deviceHash,
        input.route,
        JSON.stringify(input.details || {}),
        input.alertTriggered ? 1 : 0,
        new Date().toISOString(),
      );
  }

  public getSecurityDashboardSummary(): {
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
    recentEvents: SecurityEventRow[];
  } {
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const nowIso = new Date().toISOString();

    const total24h = (
      this.db.prepare('SELECT COUNT(*) as cnt FROM security_events WHERE created_at >= ?').get(since24h) as { cnt: number }
    ).cnt;
    const highAlerts = (
      this.db
        .prepare("SELECT COUNT(*) as cnt FROM security_events WHERE created_at >= ? AND (severity IN ('high', 'critical') OR alert_triggered = 1)")
        .get(since24h) as { cnt: number }
    ).cnt;
    const failedLogins = (
      this.db
        .prepare("SELECT COUNT(*) as cnt FROM security_events WHERE created_at >= ? AND event_type = 'FAILED_LOGIN'")
        .get(since24h) as { cnt: number }
    ).cnt;
    const activeLockouts = (
      this.db.prepare('SELECT COUNT(*) as cnt FROM users WHERE locked_until IS NOT NULL AND locked_until > ?').get(nowIso) as {
        cnt: number;
      }
    ).cnt;
    const activeSessionsCount = (
      this.db
        .prepare('SELECT COUNT(*) as cnt FROM sessions WHERE revoked_at IS NULL AND used_at IS NULL AND absolute_expires_at > ?')
        .get(nowIso) as { cnt: number }
    ).cnt;
    const encryptedHealthRecordsCount = (
      this.db.prepare('SELECT COUNT(*) as cnt FROM health_records').get() as { cnt: number }
    ).cnt;
    const mfaEnabledUsersCount = (
      this.db.prepare('SELECT COUNT(*) as cnt FROM users WHERE mfa_enabled = 1').get() as { cnt: number }
    ).cnt;
    const totalUsersCount = (
      this.db.prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number }
    ).cnt;

    const rows = this.db
      .prepare('SELECT * FROM security_events ORDER BY created_at DESC LIMIT 40')
      .all() as Record<string, unknown>[];

    const recentEvents: SecurityEventRow[] = rows.map((r) => ({
      id: String(r.id),
      eventType: String(r.event_type),
      severity: String(r.severity) as SecuritySeverity,
      userId: r.user_id ? String(r.user_id) : null,
      emailHash: r.email_hash ? String(r.email_hash) : null,
      ipHash: String(r.ip_hash),
      subnetHash: String(r.subnet_hash),
      deviceHash: String(r.device_hash),
      route: String(r.route),
      detailsJson: String(r.details_json),
      alertTriggered: Number(r.alert_triggered) === 1,
      createdAt: String(r.created_at),
    }));

    return {
      metrics: {
        totalEvents24h: total24h,
        highCriticalAlerts24h: highAlerts,
        failedLogins24h: failedLogins,
        activeLockouts,
        activeSessionsCount,
        encryptedHealthRecordsCount,
        mfaEnabledUsersCount,
        totalUsersCount,
      },
      recentEvents,
    };
  }

  // Encrypted backup export using AES-256-GCM separated key
  public createEncryptedBackup(): { fileName: string; sizeBytes: number; sha256: string } {
    const backupDir = path.join(this.dataDir, 'backups');
    fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 });
    tightenFilePermissions(backupDir, 0o700);

    const snapshot = {
      exportedAt: new Date().toISOString(),
      users: this.db.prepare('SELECT id, name, email, role, journey_stage, email_verified, mfa_enabled, created_at FROM users').all(),
      healthRecordsEncrypted: this.db.prepare('SELECT id, user_id, record_type, encrypted_payload, updated_at, created_at FROM health_records').all(),
      communityPosts: this.db.prepare('SELECT * FROM community_posts').all(),
    };
    const encryptedEnvelope = encryptSensitiveData(JSON.stringify(snapshot));
    const fileName = `prenovia-backup-${Date.now()}.enc`;
    const targetPath = path.resolve(backupDir, fileName);
    if (!targetPath.startsWith(backupDir + path.sep)) {
      throw new Error('Invalid backup path.');
    }
    fs.writeFileSync(targetPath, encryptedEnvelope, { encoding: 'utf8', mode: 0o600 });
    tightenFilePermissions(targetPath, 0o600);
    return {
      fileName,
      sizeBytes: Buffer.byteLength(encryptedEnvelope, 'utf8'),
      sha256: hashToken(encryptedEnvelope),
    };
  }

  // Community & Contact (parameterized SQLite queries)
  public listPublishedPosts(): CommunityPost[] {
    const rows = this.db
      .prepare(`
        SELECT id, author_display, stage_label, topic, title, excerpt, content,
               created_at, replies_count, helpful_count, is_moderated_verified
        FROM community_posts
        WHERE status = 'published'
        ORDER BY created_at DESC
      `)
      .all() as Record<string, unknown>[];

    return rows.map((r) => ({
      id: String(r.id),
      authorDisplay: String(r.author_display),
      stageLabel: String(r.stage_label),
      topic: String(r.topic) as CommunityPost['topic'],
      title: String(r.title),
      excerpt: String(r.excerpt),
      content: String(r.content),
      createdAt: String(r.created_at),
      repliesCount: Number(r.replies_count || 0),
      helpfulCount: Number(r.helpful_count || 0),
      isModeratedVerified: Number(r.is_moderated_verified) === 1,
    }));
  }

  public createCommunityPost(input: {
    id: string;
    authorId: string;
    authorDisplay: string;
    stageLabel: string;
    topic: CommunityPost['topic'];
    title: string;
    excerpt: string;
    content: string;
  }): CommunityPost {
    const now = new Date().toISOString();
    this.runInTransaction(() => {
      this.db
        .prepare(`
          INSERT INTO community_posts (
            id, author_id, author_display, stage_label, topic, title, excerpt, content,
            created_at, replies_count, helpful_count, is_moderated_verified, report_count, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, 0, 0, 'published')
        `)
        .run(
          input.id,
          input.authorId,
          input.authorDisplay,
          input.stageLabel,
          input.topic,
          input.title,
          input.excerpt,
          input.content,
          now,
        );
    });
    return {
      id: input.id,
      authorDisplay: input.authorDisplay,
      stageLabel: input.stageLabel,
      topic: input.topic,
      title: input.title,
      excerpt: input.excerpt,
      content: input.content,
      createdAt: now,
      repliesCount: 0,
      helpfulCount: 1,
      isModeratedVerified: false,
    };
  }

  public reportCommunityPost(postId: string, reason: string, details: string, reporterIpHash: string): boolean {
    return this.runInTransaction(() => {
      const post = this.db
        .prepare('SELECT id, report_count FROM community_posts WHERE id = ?')
        .get(postId) as { id: string; report_count: number } | undefined;
      if (!post) return false;

      this.db
        .prepare('INSERT INTO community_reports (id, post_id, reason, details, reporter_ip_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(`rep-${crypto.randomUUID()}`, postId, reason, details, reporterIpHash, new Date().toISOString());

      const nextCount = post.report_count + 1;
      const nextStatus = nextCount >= 3 ? 'flagged_review' : 'published';
      this.db
        .prepare('UPDATE community_posts SET report_count = ?, status = ? WHERE id = ?')
        .run(nextCount, nextStatus, postId);
      return true;
    });
  }

  public saveContactMessage(msg: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): { id: string; createdAt: string } {
    const id = `msg-${crypto.randomUUID()}`;
    const createdAt = new Date().toISOString();
    this.db
      .prepare('INSERT INTO contact_messages (id, name, email, subject, message, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, msg.name, msg.email, msg.subject, msg.message, createdAt);
    return { id, createdAt };
  }
}

export const sqliteDb = new PrenoviaSqliteDatabase();

export function toPublicUser(user: StoredUserRow): UserProfile & {
  role: UserRole;
  mfaEnabled: boolean;
} {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    journeyStage: user.journeyStage,
    createdAt: user.createdAt,
    role: user.role,
    mfaEnabled: user.mfaEnabled,
  };
}
