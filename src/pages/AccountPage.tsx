import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarHeart, HeartPulse, LogOut, MessageSquareHeart, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { formatLocalizedDate } from '../utils/healthCalculators';

const STAGE_LABELS = {
  id: {
    fertility: 'Pemantauan Siklus & Kesuburan',
    planning: 'Program Kehamilan (Promil)',
    pregnant: 'Sedang Hamil',
    postpartum: 'Persiapan & Perawatan Bayi',
  },
  en: {
    fertility: 'Cycle & Fertility Tracking',
    planning: 'Pregnancy Planning',
    pregnant: 'Currently Pregnant',
    postpartum: 'Birth Prep & Newborn Care',
  },
} as const;

export const AccountPage: React.FC = () => {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';
  const navigate = useNavigate();

  useDocumentMeta({
    title: isEn ? 'My Account | PRENOVIA' : 'Akun Saya | PRENOVIA',
    description: isEn
      ? 'Manage your verified PRENOVIA profile and protected session.'
      : 'Kelola profil dan sesi terenkripsi akun PRENOVIA Anda.',
    canonicalPath: pathFor('account'),
  });

  const handleLogout = async () => {
    await logout();
    navigate(pathFor('login'));
  };

  if (isLoading) {
    return (
      <div className="py-20 max-w-3xl mx-auto px-4">
        <div className="h-44 rounded-[2rem] bg-white border border-[#E6DED8] animate-pulse" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="bg-[#F9F6F2] py-20 max-w-lg mx-auto px-4 text-center space-y-5">
        <h1 className="font-editorial text-3xl font-semibold text-[#51464B]">
          {isEn ? 'You Are Not Signed In' : 'Anda Belum Masuk'}
        </h1>
        <p className="text-sm sm:text-base text-[#51464B]/80">
          {isEn
            ? 'Please sign in first to view your profile and join community discussions.'
            : 'Silakan masuk terlebih dahulu untuk melihat profil akun dan mengikuti diskusi komunitas.'}
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to={pathFor('login')}
            className="px-6 py-2.5 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium"
          >
            {isEn ? 'Sign In' : 'Masuk'}
          </Link>
          <Link
            to={pathFor('register')}
            className="px-6 py-2.5 rounded-full bg-white border border-[#E6DED8] text-[#51464B] font-ui text-sm font-medium"
          >
            {isEn ? 'Create Account' : 'Daftar Akun'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F9F6F2] py-14 lg:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <div className="rounded-[2rem] bg-white border border-[#E6DED8] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
              {isEn ? 'Verified Member Profile' : 'Profil Pengguna Terverifikasi'}
            </p>
            <h1 className="font-editorial text-3xl font-semibold text-[#51464B]">{user.name}</h1>
            <p className="text-sm text-[#51464B]/85">
              {user.email} · {STAGE_LABELS[locale][user.journeyStage]}
            </p>
            <p className="text-xs text-[#898184]">
              {isEn ? 'Member since ' : 'Bergabung sejak '}
              {formatLocalizedDate(user.createdAt.slice(0, 10), locale)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E6DED8] hover:border-[#9E5863] text-sm font-medium text-[#51464B] hover:text-[#9E5863] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>{isEn ? 'Sign Out' : 'Keluar'}</span>
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-[#E9DFEA]/45 border border-[#E6DED8] flex items-start gap-3 text-xs sm:text-sm text-[#51464B]/85">
          <ShieldCheck className="w-5 h-5 text-[#9E5863] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            {isEn ? (
              <>
                Your web session runs over protected <strong className="text-[#51464B]">HttpOnly</strong> cookies with automatic token rotation. No passwords or sensitive credentials are stored in browser localStorage.
              </>
            ) : (
              <>
                Sesi web Anda berjalan di atas cookie <strong className="text-[#51464B]">HttpOnly</strong> dengan rotasi token otomatis. Tidak ada kata sandi atau kredensial sensitif yang disimpan di penyimpanan lokal browser.
              </>
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <Link
            to={pathFor('fertility')}
            className="p-6 rounded-[1.75rem] bg-white border border-[#E6DED8] hover:border-[#9E5863] transition-colors space-y-2"
          >
            <CalendarHeart className="w-6 h-6 text-[#9E5863]" aria-hidden="true" />
            <h2 className="font-editorial text-lg font-semibold text-[#51464B]">
              {isEn ? 'Fertility & Planning' : 'Fertility & Promil'}
            </h2>
            <p className="text-xs sm:text-sm text-[#51464B]/80">
              {isEn
                ? 'Estimate your fertile window and organize preconception goals.'
                : 'Hitung jendela subur dan kelola checklist prakonsepsi.'}
            </p>
          </Link>

          <Link
            to={pathFor('pregnancy')}
            className="p-6 rounded-[1.75rem] bg-white border border-[#E6DED8] hover:border-[#9E5863] transition-colors space-y-2"
          >
            <HeartPulse className="w-6 h-6 text-[#9E5863]" aria-hidden="true" />
            <h2 className="font-editorial text-lg font-semibold text-[#51464B]">
              Pregnancy Tracker
            </h2>
            <p className="text-xs sm:text-sm text-[#51464B]/80">
              {isEn
                ? 'Estimate gestational weeks, due date, and birth essentials.'
                : 'Pantau usia kehamilan, estimasi HPL, dan tas bersalin.'}
            </p>
          </Link>

          <Link
            to={pathFor('community')}
            className="p-6 rounded-[1.75rem] bg-white border border-[#E6DED8] hover:border-[#9E5863] transition-colors space-y-2"
          >
            <MessageSquareHeart className="w-6 h-6 text-[#9E5863]" aria-hidden="true" />
            <h2 className="font-editorial text-lg font-semibold text-[#51464B]">
              {isEn ? 'Community Space' : 'Ruang Komunitas'}
            </h2>
            <p className="text-xs sm:text-sm text-[#51464B]/80">
              {isEn
                ? 'Share reflections or read supportive parent discussions.'
                : 'Bagikan cerita perjalanan atau ikuti diskusi ibu lainnya.'}
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
};
