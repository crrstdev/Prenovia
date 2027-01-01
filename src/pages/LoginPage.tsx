import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, MailCheck, ShieldAlert } from 'lucide-react';
import { ApiClientError } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { authService } from '../services/authService';
import type { AdaptiveChallengePayload } from '../types/prenovia';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuthenticatedUser } = useAuth();
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(false);
  const [honeypotWebsite, setHoneypotWebsite] = useState('');

  const [adaptiveChallenge, setAdaptiveChallenge] = useState<AdaptiveChallengePayload | null>(null);
  const [challengeAnswer, setChallengeAnswer] = useState('');

  const [mfaState, setMfaState] = useState<{ mfaTicket: string; rememberSession: boolean } | null>(
    null,
  );
  const [mfaCode, setMfaCode] = useState('');
  const [verifyingMfa, setVerifyingMfa] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(null);
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  useDocumentMeta({
    title: isEn ? 'Sign In | PRENOVIA' : 'Masuk Akun | PRENOVIA',
    description: isEn
      ? 'Sign in to your PRENOVIA account with an encrypted HttpOnly session and adaptive security.'
      : 'Masuk ke akun PRENOVIA Anda dengan sesi terenkripsi dan perlindungan keamanan adaptif.',
    canonicalPath: pathFor('login'),
  });

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setServerError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setServerError(isEn ? 'Enter a valid email address.' : 'Masukkan alamat email yang valid.');
      return;
    }
    if (!password) {
      setServerError(isEn ? 'Password is required.' : 'Kata sandi wajib diisi.');
      return;
    }
    if (adaptiveChallenge && !challengeAnswer.trim()) {
      setServerError(
        isEn ? 'Please answer the security challenge.' : 'Silakan jawab verifikasi keamanan tambahan.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.login({
        email: trimmedEmail,
        password,
        rememberSession,
        website: honeypotWebsite,
        challengeToken: adaptiveChallenge?.challengeToken,
        challengeAnswer: challengeAnswer.trim() || undefined,
      });

      if (res.data.requiresMfa && res.data.mfaTicket) {
        setMfaState({
          mfaTicket: res.data.mfaTicket,
          rememberSession: Boolean(res.data.rememberSession),
        });
        setAdaptiveChallenge(null);
        setChallengeAnswer('');
        return;
      }

      if (res.data.user) {
        setAuthenticatedUser(res.data.user);
        navigate(pathFor('account'));
      }
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 403 && err.details && typeof err.details === 'object') {
        const details = err.details as {
          requiresVerification?: boolean;
          email?: string;
          verificationDemoCode?: string;
          requiresCaptcha?: boolean;
          challenge?: AdaptiveChallengePayload;
        };
        if (details.requiresVerification && details.email) {
          setPendingVerifyEmail(details.email);
          setDemoCode(details.verificationDemoCode || null);
          setServerError(err.message);
          return;
        }
        if (details.requiresCaptcha && details.challenge) {
          setAdaptiveChallenge(details.challenge);
          setChallengeAnswer('');
          setServerError(err.message);
          return;
        }
      }
      setServerError(
        err instanceof Error ? err.message : isEn ? 'Unable to sign in.' : 'Gagal masuk ke akun.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyingMfa || !mfaState || !mfaCode.trim()) return;
    setVerifyingMfa(true);
    setServerError(null);
    try {
      const res = await authService.mfaLoginVerify({
        mfaTicket: mfaState.mfaTicket,
        code: mfaCode.trim(),
        rememberSession: mfaState.rememberSession,
      });
      setAuthenticatedUser(res.data.user);
      navigate(pathFor('account'));
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Invalid authenticator code.'
            : 'Kode authenticator tidak valid.',
      );
    } finally {
      setVerifyingMfa(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verifying || !pendingVerifyEmail || !verificationCode.trim()) return;
    setVerifying(true);
    setServerError(null);
    try {
      const res = await authService.verifyEmail({
        email: pendingVerifyEmail,
        code: verificationCode.trim(),
      });
      setAuthenticatedUser(res.data.user);
      navigate(pathFor('account'));
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Invalid verification code.'
            : 'Kode verifikasi tidak valid.',
      );
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="py-14 lg:py-24 bg-[#F9F6F2]">
      <div className="max-w-md mx-auto px-4">
        <div className="rounded-[2rem] bg-white border border-[#E6DED8] p-7 sm:p-9 space-y-6">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
              {isEn ? 'PRENOVIA Account' : 'Akses Akun PRENOVIA'}
            </p>
            <h1 className="font-editorial text-3xl font-semibold text-[#51464B]">
              {mfaState
                ? isEn
                  ? 'Two-Factor Verification'
                  : 'Verifikasi Dua Faktor'
                : pendingVerifyEmail
                  ? isEn
                    ? 'Verify Your Email'
                    : 'Verifikasi Email Anda'
                  : isEn
                    ? 'Welcome Back'
                    : 'Selamat Datang Kembali'}
            </h1>
            <p className="text-sm text-[#51464B]/80">
              {mfaState
                ? isEn
                  ? 'Enter the 6-digit code from your authenticator app or a saved recovery code.'
                  : 'Masukkan kode 6 digit dari aplikasi authenticator Anda atau recovery code cadangan.'
                : pendingVerifyEmail
                  ? isEn
                    ? `Enter the verification code to activate ${pendingVerifyEmail}.`
                    : `Masukkan kode verifikasi untuk mengaktifkan akun ${pendingVerifyEmail}.`
                  : isEn
                    ? 'Sign in to continue your personal journey and join the community.'
                    : 'Masuk untuk melanjutkan catatan perjalanan dan berdiskusi di komunitas.'}
            </p>
          </div>

          {serverError && (
            <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-900">
              {serverError}
            </div>
          )}

          {mfaState ? (
            <form key="mfa-form" onSubmit={handleMfaSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-mfa-code" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Authenticator / Recovery Code' : 'Kode Authenticator / Recovery'}
                </label>
                <input
                  id="login-mfa-code"
                  type="text"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="123456"
                  autoComplete="one-time-code"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm font-mono-tabular text-[#51464B] focus:border-[#9E5863] outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={verifyingMfa}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium cursor-pointer disabled:opacity-60"
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>
                  {verifyingMfa
                    ? isEn
                      ? 'Verifying...'
                      : 'Memverifikasi...'
                    : isEn
                      ? 'Complete Sign In'
                      : 'Selesaikan Proses Masuk'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMfaState(null);
                  setMfaCode('');
                  setServerError(null);
                }}
                className="w-full text-xs text-[#898184] hover:text-[#51464B] cursor-pointer"
              >
                {isEn ? 'Use a different account' : 'Gunakan akun lain'}
              </button>
            </form>
          ) : pendingVerifyEmail ? (
            <form key="verify-form" onSubmit={handleVerifySubmit} className="space-y-4">
              {demoCode && (
                <div className="p-3.5 rounded-xl bg-[#F5EBED] border border-[#E6DED8] text-xs text-[#51464B] flex items-center justify-between gap-2">
                  <span>
                    {isEn ? 'Preview verification code:' : 'Kode verifikasi pratinjau:'}{' '}
                    <strong className="font-mono-tabular">{demoCode}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setVerificationCode(demoCode)}
                    className="text-[#9E5863] font-semibold hover:underline cursor-pointer"
                  >
                    {isEn ? 'Auto-fill' : 'Isi Otomatis'}
                  </button>
                </div>
              )}

              <div>
                <label htmlFor="login-verify-code" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Email Verification Code' : 'Kode Verifikasi Email'}
                </label>
                <input
                  id="login-verify-code"
                  type="text"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  placeholder={isEn ? '6-digit verification code' : '6 digit kode verifikasi'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm font-mono-tabular text-[#51464B] focus:border-[#9E5863] outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={verifying}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium cursor-pointer disabled:opacity-60"
              >
                <MailCheck className="w-4 h-4" aria-hidden="true" />
                <span>
                  {verifying
                    ? isEn
                      ? 'Verifying...'
                      : 'Memverifikasi...'
                    : isEn
                      ? 'Verify & Sign In'
                      : 'Verifikasi & Masuk'}
                </span>
              </button>
            </form>
          ) : (
            <form key="login-form" onSubmit={handleLoginSubmit} noValidate className="space-y-4">
              <div className="hidden" aria-hidden="true">
                <label htmlFor="login-website">Website</label>
                <input
                  id="login-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypotWebsite}
                  onChange={(e) => setHoneypotWebsite(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Email Address' : 'Alamat Email'}
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="block text-sm font-medium text-[#51464B]">
                    {isEn ? 'Password' : 'Kata Sandi'}
                  </label>
                  <Link to={pathFor('forgot')} className="text-xs font-medium text-[#9E5863] hover:underline">
                    {isEn ? 'Forgot password?' : 'Lupa kata sandi?'}
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isEn ? 'Enter your password' : 'Masukkan kata sandi'}
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={isEn ? 'Toggle password visibility' : 'Tampilkan atau sembunyikan sandi'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#898184] hover:text-[#51464B] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs sm:text-sm text-[#51464B]/85 cursor-pointer">
                <input
                  id="login-remember"
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                  className="rounded border-[#E6DED8] accent-[#9E5863]"
                />
                <span>
                  {isEn
                    ? 'Keep my session active safely on this device (30 days max)'
                    : 'Ingat sesi secara aman di perangkat ini (maks. 30 hari)'}
                </span>
              </label>

              {adaptiveChallenge && (
                <div className="p-4 rounded-2xl bg-[#F5EBED] border border-[#E6DED8] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#9E5863]">
                    <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{isEn ? 'Adaptive Security Check' : 'Verifikasi Keamanan Adaptif'}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#51464B]">
                    {isEn ? adaptiveChallenge.promptEn : adaptiveChallenge.promptId}
                  </p>
                  <input
                    id="login-challenge-answer"
                    type="text"
                    value={challengeAnswer}
                    onChange={(e) => setChallengeAnswer(e.target.value)}
                    placeholder={isEn ? 'Enter answer' : 'Masukkan jawaban'}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6DED8] bg-white text-sm font-mono-tabular text-[#51464B] focus:border-[#9E5863] outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
              >
                <span>
                  {isSubmitting
                    ? isEn
                      ? 'Signing in...'
                      : 'Memproses...'
                    : isEn
                      ? 'Sign In'
                      : 'Masuk'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[#E6DED8] space-y-3">
            <div className="flex items-start gap-2 text-xs text-[#898184]">
              <Lock className="w-4 h-4 text-[#9E5863] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {isEn
                  ? 'Sessions use encrypted HttpOnly cookies with rotation & reuse detection. Zero credentials stored in localStorage.'
                  : 'Sesi menggunakan cookie HttpOnly terenkripsi dengan rotasi token otomatis. Tidak ada kredensial yang disimpan di localStorage.'}
              </span>
            </div>
            <p className="text-sm text-center text-[#51464B]/80">
              {isEn ? 'New to PRENOVIA?' : 'Belum memiliki akun?'}{' '}
              <Link to={pathFor('register')} className="font-semibold text-[#9E5863] hover:underline">
                {isEn ? 'Create an Account' : 'Daftar Sekarang'}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
