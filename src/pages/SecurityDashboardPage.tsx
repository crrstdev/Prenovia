import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Archive,
  CheckCircle2,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { ApiClientError } from '../api/client';
import { PasswordInputWithStrength } from '../components/common/PasswordInputWithStrength';
import { useAuth } from '../hooks/useAuth';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { authService } from '../services/authService';
import type { SecurityDashboardSummaryDto } from '../types/prenovia';
import { evaluatePasswordStrength } from '../utils/passwordPolicy';

export const SecurityDashboardPage: React.FC = () => {
  const { user, setAuthenticatedUser } = useAuth();
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';

  const [loading, setLoading] = useState(true);
  const [bootstrapStatus, setBootstrapStatus] = useState<{
    hasAdmin: boolean;
    bootstrapOpen: boolean;
    requiresPasscode: boolean;
  } | null>(null);
  const [summary, setSummary] = useState<SecurityDashboardSummaryDto | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [creatingBackup, setCreatingBackup] = useState(false);

  // First-run admin bootstrap state
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [bootstrapping, setBootstrapping] = useState(false);
  const [bootstrapResult, setBootstrapResult] = useState<{
    mfaSecret: string;
    otpauthUri: string;
    recoveryCodes: string[];
  } | null>(null);

  useDocumentMeta({
    title: isEn ? 'Security Monitoring Console | PRENOVIA' : 'Pusat Monitoring Keamanan | PRENOVIA',
    description: isEn
      ? 'Monitor PRENOVIA authentication audit trails, anomaly alerts, encrypted backups, and account protections.'
      : 'Pantau jejak audit keamanan autentikasi, deteksi anomali, serta cadangan terenkripsi PRENOVIA.',
    canonicalPath: pathFor('security'),
  });

  const loadConsole = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const statusRes = await authService.adminBootstrapStatus();
      setBootstrapStatus(statusRes.data);

      if (statusRes.data.hasAdmin) {
        try {
          const sumRes = await authService.adminSecuritySummary();
          setSummary(sumRes.data);
        } catch (err) {
          setSummary(null);
          if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
            setErrorMsg(err.message);
          }
        }
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Unable to load security status.'
            : 'Gagal memuat status keamanan.',
      );
    } finally {
      setLoading(false);
    }
  }, [isEn]);

  useEffect(() => {
    void loadConsole();
  }, [loadConsole, user?.id, user?.mfaEnabled]);

  const handleAdminBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bootstrapping) return;
    setErrorMsg(null);

    const pwCheck = evaluatePasswordStrength(adminPassword, {
      email: adminEmail,
      name: adminName,
    });
    if (!pwCheck.valid) {
      setErrorMsg(
        isEn
          ? pwCheck.messageEn || 'Password does not meet security requirements.'
          : pwCheck.messageId || 'Kata sandi belum memenuhi kebijakan keamanan.',
      );
      return;
    }

    setBootstrapping(true);
    try {
      const res = await authService.adminBootstrap({
        name: adminName.trim(),
        email: adminEmail.trim().toLowerCase(),
        password: adminPassword,
        passcode: adminPasscode,
      });
      setAuthenticatedUser(res.data.user);
      setBootstrapResult({
        mfaSecret: res.data.mfaSecret,
        otpauthUri: res.data.otpauthUri,
        recoveryCodes: res.data.recoveryCodes,
      });
      await loadConsole();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Admin bootstrap failed.'
            : 'Aktivasi administrator gagal.',
      );
    } finally {
      setBootstrapping(false);
    }
  };

  const handleCreateBackup = async () => {
    if (creatingBackup) return;
    setCreatingBackup(true);
    setBackupNotice(null);
    setErrorMsg(null);
    try {
      const res = await authService.adminCreateBackup();
      setBackupNotice(
        `${res.message} (${res.data.backup.sizeBytes.toLocaleString()} bytes)`,
      );
      await loadConsole();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : isEn ? 'Backup failed.' : 'Gagal membuat cadangan.',
      );
    } finally {
      setCreatingBackup(false);
    }
  };

  return (
    <div className="bg-[#F9F6F2] py-14 lg:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
              {isEn ? 'Security Operations' : 'Audit & Keamanan Platform'}
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#51464B]">
              {isEn ? 'PRENOVIA Security Console' : 'Pusat Keamanan PRENOVIA'}
            </h1>
            <p className="text-sm text-[#51464B]/80 max-w-2xl">
              {isEn
                ? 'Audit authentication telemetry, brute-force lockouts, credential stuffing detections, and encrypted database backups.'
                : 'Pantau audit autentikasi, deteksi anomali brute-force/credential stuffing, sesi aktif, serta cadangan database terenkripsi.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadConsole()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E6DED8] hover:border-[#9E5863] text-xs font-medium text-[#51464B] cursor-pointer self-start"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isEn ? 'Refresh' : 'Muat Ulang'}</span>
          </button>
        </div>

        {bootstrapResult && (
          <div className="rounded-[2rem] bg-white border border-[#9E5863]/40 p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#9E5863]">
              <KeyRound className="w-5 h-5" />
              <span>
                {isEn
                  ? 'Administrator MFA Secret & Recovery Codes (Save Immediately)'
                  : 'Kunci MFA & Recovery Codes Administrator (Simpan Segera)'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#51464B]/85">
              Base32 Secret:{' '}
              <strong className="font-mono-tabular select-all">{bootstrapResult.mfaSecret}</strong>
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono-tabular text-[#51464B]">
              {bootstrapResult.recoveryCodes.map((c) => (
                <div key={c} className="px-2.5 py-1.5 rounded-lg bg-[#F9F6F2] border border-[#E6DED8] text-center">
                  {c}
                </div>
              ))}
            </div>
          </div>
        )}

        {loading && !bootstrapStatus ? (
          <div className="h-48 rounded-[2rem] bg-white border border-[#E6DED8] animate-pulse" />
        ) : bootstrapStatus?.bootstrapOpen ? (
          <div className="rounded-[2rem] bg-white border border-[#E6DED8] p-7 sm:p-9 max-w-xl space-y-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#9E5863]">
                <ShieldCheck className="w-4 h-4" />
                <span>{isEn ? 'First-Run Security Setup' : 'Aktivasi Keamanan Awal'}</span>
              </div>
              <h2 className="font-editorial text-2xl font-semibold text-[#51464B]">
                {isEn ? 'Claim Initial Administrator Account' : 'Buat Akun Administrator Pertama'}
              </h2>
              <p className="text-xs sm:text-sm text-[#51464B]/80">
                {isEn
                  ? 'No administrator exists yet. Claiming this role automatically provisions mandatory TOTP two-factor authentication.'
                  : 'Belum ada akun administrator terdaftar. Penetapan admin pertama otomatis mengaktifkan autentikasi dua faktor (TOTP MFA).'}
              </p>
            </div>

            {errorMsg && (
              <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-900">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleAdminBootstrap} className="space-y-4">
              <div>
                <label htmlFor="adm-name" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Administrator Name' : 'Nama Administrator'}
                </label>
                <input
                  id="adm-name"
                  type="text"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  placeholder="Security Lead PRENOVIA"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                />
              </div>

              <div>
                <label htmlFor="adm-email" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Administrator Email' : 'Email Administrator'}
                </label>
                <input
                  id="adm-email"
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="security@prenovia.id"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                />
              </div>

              <PasswordInputWithStrength
                id="adm-password"
                label={isEn ? 'Admin Passphrase (min. 15 chars)' : 'Passphrase Admin (min. 15 karakter)'}
                value={adminPassword}
                onChange={setAdminPassword}
                isEn={isEn}
                identityHints={{ email: adminEmail, name: adminName }}
                showStrengthMeter
              />

              {bootstrapStatus.requiresPasscode && (
                <div>
                  <label htmlFor="adm-passcode" className="block text-sm font-medium text-[#51464B] mb-1.5">
                    {isEn ? 'Bootstrap Passcode' : 'Passcode Bootstrap (Environment)'}
                  </label>
                  <input
                    id="adm-passcode"
                    type="password"
                    value={adminPasscode}
                    onChange={(e) => setAdminPasscode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={bootstrapping}
                className="w-full px-5 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium cursor-pointer disabled:opacity-60"
              >
                {bootstrapping
                  ? isEn
                    ? 'Provisioning Admin + MFA...'
                    : 'Mengaktifkan Admin + MFA...'
                  : isEn
                    ? 'Activate Administrator & MFA'
                    : 'Aktifkan Administrator & MFA'}
              </button>
            </form>
          </div>
        ) : summary ? (
          <div className="space-y-6">
            {backupNotice && (
              <div className="p-4 rounded-2xl bg-[#F5EBED] border border-[#E6DED8] flex items-center gap-2.5 text-sm text-[#51464B]">
                <CheckCircle2 className="w-5 h-5 text-[#9E5863] shrink-0" />
                <span>{backupNotice}</span>
              </div>
            )}

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: isEn ? 'Audit Events (24h)' : 'Event Audit (24j)',
                  value: summary.metrics.totalEvents24h,
                  icon: Activity,
                },
                {
                  label: isEn ? 'High / Critical Alerts' : 'Peringatan Kritis',
                  value: summary.metrics.highCriticalAlerts24h,
                  icon: AlertTriangle,
                },
                {
                  label: isEn ? 'Failed Logins (24h)' : 'Login Gagal (24j)',
                  value: summary.metrics.failedLogins24h,
                  icon: Lock,
                },
                {
                  label: isEn ? 'Encrypted Health Rows' : 'Data Kesehatan Terenkripsi',
                  value: summary.metrics.encryptedHealthRecordsCount,
                  icon: ShieldCheck,
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="p-5 rounded-[1.5rem] bg-white border border-[#E6DED8] space-y-2"
                  >
                    <Icon className="w-5 h-5 text-[#9E5863]" aria-hidden="true" />
                    <p className="font-mono-tabular text-2xl font-semibold text-[#51464B]">
                      {stat.value}
                    </p>
                    <p className="text-xs text-[#898184]">{stat.label}</p>
                  </div>
                );
              })}
            </div>

            {/* Backup & Posture Summary */}
            <div className="rounded-[2rem] bg-white border border-[#E6DED8] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 text-xs sm:text-sm text-[#51464B]">
                <p className="font-semibold">
                  {isEn ? 'Active Sessions & MFA Adoption' : 'Sesi Aktif & Adopsi MFA'}
                </p>
                <p className="text-[#898184]">
                  {summary.metrics.activeSessionsCount} {isEn ? 'active sessions' : 'sesi aktif'} ·{' '}
                  {summary.metrics.mfaEnabledUsersCount}/{summary.metrics.totalUsersCount}{' '}
                  {isEn ? 'users with MFA' : 'pengguna mengaktifkan MFA'} ·{' '}
                  {summary.metrics.activeLockouts} {isEn ? 'active temporary lockouts' : 'penguncian sementara aktif'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCreateBackup}
                disabled={creatingBackup}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-xs sm:text-sm font-medium cursor-pointer shrink-0"
              >
                <Archive className="w-4 h-4" />
                <span>
                  {creatingBackup
                    ? isEn
                      ? 'Encrypting Backup...'
                      : 'Mengenkripsi...'
                    : isEn
                      ? 'Create Encrypted Backup'
                      : 'Buat Cadangan Terenkripsi'}
                </span>
              </button>
            </div>

            {/* Audit Trail */}
            <div className="rounded-[2rem] bg-white border border-[#E6DED8] overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E6DED8]">
                <h2 className="font-editorial text-lg font-semibold text-[#51464B]">
                  {isEn ? 'Recent Security Audit Log' : 'Log Audit Keamanan Terbaru'}
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F9F6F2] text-[#898184] font-ui">
                    <tr>
                      <th className="px-5 py-3 font-medium">{isEn ? 'Event' : 'Peristiwa'}</th>
                      <th className="px-5 py-3 font-medium">{isEn ? 'Severity' : 'Tingkat'}</th>
                      <th className="px-5 py-3 font-medium">{isEn ? 'Endpoint' : 'Endpoint'}</th>
                      <th className="px-5 py-3 font-medium">{isEn ? 'Timestamp' : 'Waktu'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6DED8] text-[#51464B]">
                    {summary.recentEvents.map((ev) => (
                      <tr key={ev.id}>
                        <td className="px-5 py-3 font-mono-tabular text-xs font-medium">
                          {ev.eventType}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium ${
                              ev.severity === 'critical' || ev.severity === 'high'
                                ? 'bg-red-100 text-red-900'
                                : ev.severity === 'medium'
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-[#E9DFEA] text-[#51464B]'
                            }`}
                          >
                            {ev.severity}
                          </span>
                        </td>
                        <td className="px-5 py-3 font-mono-tabular text-xs text-[#898184]">
                          {ev.route}
                        </td>
                        <td className="px-5 py-3 text-xs text-[#898184]">
                          {new Date(ev.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-[2rem] bg-white border border-[#E6DED8] p-7 max-w-xl space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#9E5863]">
              <Lock className="w-4 h-4" />
              <span>{isEn ? 'Restricted Administrator Console' : 'Akses Khusus Administrator'}</span>
            </div>
            <p className="text-sm text-[#51464B]/85">
              {errorMsg ||
                (isEn
                  ? 'Please sign in with an MFA-verified administrator account to view audit telemetry and encrypted backups.'
                  : 'Masuk menggunakan akun administrator dengan TOTP MFA terverifikasi untuk melihat log audit dan cadangan terenkripsi.')}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to={pathFor('login')}
                className="px-5 py-2.5 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium"
              >
                {isEn ? 'Sign In' : 'Masuk'}
              </Link>
              <Link
                to={pathFor('account')}
                className="px-5 py-2.5 rounded-full border border-[#E6DED8] text-sm font-medium text-[#51464B]"
              >
                {isEn ? 'Back to Account' : 'Kembali ke Akun'}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
