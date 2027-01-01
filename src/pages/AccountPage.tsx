import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarHeart,
  CheckCircle2,
  Database,
  HeartPulse,
  KeyRound,
  Laptop,
  Lock,
  LogOut,
  MessageSquareHeart,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { PasswordInputWithStrength } from '../components/common/PasswordInputWithStrength';
import { useAuth } from '../hooks/useAuth';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { authService } from '../services/authService';
import type {
  ActiveSessionInfo,
  SyncHealthRecordItem,
  UserProfile,
} from '../types/prenovia';
import { formatLocalizedDate } from '../utils/healthCalculators';
import { evaluatePasswordStrength } from '../utils/passwordPolicy';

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
  const { user, isLoading, isAuthenticated, logout, setAuthenticatedUser } = useAuth();
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';
  const navigate = useNavigate();

  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Profile update state
  const [editName, setEditName] = useState('');
  const [editStage, setEditStage] = useState<UserProfile['journeyStage']>('planning');
  const [savingProfile, setSavingProfile] = useState(false);

  // Sessions state
  const [sessions, setSessions] = useState<ActiveSessionInfo[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [loggingOutAll, setLoggingOutAll] = useState(false);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  // TOTP MFA setup state
  const [mfaSetupData, setMfaSetupData] = useState<{ secret: string; otpauthUri: string } | null>(null);
  const [mfaConfirmCode, setMfaConfirmCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [mfaWorking, setMfaWorking] = useState(false);

  // Encrypted Health Sync state
  const [syncRecords, setSyncRecords] = useState<SyncHealthRecordItem[]>([]);
  const [syncNote, setSyncNote] = useState('');
  const [syncCycleDay, setSyncCycleDay] = useState('12');
  const [syncBusy, setSyncBusy] = useState(false);

  useDocumentMeta({
    title: isEn ? 'My Account & Security | PRENOVIA' : 'Akun & Keamanan Saya | PRENOVIA',
    description: isEn
      ? 'Manage your verified PRENOVIA profile, active sessions, TOTP MFA, and AES-256-GCM encrypted health sync.'
      : 'Kelola profil PRENOVIA, sesi aktif, autentikasi dua faktor, dan sinkronisasi data kesehatan terenkripsi.',
    canonicalPath: pathFor('account'),
  });

  const loadAccountSecurityData = useCallback(async () => {
    setLoadingSessions(true);
    try {
      const [sessRes, syncRes] = await Promise.all([
        authService.listSessions(),
        authService.syncPull(),
      ]);
      setSessions(sessRes.data.sessions);
      setSyncRecords(syncRes.data.records);
    } catch {
      // Non-blocking secondary panel refresh
    } finally {
      setLoadingSessions(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      setEditName(user.name);
      setEditStage(user.journeyStage);
      void loadAccountSecurityData();
    }
  }, [user, loadAccountSecurityData]);

  const handleLogout = async () => {
    await logout();
    navigate(pathFor('login'));
  };

  const handleLogoutAll = async () => {
    if (loggingOutAll) return;
    setLoggingOutAll(true);
    setErrorNotice(null);
    try {
      await authService.logoutAll();
      setAuthenticatedUser(null);
      navigate(pathFor('login'));
    } catch (err) {
      setErrorNotice(
        err instanceof Error ? err.message : isEn ? 'Unable to terminate sessions.' : 'Gagal menghentikan semua sesi.',
      );
      setLoggingOutAll(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingProfile || editName.trim().length < 2) return;
    setSavingProfile(true);
    setErrorNotice(null);
    setStatusNotice(null);
    try {
      const res = await authService.updateProfile({
        name: editName.trim(),
        journeyStage: editStage,
      });
      setAuthenticatedUser(res.data.user);
      setStatusNotice(res.message || (isEn ? 'Profile updated.' : 'Profil berhasil diperbarui.'));
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : isEn ? 'Update failed.' : 'Gagal memperbarui profil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    setErrorNotice(null);
    try {
      await authService.revokeSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      setStatusNotice(isEn ? 'Device session revoked.' : 'Sesi perangkat berhasil dicabut.');
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : isEn ? 'Failed to revoke session.' : 'Gagal mencabut sesi.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (changingPassword || !user) return;
    setErrorNotice(null);
    setStatusNotice(null);

    const check = evaluatePasswordStrength(newPassword, { email: user.email, name: user.name });
    if (!check.valid) {
      setErrorNotice(
        isEn
          ? check.messageEn || 'New password does not meet policy.'
          : check.messageId || 'Kata sandi baru belum memenuhi kebijakan.',
      );
      return;
    }

    setChangingPassword(true);
    try {
      const res = await authService.changePassword({ currentPassword, newPassword });
      setAuthenticatedUser(res.data.user);
      setCurrentPassword('');
      setNewPassword('');
      setStatusNotice(
        res.message ||
          (isEn
            ? 'Password changed and other sessions revoked.'
            : 'Kata sandi diperbarui dan sesi perangkat lain dicabut.'),
      );
      void loadAccountSecurityData();
    } catch (err) {
      setErrorNotice(
        err instanceof Error ? err.message : isEn ? 'Failed to update password.' : 'Gagal mengubah kata sandi.',
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleStartMfaSetup = async () => {
    if (mfaWorking) return;
    setMfaWorking(true);
    setErrorNotice(null);
    try {
      const res = await authService.mfaSetup();
      setMfaSetupData(res.data);
      setRecoveryCodes(null);
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : isEn ? 'MFA setup failed.' : 'Gagal memulai pengaturan MFA.');
    } finally {
      setMfaWorking(false);
    }
  };

  const handleConfirmMfaEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mfaWorking || !mfaConfirmCode.trim()) return;
    setMfaWorking(true);
    setErrorNotice(null);
    try {
      const res = await authService.mfaEnable(mfaConfirmCode.trim());
      setAuthenticatedUser(res.data.user);
      setRecoveryCodes(res.data.recoveryCodes);
      setMfaSetupData(null);
      setMfaConfirmCode('');
      setStatusNotice(res.message || (isEn ? 'Two-factor MFA enabled.' : 'MFA dua faktor berhasil diaktifkan.'));
      void loadAccountSecurityData();
    } catch (err) {
      setErrorNotice(
        err instanceof Error ? err.message : isEn ? 'Invalid TOTP verification code.' : 'Kode TOTP tidak valid.',
      );
    } finally {
      setMfaWorking(false);
    }
  };

  const handleDisableMfa = async () => {
    if (mfaWorking) return;
    setMfaWorking(true);
    setErrorNotice(null);
    try {
      const res = await authService.mfaDisable();
      setAuthenticatedUser(res.data.user);
      setRecoveryCodes(null);
      setMfaSetupData(null);
      setStatusNotice(res.message || (isEn ? 'MFA disabled.' : 'MFA dinonaktifkan.'));
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : isEn ? 'Unable to disable MFA.' : 'Gagal menonaktifkan MFA.');
    } finally {
      setMfaWorking(false);
    }
  };

  const handlePushHealthRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (syncBusy || !syncNote.trim()) return;
    setSyncBusy(true);
    setErrorNotice(null);
    try {
      const recordId = `rec-${Date.now()}`;
      await authService.syncPush([
        {
          id: recordId,
          recordType: 'fertility_cycle',
          data: {
            cycleDay: Number(syncCycleDay) || 1,
            note: syncNote.trim(),
            recordedOn: new Date().toISOString().slice(0, 10),
          },
        },
      ]);
      setSyncNote('');
      const refreshed = await authService.syncPull();
      setSyncRecords(refreshed.data.records);
      setStatusNotice(
        isEn
          ? 'Health note encrypted with AES-256-GCM and synced.'
          : 'Catatan kesehatan terenkripsi AES-256-GCM berhasil disinkronkan.',
      );
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : isEn ? 'Sync failed.' : 'Sinkronisasi gagal.');
    } finally {
      setSyncBusy(false);
    }
  };

  const handleDeleteHealthRecord = async (id: string) => {
    setErrorNotice(null);
    try {
      await authService.deleteSyncRecord(id);
      setSyncRecords((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : isEn ? 'Delete failed.' : 'Gagal menghapus catatan.');
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 max-w-4xl mx-auto px-4">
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
            ? 'Please sign in first to view your profile, active sessions, and encrypted health sync.'
            : 'Silakan masuk terlebih dahulu untuk melihat profil akun, sesi aktif, dan sinkronisasi data terenkripsi.'}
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
    <div className="bg-[#F9F6F2] py-14 lg:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        {/* Header Card */}
        <div className="rounded-[2rem] bg-white border border-[#E6DED8] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
              {user.role === 'admin'
                ? isEn
                  ? 'Verified Administrator'
                  : 'Administrator Terverifikasi'
                : isEn
                  ? 'Verified Member Profile'
                  : 'Profil Pengguna Terverifikasi'}
            </p>
            <h1 className="font-editorial text-3xl font-semibold text-[#51464B]">{user.name}</h1>
            <p className="text-sm text-[#51464B]/85">
              {user.email} · {STAGE_LABELS[locale][user.journeyStage]}
            </p>
            <p className="text-xs text-[#898184]">
              {isEn ? 'Member since ' : 'Bergabung sejak '}
              {formatLocalizedDate(user.createdAt.slice(0, 10), locale)}
              {user.mfaEnabled ? (isEn ? ' · MFA Active' : ' · MFA Aktif') : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to={pathFor('security')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#E9DFEA]/60 hover:bg-[#E9DFEA] text-xs sm:text-sm font-medium text-[#51464B] transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-[#9E5863]" aria-hidden="true" />
              <span>{isEn ? 'Security Console' : 'Pusat Keamanan'}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E6DED8] hover:border-[#9E5863] text-sm font-medium text-[#51464B] hover:text-[#9E5863] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>{isEn ? 'Sign Out' : 'Keluar'}</span>
            </button>
          </div>
        </div>

        {statusNotice && (
          <div className="p-4 rounded-2xl bg-[#F5EBED] border border-[#E6DED8] flex items-center gap-2.5 text-sm text-[#51464B]">
            <CheckCircle2 className="w-5 h-5 text-[#9E5863] shrink-0" />
            <span>{statusNotice}</span>
          </div>
        )}

        {errorNotice && (
          <div role="alert" className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-900">
            {errorNotice}
          </div>
        )}

        {/* Quick Navigation */}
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
            <h2 className="font-editorial text-lg font-semibold text-[#51464B]">Pregnancy Tracker</h2>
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

        {/* Profile & Password Management */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-[2rem] bg-white border border-[#E6DED8] p-7 space-y-4"
          >
            <h2 className="font-editorial text-xl font-semibold text-[#51464B]">
              {isEn ? 'Update Member Profile' : 'Perbarui Profil Pengguna'}
            </h2>
            <div>
              <label htmlFor="acc-name" className="block text-sm font-medium text-[#51464B] mb-1.5">
                {isEn ? 'Full Name' : 'Nama Lengkap'}
              </label>
              <input
                id="acc-name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
              />
            </div>
            <div>
              <label htmlFor="acc-stage" className="block text-sm font-medium text-[#51464B] mb-1.5">
                {isEn ? 'Journey Stage' : 'Tahap Perjalanan'}
              </label>
              <select
                id="acc-stage"
                value={editStage}
                onChange={(e) => setEditStage(e.target.value as UserProfile['journeyStage'])}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] bg-[#F9F6F2]/40 text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
              >
                <option value="fertility">{STAGE_LABELS[locale].fertility}</option>
                <option value="planning">{STAGE_LABELS[locale].planning}</option>
                <option value="pregnant">{STAGE_LABELS[locale].pregnant}</option>
                <option value="postpartum">{STAGE_LABELS[locale].postpartum}</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium cursor-pointer disabled:opacity-60"
            >
              {savingProfile
                ? isEn
                  ? 'Saving...'
                  : 'Menyimpan...'
                : isEn
                  ? 'Save Profile'
                  : 'Simpan Profil'}
            </button>
          </form>

          <form
            onSubmit={handleChangePassword}
            className="rounded-[2rem] bg-white border border-[#E6DED8] p-7 space-y-4"
          >
            <h2 className="font-editorial text-xl font-semibold text-[#51464B]">
              {isEn ? 'Change Password' : 'Ubah Kata Sandi'}
            </h2>
            <div>
              <label htmlFor="acc-curr-pw" className="block text-sm font-medium text-[#51464B] mb-1.5">
                {isEn ? 'Current Password' : 'Kata Sandi Saat Ini'}
              </label>
              <input
                id="acc-curr-pw"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
              />
            </div>
            <PasswordInputWithStrength
              id="acc-new-pw"
              label={isEn ? 'New Passphrase (min. 15 chars)' : 'Kata Sandi Baru (min. 15 karakter)'}
              value={newPassword}
              onChange={setNewPassword}
              isEn={isEn}
              identityHints={{ email: user.email, name: user.name }}
              showStrengthMeter
            />
            <button
              type="submit"
              disabled={changingPassword}
              className="px-5 py-2.5 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium cursor-pointer disabled:opacity-60"
            >
              {changingPassword
                ? isEn
                  ? 'Updating...'
                  : 'Memperbarui...'
                : isEn
                  ? 'Update Password'
                  : 'Perbarui Kata Sandi'}
            </button>
          </form>
        </div>

        {/* Two-Factor Authentication (TOTP MFA) */}
        <div className="rounded-[2rem] bg-white border border-[#E6DED8] p-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#9E5863]">
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>{isEn ? 'Two-Factor Authentication (TOTP)' : 'Autentikasi Dua Faktor (TOTP MFA)'}</span>
              </div>
              <h2 className="font-editorial text-xl font-semibold text-[#51464B]">
                {user.mfaEnabled
                  ? isEn
                    ? 'TOTP Authenticator Active'
                    : 'Aplikasi Authenticator Aktif'
                  : isEn
                    ? 'Protect Your Account with TOTP MFA'
                    : 'Lindungi Akun Anda dengan TOTP MFA'}
              </h2>
              <p className="text-xs sm:text-sm text-[#51464B]/80">
                {isEn
                  ? 'Compatible with Google Authenticator, 1Password, or Bitwarden. Required for admin roles.'
                  : 'Kompatibel dengan Google Authenticator, 1Password, atau Bitwarden. Wajib aktif untuk akun administrator.'}
              </p>
            </div>

            {user.mfaEnabled ? (
              user.role !== 'admin' && (
                <button
                  type="button"
                  onClick={handleDisableMfa}
                  disabled={mfaWorking}
                  className="px-4 py-2 rounded-full border border-[#E6DED8] hover:border-red-400 text-xs sm:text-sm font-medium text-[#51464B] hover:text-red-700 cursor-pointer shrink-0"
                >
                  {isEn ? 'Disable MFA' : 'Nonaktifkan MFA'}
                </button>
              )
            ) : (
              !mfaSetupData && (
                <button
                  type="button"
                  onClick={handleStartMfaSetup}
                  disabled={mfaWorking}
                  className="px-5 py-2.5 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium cursor-pointer shrink-0"
                >
                  {isEn ? 'Enable TOTP MFA' : 'Aktifkan TOTP MFA'}
                </button>
              )
            )}
          </div>

          {mfaSetupData && (
            <form onSubmit={handleConfirmMfaEnable} className="p-5 rounded-2xl bg-[#F9F6F2] border border-[#E6DED8] space-y-4">
              <div className="space-y-1 text-xs sm:text-sm text-[#51464B]">
                <p className="font-semibold">
                  {isEn
                    ? '1. Add this Base32 key to your authenticator app:'
                    : '1. Tambahkan kunci Base32 berikut ke aplikasi authenticator Anda:'}
                </p>
                <p className="font-mono-tabular p-2.5 rounded-xl bg-white border border-[#E6DED8] break-all select-all">
                  {mfaSetupData.secret}
                </p>
                <p className="text-[11px] text-[#898184] break-all">{mfaSetupData.otpauthUri}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={mfaConfirmCode}
                  onChange={(e) => setMfaConfirmCode(e.target.value)}
                  placeholder={isEn ? 'Enter 6-digit TOTP code' : 'Masukkan 6 digit kode TOTP'}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E6DED8] bg-white text-sm font-mono-tabular text-[#51464B] focus:border-[#9E5863] outline-none"
                />
                <button
                  type="submit"
                  disabled={mfaWorking}
                  className="px-5 py-2.5 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium cursor-pointer"
                >
                  {isEn ? 'Verify & Activate' : 'Verifikasi & Aktifkan'}
                </button>
              </div>
            </form>
          )}

          {recoveryCodes && (
            <div className="p-5 rounded-2xl bg-[#F5EBED] border border-[#E6DED8] space-y-2">
              <p className="text-xs sm:text-sm font-semibold text-[#51464B]">
                {isEn
                  ? 'Save these single-use recovery codes securely (shown once):'
                  : 'Simpan kode pemulihan sekali pakai ini di tempat aman (hanya tampil sekali):'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-tabular text-xs text-[#51464B]">
                {recoveryCodes.map((code) => (
                  <div key={code} className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E6DED8] text-center">
                    {code}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Active Sessions & Logout All Devices */}
        <div className="rounded-[2rem] bg-white border border-[#E6DED8] p-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#9E5863]">
                <Laptop className="w-4 h-4" aria-hidden="true" />
                <span>{isEn ? 'Active Device Sessions' : 'Sesi Perangkat Aktif'}</span>
              </div>
              <h2 className="font-editorial text-xl font-semibold text-[#51464B]">
                {isEn ? 'Session Protection & Device Control' : 'Kontrol Sesi & Perangkat'}
              </h2>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => void loadAccountSecurityData()}
                className="p-2.5 rounded-full border border-[#E6DED8] hover:border-[#9E5863] text-[#51464B] cursor-pointer"
                aria-label={isEn ? 'Refresh sessions' : 'Muat ulang sesi'}
              >
                <RefreshCw className={`w-4 h-4 ${loadingSessions ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={handleLogoutAll}
                disabled={loggingOutAll}
                className="px-4 py-2 rounded-full border border-red-200 bg-red-50 hover:bg-red-100 text-xs sm:text-sm font-medium text-red-900 cursor-pointer"
              >
                {loggingOutAll
                  ? isEn
                    ? 'Revoking...'
                    : 'Menghentikan...'
                  : isEn
                    ? 'Log Out All Devices'
                    : 'Keluar dari Semua Perangkat'}
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-2xl bg-[#F9F6F2] border border-[#E6DED8] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5 text-xs sm:text-sm text-[#51464B]">
                  <p className="font-medium flex items-center gap-2">
                    <span>{s.userAgentSummary || 'Web Session'}</span>
                    {s.isCurrent && (
                      <span className="px-2 py-0.5 rounded-full bg-[#E9DFEA] text-[11px] text-[#51464B]">
                        {isEn ? 'Current' : 'Perangkat Ini'}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[#898184]">
                    {isEn ? 'Last active: ' : 'Aktif terakhir: '}
                    {new Date(s.lastSeenAt).toLocaleString()}
                  </p>
                </div>
                {!s.isCurrent && (
                  <button
                    type="button"
                    onClick={() => void handleRevokeSession(s.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:underline cursor-pointer self-start sm:self-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Revoke' : 'Cabut Sesi'}</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* AES-256-GCM Encrypted Maternal Health Sync */}
        <div className="rounded-[2rem] bg-white border border-[#E6DED8] p-7 space-y-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#9E5863]">
              <Database className="w-4 h-4" aria-hidden="true" />
              <span>{isEn ? 'AES-256-GCM Encrypted Health Vault' : 'Catatan Kesehatan Terenkripsi AES-256-GCM'}</span>
            </div>
            <h2 className="font-editorial text-xl font-semibold text-[#51464B]">
              {isEn ? 'Private Maternal Cycle & Checkup Sync' : 'Sinkronisasi Catatan Siklus & Kehamilan'}
            </h2>
            <p className="text-xs sm:text-sm text-[#51464B]/80">
              {isEn
                ? 'Synced notes are encrypted at rest on PRENOVIA servers using AES-256-GCM with unique nonces and strict account ownership isolation.'
                : 'Setiap catatan dienkripsi di server menggunakan AES-256-GCM dengan nonce unik dan hanya dapat dibuka oleh akun Anda sendiri.'}
            </p>
          </div>

          <form onSubmit={handlePushHealthRecord} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="number"
              min={1}
              max={60}
              value={syncCycleDay}
              onChange={(e) => setSyncCycleDay(e.target.value)}
              placeholder={isEn ? 'Cycle day' : 'Hari siklus'}
              className="sm:col-span-3 px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm font-mono-tabular text-[#51464B] focus:border-[#9E5863] outline-none"
            />
            <input
              type="text"
              value={syncNote}
              onChange={(e) => setSyncNote(e.target.value)}
              placeholder={
                isEn
                  ? 'Add private symptom or prenatal reminder...'
                  : 'Tulis catatan pribadi siklus, nutrisi, atau jadwal kontrol...'
              }
              className="sm:col-span-6 px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
            />
            <button
              type="submit"
              disabled={syncBusy}
              className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium cursor-pointer disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              <span>{isEn ? 'Sync Encrypted' : 'Simpan Terenkripsi'}</span>
            </button>
          </form>

          {syncRecords.length > 0 && (
            <div className="space-y-2">
              {syncRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3.5 rounded-2xl bg-[#F9F6F2] border border-[#E6DED8] flex items-center justify-between gap-3 text-xs sm:text-sm text-[#51464B]"
                >
                  <div className="space-y-0.5">
                    <p className="font-medium flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#9E5863]" aria-hidden="true" />
                      <span>
                        {typeof rec.data.cycleDay === 'number'
                          ? `${isEn ? 'Cycle Day' : 'Hari ke-'}${rec.data.cycleDay}: `
                          : ''}
                        {String(rec.data.note || '')}
                      </span>
                    </p>
                    <p className="text-[11px] text-[#898184]">
                      {new Date(rec.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteHealthRecord(rec.id)}
                    aria-label={isEn ? 'Delete encrypted note' : 'Hapus catatan'}
                    className="p-1.5 rounded-lg text-[#898184] hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
