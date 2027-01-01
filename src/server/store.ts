import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { CommunityPost, UserProfile } from '../types/prenovia';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  journeyStage: UserProfile['journeyStage'];
  emailVerified: boolean;
  verificationCodeHash: string | null;
  verificationExpiresAt: string | null;
  resetTokenHash: string | null;
  resetExpiresAt: string | null;
  createdAt: string;
}

export interface StoredSession {
  id: string;
  userId: string;
  refreshTokenHash: string;
  expiresAt: string;
  createdAt: string;
}

export interface StoredCommunityPost extends CommunityPost {
  authorId: string | null;
  reportCount: number;
  status: 'published' | 'flagged_review';
}

export interface StoredReport {
  id: string;
  postId: string;
  reason: string;
  details: string;
  reporterIpHash: string;
  createdAt: string;
}

export interface StoredContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface PrenoviaDatabase {
  users: StoredUser[];
  sessions: StoredSession[];
  communityPosts: StoredCommunityPost[];
  reports: StoredReport[];
  contactMessages: StoredContactMessage[];
}

const DEFAULT_COMMUNITY_POSTS: StoredCommunityPost[] = [
  {
    id: 'post-seed-1',
    authorId: null,
    authorDisplay: 'Nadia K.',
    stageLabel: 'Trimester 2 · Minggu 20',
    topic: 'Cerita Kehamilan',
    title: 'Menemukan ketenangan di trimester kedua setelah mual berkurang',
    excerpt:
      'Berbagi rutinitas pagi sederhana, catatan gerak janin pertama, dan cara mempersiapkan daftar pertanyaan untuk kontrol USG rutin.',
    content:
      'Memasuki minggu ke-20, energi saya mulai pulih dibandingkan trimester pertama. Saya membiasakan berjalan santai 20 menit setiap pagi dan mencatat semua pertanyaan di aplikasi sebelum jadwal kontrol ke dokter kandungan. Menulis catatan singkat membuat konsultasi terasa jauh lebih terarah dan menenangkan.',
    createdAt: '2026-12-18T08:30:00.000Z',
    repliesCount: 14,
    helpfulCount: 38,
    isModeratedVerified: true,
    reportCount: 0,
    status: 'published',
  },
  {
    id: 'post-seed-2',
    authorId: null,
    authorDisplay: 'Rani & Dimas',
    stageLabel: 'Program Kehamilan · Bulan ke-5',
    topic: 'Pengalaman Promil',
    title: 'Menyamakan ritme jadwal bersama pasangan saat menjalani promil',
    excerpt:
      'Bagaimana kami membagi peran agar proses pemantauan siklus tetap terasa hangat tanpa tekanan emosional berlebih.',
    content:
      'Awalnya kami merasa cemas setiap menunggu akhir siklus. Setelah berdiskusi dengan dokter dan mulai mencatat pola tidur serta hidrasi secara teratur, kami sepakat menjadikan waktu evaluasi mingguan sebagai momen komunikasi berdua, bukan beban target semata.',
    createdAt: '2026-12-20T10:15:00.000Z',
    repliesCount: 9,
    helpfulCount: 27,
    isModeratedVerified: true,
    reportCount: 0,
    status: 'published',
  },
  {
    id: 'post-seed-3',
    authorId: null,
    authorDisplay: 'Sari M.',
    stageLabel: 'Persiapan Persalinan · Minggu 34',
    topic: 'Diskusi Edukatif',
    title: 'Daftar perlengkapan tas bersalin yang benar-benar terpakai',
    excerpt:
      'Ringkasan barang esensial ibu, bayi baru lahir, serta dokumen administrasi rumah sakit agar tidak membawa koper terlalu penuh.',
    content:
      'Setelah berdiskusi dengan bidan pendamping, saya memisahkan tas menjadi dua bagian: dokumen dan kebutuhan ruang bersalin di tas kecil, serta perlengkapan rawat inap 2-3 hari di tas utama. Fokus pada pakaian berkancing depan, dokumen BPJS/asuransi, dan bedong lembut secukupnya.',
    createdAt: '2026-12-22T14:00:00.000Z',
    repliesCount: 19,
    helpfulCount: 52,
    isModeratedVerified: true,
    reportCount: 0,
    status: 'published',
  },
  {
    id: 'post-seed-4',
    authorId: null,
    authorDisplay: 'Tim Edukasi PRENOVIA',
    stageLabel: 'Moderasi Komunitas',
    topic: 'Info Komunitas',
    title: 'Panduan menjaga privasi dan etika berbagi di ruang komunitas',
    excerpt:
      'Komunitas PRENOVIA hadir untuk saling menguatkan tanpa membagikan data medis sensitif atau memberikan saran pengobatan pribadi.',
    content:
      'Demi kenyamanan bersama, hindari mengunggah nomor identitas, hasil laboratorium lengkap, atau resep obat pribadi. Setiap cerita yang mengandung klaim terapi tanpa dasar medis atau promosi produk tidak terverifikasi akan ditinjau oleh tim moderasi.',
    createdAt: '2026-12-24T09:00:00.000Z',
    repliesCount: 6,
    helpfulCount: 44,
    isModeratedVerified: true,
    reportCount: 0,
    status: 'published',
  },
];

