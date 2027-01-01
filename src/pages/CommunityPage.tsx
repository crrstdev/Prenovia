import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  CheckCircle2,
  Flag,
  Lock,
  MessageSquarePlus,
  ShieldCheck,
  X,
} from 'lucide-react';
import { EditorialImage } from '../components/common/EditorialImage';
import { useAuth } from '../hooks/useAuth';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { communityService } from '../services/communityService';
import type { CommunityPost } from '../types/prenovia';
import { formatLocalizedDate } from '../utils/healthCalculators';

const FALLBACK_POSTS: CommunityPost[] = [
  {
    id: 'post-seed-1',
    authorDisplay: 'Nadia K.',
    stageLabel: 'Trimester 2 · Minggu 20',
    topic: 'Cerita Kehamilan',
    title: 'Menemukan ketenangan di trimester kedua setelah mual berkurang',
    excerpt:
      'Berbagi rutinitas pagi sederhana, catatan gerak janin pertama, dan cara mempersiapkan daftar pertanyaan untuk kontrol USG rutin.',
    content:
      'Memasuki minggu ke-20, energi saya mulai pulih dibandingkan trimester pertama. Saya membiasakan berjalan santai 20 menit setiap pagi dan mencatat semua pertanyaan di aplikasi sebelum jadwal kontrol ke dokter kandungan.',
    createdAt: '2026-12-18T08:30:00.000Z',
    repliesCount: 14,
    helpfulCount: 38,
    isModeratedVerified: true,
  },
];

const TOPICS = [
  'Semua Topik',
  'Cerita Kehamilan',
  'Pengalaman Promil',
  'Diskusi Edukatif',
  'Info Komunitas',
] as const;

const TOPIC_LABELS_EN: Record<(typeof TOPICS)[number], string> = {
  'Semua Topik': 'All Topics',
  'Cerita Kehamilan': 'Pregnancy Stories',
  'Pengalaman Promil': 'Conception Journeys',
  'Diskusi Edukatif': 'Educational Discussions',
  'Info Komunitas': 'Community Updates',
};