function resolveDataDir(): string {
  const baseDir = process.cwd();
  const configured = process.env.DATA_DIR ? process.env.DATA_DIR.trim() : './data';
  const resolved = path.resolve(baseDir, configured);
  if (!resolved.startsWith(baseDir + path.sep) && resolved !== baseDir) {
    return path.resolve(baseDir, 'data');
  }
  return resolved;
}

const DATA_DIR = resolveDataDir();
const DB_FILE = path.join(DATA_DIR, 'prenovia-db.json');

function ensureDbFile(): PrenoviaDatabase {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const initial: PrenoviaDatabase = {
      users: [],
      sessions: [],
      communityPosts: DEFAULT_COMMUNITY_POSTS,
      reports: [],
      contactMessages: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PrenoviaDatabase>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      communityPosts:
        Array.isArray(parsed.communityPosts) && parsed.communityPosts.length > 0
          ? parsed.communityPosts
          : DEFAULT_COMMUNITY_POSTS,
      reports: Array.isArray(parsed.reports) ? parsed.reports : [],
      contactMessages: Array.isArray(parsed.contactMessages) ? parsed.contactMessages : [],
    };
  } catch {
    const fallback: PrenoviaDatabase = {
      users: [],
      sessions: [],
      communityPosts: DEFAULT_COMMUNITY_POSTS,
      reports: [],
      contactMessages: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

let dbCache: PrenoviaDatabase = ensureDbFile();

function persistDb(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(dbCache, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_FILE);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function toPublicUser(user: StoredUser): UserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    journeyStage: user.journeyStage,
    createdAt: user.createdAt,
  };
}

export const dbStore = {
  findUserByEmail(email: string): StoredUser | undefined {
    const normalized = email.trim().toLowerCase();
    return dbCache.users.find((u) => u.email === normalized);
  },

  findUserById(id: string): StoredUser | undefined {
    return dbCache.users.find((u) => u.id === id);
  },

  createUser(user: StoredUser): StoredUser {
    dbCache.users.push(user);
    persistDb();
    return user;
  },

  updateUser(id: string, patch: Partial<StoredUser>): StoredUser | undefined {
    const idx = dbCache.users.findIndex((u) => u.id === id);
    if (idx === -1) return undefined;
    dbCache.users[idx] = { ...dbCache.users[idx], ...patch };
    persistDb();
    return dbCache.users[idx];
  },

  createSession(session: StoredSession): void {
    const now = Date.now();
    dbCache.sessions = dbCache.sessions.filter(
      (s) => new Date(s.expiresAt).getTime() > now,
    );
    dbCache.sessions.push(session);
    persistDb();
  },

  findSessionByRefreshHash(refreshTokenHash: string): StoredSession | undefined {
    const now = Date.now();
    return dbCache.sessions.find(
      (s) =>
        s.refreshTokenHash === refreshTokenHash &&
        new Date(s.expiresAt).getTime() > now,
    );
  },

  deleteSessionById(sessionId: string): void {
    dbCache.sessions = dbCache.sessions.filter((s) => s.id !== sessionId);
    persistDb();
  },

  deleteSessionsByUserId(userId: string): void {
    dbCache.sessions = dbCache.sessions.filter((s) => s.userId !== userId);
    persistDb();
  },

  listPublishedPosts(): CommunityPost[] {
    return dbCache.communityPosts
      .filter((post) => post.status === 'published')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map(({ authorId: _a, reportCount: _r, status: _s, ...publicPost }) => publicPost);
  },

  createCommunityPost(post: StoredCommunityPost): CommunityPost {
    dbCache.communityPosts.unshift(post);
    persistDb();
    const { authorId: _a, reportCount: _r, status: _s, ...publicPost } = post;
    return publicPost;
  },

  reportCommunityPost(postId: string, reason: string, details: string, ipHash: string): boolean {
    const post = dbCache.communityPosts.find((p) => p.id === postId);
    if (!post) return false;
    dbCache.reports.push({
      id: `rep-${crypto.randomUUID()}`,
      postId,
      reason,
      details,
      reporterIpHash: ipHash,
      createdAt: new Date().toISOString(),
    });
    post.reportCount += 1;
    if (post.reportCount >= 3) {
      post.status = 'flagged_review';
    }
    persistDb();
    return true;
  },

  saveContactMessage(msg: Omit<StoredContactMessage, 'id' | 'createdAt'>): StoredContactMessage {
    const record: StoredContactMessage = {
      ...msg,
      id: `msg-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    dbCache.contactMessages.push(record);
    persistDb();
    return record;
  },
};