export const CommunityPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';
  const queryClient = useQueryClient();
  const [selectedTopic, setSelectedTopic] = useState<(typeof TOPICS)[number]>('Semua Topik');
  const [composerOpen, setComposerOpen] = useState(false);
  const [reportingPost, setReportingPost] = useState<CommunityPost | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const postFormSchema = useMemo(
    () =>
      z.object({
        topic: z.enum(['Cerita Kehamilan', 'Pengalaman Promil', 'Diskusi Edukatif']),
        stageLabel: z
          .string()
          .trim()
          .min(3, isEn ? 'Minimum 3 characters' : 'Tahap perjalanan minimal 3 karakter')
          .max(50),
        title: z
          .string()
          .trim()
          .min(8, isEn ? 'Title must be at least 8 characters' : 'Judul minimal 8 karakter')
          .max(120),
        content: z
          .string()
          .trim()
          .min(20, isEn ? 'Story must be at least 20 characters' : 'Cerita minimal 20 karakter')
          .max(1500),
      }),
    [isEn],
  );

  type PostFormValues = z.infer<typeof postFormSchema>;

  const reportFormSchema = useMemo(
    () =>
      z.object({
        reason: z.enum([
          'Data Kesehatan Pribadi',
          'Klaim Medis Menyesatkan',
          'Spam atau Promosi',
          'Bahasa Tidak Pantas',
        ]),
        details: z.string().trim().max(400).optional(),
      }),
    [],
  );

  type ReportFormValues = z.infer<typeof reportFormSchema>;

  useDocumentMeta({
    title: isEn ? 'Mothers & Parents Community | PRENOVIA' : 'Komunitas Ibu & Calon Ibu | PRENOVIA',
    description: isEn
      ? 'A warm, moderated space for sharing pregnancy stories, conception reflections, and supportive discussion while keeping medical data private.'
      : 'Ruang berbagi cerita perjalanan kehamilan, pengalaman promil, dan diskusi edukatif yang bermoderasi dan menjaga privasi data medis.',
    canonicalPath: pathFor('community'),
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['community-posts'],
    queryFn: async () => {
      const res = await communityService.listPosts();
      return res.data.posts;
    },
    retry: 1,
  });

  const posts = data ?? (isError ? FALLBACK_POSTS : []);
  const filteredPosts =
    selectedTopic === 'Semua Topik'
      ? posts
      : posts.filter((p) => p.topic === selectedTopic);

  const postForm = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      topic: 'Cerita Kehamilan',
      stageLabel: '',
      title: '',
      content: '',
    },
  });

  const reportForm = useForm<ReportFormValues>({
    resolver: zodResolver(reportFormSchema),
    defaultValues: {
      reason: 'Klaim Medis Menyesatkan',
      details: '',
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: PostFormValues) => communityService.createPost(values),
    onSuccess: (res) => {
      setFeedbackMessage(
        res.message || (isEn ? 'Your story has been published.' : 'Cerita berhasil diterbitkan.'),
      );
      setErrorBanner(null);
      setComposerOpen(false);
      postForm.reset();
      void queryClient.invalidateQueries({ queryKey: ['community-posts'] });
    },
    onError: (err: Error) => {
      setErrorBanner(err.message);
    },
  });

  const reportMutation = useMutation({
    mutationFn: (values: ReportFormValues) => {
      if (!reportingPost) throw new Error('Post not selected.');
      return communityService.reportPost({
        postId: reportingPost.id,
        reason: values.reason,
        details: values.details,
      });
    },
    onSuccess: (res) => {
      setFeedbackMessage(
        res.message ||
          (isEn
            ? 'Report submitted to our moderation team.'
            : 'Laporan berhasil dikirim ke tim moderasi.'),
      );
      setReportingPost(null);
      reportForm.reset();
    },
    onError: (err: Error) => {
      setErrorBanner(err.message);
    },
  });

  return (
    <div className="bg-[#F9F6F2] py-14 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
              {isEn ? 'Mothers & Expecting Circle' : 'Komunitas Ibu & Calon Ibu'}
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#51464B] leading-tight">
              {isEn
                ? 'Warm Mutual Support Throughout Every Chapter of Motherhood.'
                : 'Saling Menguatkan dalam Perjalanan Menuju Peran Ibu.'}
            </h1>
            <p className="text-base sm:text-lg text-[#51464B]/85 leading-relaxed">
              {isEn
                ? 'Share pregnancy reflections, conception experiences, and respectful discussions guided by active moderation and strict medical privacy.'
                : 'Ruang berbagi cerita kehamilan, pengalaman promil, dan diskusi edukatif yang dikurasi dengan moderasi aktif demi keamanan emosional dan privasi setiap anggota.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => setComposerOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium transition-colors cursor-pointer"
                >
                  <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                  <span>{isEn ? 'Share Your Story' : 'Bagikan Cerita Anda'}</span>
                </button>
              ) : (
                <Link
                  to={pathFor('login')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium transition-colors"
                >
                  <span>{isEn ? 'Sign In to Share' : 'Masuk untuk Berbagi Cerita'}</span>
                </Link>
              )}
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-[2rem] overflow-hidden border border-[#E6DED8] bg-white">
              <EditorialImage
                src="/src/assets/images/community_mothers_circle_1798806876874.jpg"
                alt={
                  isEn
                    ? 'Three mothers talking warmly together'
                    : 'Komunitas ibu dan calon ibu berdiskusi dengan suasana hangat'
                }
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Privacy & Moderation Guardrail */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#E9DFEA]/45 border border-[#E6DED8] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-[#51464B]/85">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#9E5863] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong className="text-[#51464B]">
                {isEn ? 'Medical Privacy:' : 'Privasi Data Medis:'}
              </strong>{' '}
              {isEn
                ? 'Cycle logs, lab results, and personal health metrics are never shown publicly.'
                : 'Catatan siklus haid, riwayat laboratorium, dan identitas lengkap Anda tidak pernah ditampilkan secara publik.'}
            </p>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#9E5863] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong className="text-[#51464B]">
                {isEn ? 'Safety Moderation:' : 'Moderasi & Pelaporan:'}
              </strong>{' '}
              {isEn
                ? 'Report any unverified treatment claims or sensitive personal details immediately.'
                : 'Gunakan tombol laporkan bila menemukan klaim pengobatan tanpa dasar medis atau data pribadi sensitif.'}
            </p>
          </div>
        </div>

        {feedbackMessage && (
          <div
            role="status"
            className="p-4 rounded-2xl bg-white border border-[#D9A0A9] flex items-center justify-between gap-4 text-sm text-[#51464B]"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#9E5863] shrink-0" />
              <span>{feedbackMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackMessage(null)}
              aria-label={isEn ? 'Dismiss notification' : 'Tutup pemberitahuan'}
              className="text-[#898184] hover:text-[#51464B] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {errorBanner && (
          <div role="alert" className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-900">
            {errorBanner}
          </div>
        )}

        {/* Composer */}
        {composerOpen && isAuthenticated && (
          <form
            onSubmit={postForm.handleSubmit((vals) => createMutation.mutate(vals))}
            className="p-6 sm:p-8 rounded-[2rem] bg-white border border-[#D9A0A9] space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl font-semibold text-[#51464B]">
                {isEn ? 'Write a Community Story' : 'Tulis Cerita atau Diskusi Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                aria-label={isEn ? 'Close story composer' : 'Tutup formulir cerita'}
                className="p-1.5 rounded-lg text-[#898184] hover:bg-[#F9F6F2] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="post-topic" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Topic' : 'Topik Diskusi'}
                </label>
                <select
                  id="post-topic"
                  {...postForm.register('topic')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] bg-[#F9F6F2]/40 text-sm text-[#51464B]"
                >
                  <option value="Cerita Kehamilan">
                    {isEn ? 'Pregnancy Stories' : 'Cerita Kehamilan'}
                  </option>
                  <option value="Pengalaman Promil">
                    {isEn ? 'Conception Journeys' : 'Pengalaman Promil'}
                  </option>
                  <option value="Diskusi Edukatif">
                    {isEn ? 'Educational Discussions' : 'Diskusi Edukatif'}
                  </option>
                </select>
              </div>
              <div>
                <label htmlFor="post-stage" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Journey Stage (no personal info)' : 'Tahap Perjalanan (tanpa data pribadi)'}
                </label>
                <input
                  id="post-stage"
                  type="text"
                  placeholder={isEn ? 'e.g. Trimester 2 · Week 18' : 'Misal: Trimester 2 · Minggu 18'}
                  {...postForm.register('stageLabel')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] bg-[#F9F6F2]/40 text-sm text-[#51464B]"
                />
                {postForm.formState.errors.stageLabel && (
                  <p className="text-xs text-[#9E5863] mt-1">
                    {postForm.formState.errors.stageLabel.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="post-title" className="block text-sm font-medium text-[#51464B] mb-1.5">
                {isEn ? 'Title' : 'Judul Cerita'}
              </label>
              <input
                id="post-title"
                type="text"
                placeholder={isEn ? 'Give your story a clear title' : 'Tuliskan judul singkat cerita Anda'}
                {...postForm.register('title')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] bg-[#F9F6F2]/40 text-sm text-[#51464B]"
              />
              {postForm.formState.errors.title && (
                <p className="text-xs text-[#9E5863] mt-1">
                  {postForm.formState.errors.title.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="post-content" className="block text-sm font-medium text-[#51464B] mb-1.5">
                {isEn
                  ? 'Your Story (avoid phone numbers, addresses, or personal lab results)'
                  : 'Isi Cerita (hindari mencantumkan nomor telepon, alamat, atau hasil lab pribadi)'}
              </label>
              <textarea
                id="post-content"
                rows={4}
                placeholder={
                  isEn
                    ? 'Share supportive reflections or questions for fellow mothers...'
                    : 'Bagikan pengalaman positif atau pertanyaan reflektif untuk sesama calon ibu...'
                }
                {...postForm.register('content')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] bg-[#F9F6F2]/40 text-sm text-[#51464B]"
              />
              {postForm.formState.errors.content && (
                <p className="text-xs text-[#9E5863] mt-1">
                  {postForm.formState.errors.content.message}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="px-5 py-2.5 rounded-full border border-[#E6DED8] text-sm font-medium text-[#51464B] cursor-pointer"
              >
                {isEn ? 'Cancel' : 'Batal'}
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="px-6 py-2.5 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white text-sm font-medium cursor-pointer disabled:opacity-60"
              >
                {createMutation.isPending
                  ? isEn
                    ? 'Publishing...'
                    : 'Menerbitkan...'
                  : isEn
                    ? 'Publish Story'
                    : 'Terbitkan Cerita'}
              </button>
            </div>
          </form>
        )}

        {/* Topic Tabs */}
        <div
          role="tablist"
          aria-label={isEn ? 'Filter community topics' : 'Filter topik komunitas'}
          className="flex flex-wrap gap-2"
        >
          {TOPICS.map((topic) => {
            const active = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedTopic(topic)}
                className={`px-4 py-2 rounded-full font-ui text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#51464B] border-[#51464B] text-white'
                    : 'bg-white border-[#E6DED8] text-[#51464B]/80 hover:border-[#D9A0A9]'
                }`}
              >
                {isEn ? TOPIC_LABELS_EN[topic] : topic}
              </button>
            );
          })}
        </div>

        {/* Posts */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-52 rounded-[1.75rem] bg-white border border-[#E6DED8] animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                className="rounded-[1.75rem] bg-white border border-[#E6DED8] p-7 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#898184]">
                    <span>
                      <strong className="text-[#9E5863] font-medium">
                        {isEn ? TOPIC_LABELS_EN[post.topic] ?? post.topic : post.topic}
                      </strong>
                      <span aria-hidden="true"> · </span>
                      <span>{post.stageLabel}</span>
                    </span>
                    <span>{formatLocalizedDate(post.createdAt.slice(0, 10), locale)}</span>
                  </div>

                  <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#51464B] leading-snug">
                    {post.title}
                  </h2>

                  <p className="text-sm sm:text-base text-[#51464B]/85 leading-relaxed">
                    {post.content}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E6DED8] flex items-center justify-between gap-4 text-xs text-[#898184]">
                  <span>
                    {isEn ? 'By ' : 'Oleh '}
                    <strong className="text-[#51464B]">{post.authorDisplay}</strong>
                    {post.isModeratedVerified
                      ? isEn
                        ? ' · Moderation Verified'
                        : ' · Terverifikasi Moderasi'
                      : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => setReportingPost(post)}
                    aria-label={isEn ? `Report story ${post.title}` : `Laporkan cerita ${post.title}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#898184] hover:text-[#9E5863] transition-colors cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isEn ? 'Report' : 'Laporkan'}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Content Report Modal */}
        {reportingPost && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-dialog-title"
            className="fixed inset-0 z-50 bg-[#51464B]/45 flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md rounded-[2rem] bg-white border border-[#E6DED8] p-6 sm:p-7 space-y-5 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 id="report-dialog-title" className="font-editorial text-xl font-semibold text-[#51464B]">
                    {isEn ? 'Report Community Content' : 'Laporkan Konten Komunitas'}
                  </h2>
                  <p className="text-xs text-[#898184] mt-1 line-clamp-1">
                    {reportingPost.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReportingPost(null)}
                  aria-label={isEn ? 'Close report dialog' : 'Tutup dialog laporan'}
                  className="p-1 text-[#898184] hover:text-[#51464B] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={reportForm.handleSubmit((vals) => reportMutation.mutate(vals))}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="report-reason" className="block text-sm font-medium text-[#51464B] mb-1.5">
                    {isEn ? 'Reason' : 'Alasan Pelaporan'}
                  </label>
                  <select
                    id="report-reason"
                    {...reportForm.register('reason')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] bg-[#F9F6F2]/40"
                  >
                    <option value="Klaim Medis Menyesatkan">
                      {isEn ? 'Misleading Medical Claims' : 'Klaim Medis Menyesatkan'}
                    </option>
                    <option value="Data Kesehatan Pribadi">
                      {isEn ? 'Contains Private Health Details' : 'Mengandung Data Kesehatan Pribadi'}
                    </option>
                    <option value="Spam atau Promosi">
                      {isEn ? 'Spam or Unsolicited Promotion' : 'Spam atau Promosi Produk'}
                    </option>
                    <option value="Bahasa Tidak Pantas">
                      {isEn ? 'Inappropriate Language' : 'Bahasa Tidak Pantas'}
                    </option>
                  </select>
                </div>

                <div>
                  <label htmlFor="report-details" className="block text-sm font-medium text-[#51464B] mb-1.5">
                    {isEn ? 'Additional Notes (Optional)' : 'Catatan Tambahan (Opsional)'}
                  </label>
                  <textarea
                    id="report-details"
                    rows={3}
                    placeholder={
                      isEn ? 'Briefly explain why you are reporting this post...' : 'Jelaskan singkat alasan Anda melaporkan konten ini...'
                    }
                    {...reportForm.register('details')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] bg-[#F9F6F2]/40"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setReportingPost(null)}
                    className="px-4 py-2 rounded-full border border-[#E6DED8] text-sm font-medium text-[#51464B] cursor-pointer"
                  >
                    {isEn ? 'Cancel' : 'Batal'}
                  </button>
                  <button
                    type="submit"
                    disabled={reportMutation.isPending}
                    className="px-5 py-2 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white text-sm font-medium cursor-pointer disabled:opacity-60"
                  >
                    {reportMutation.isPending
                      ? isEn
                        ? 'Submitting...'
                        : 'Mengirim...'
                      : isEn
                        ? 'Submit Report'
                        : 'Kirim Laporan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
