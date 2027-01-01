import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, MailCheck, RefreshCw, ShieldAlert } from 'lucide-react';
import { ApiClientError } from '../api/client';
import { PasswordInputWithStrength } from '../components/common/PasswordInputWithStrength';
import { useAuth } from '../hooks/useAuth';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { authService } from '../services/authService';
import type { AdaptiveChallengePayload, UserProfile } from '../types/prenovia';
import { evaluatePasswordStrength } from '../utils/passwordPolicy';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuthenticatedUser } = useAuth();
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [journeyStage, setJourneyStage] = useState<UserProfile['journeyStage']>('planning');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [honeypotWebsite, setHoneypotWebsite] = useState('');

  const [adaptiveChallenge, setAdaptiveChallenge] = useState<AdaptiveChallengePayload | null>(null);
  const [challengeAnswer, setChallengeAnswer] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [verificationState, setVerificationState] = useState<{
    email: string;
    demoCode?: string;
  } | null>(null);
  const [codeInput, setCodeInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  useDocumentMeta({
    title: isEn ? 'Create Account | PRENOVIA' : 'Daftar Akun Baru | PRENOVIA',
    description: isEn
      ? 'Create your PRENOVIA account protected with passphrase hashing, email verification, and encrypted maternal health sync.'
      : 'Buat akun PRENOVIA yang terlindungi dengan kata sandi kuat, verifikasi email, dan penyimpanan data kesehatan terenkripsi.',
    canonicalPath: pathFor('register'),
  });

  const passwordValidation = useMemo(
    () => evaluatePasswordStrength(password, { email, name }),
    [password, email, name],
  );

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setServerError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setServerError(isEn ? 'Full name must be at least 2 characters.' : 'Nama lengkap minimal 2 karakter.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setServerError(isEn ? 'Please enter a valid email address.' : 'Masukkan format alamat email yang valid.');
      return;
    }
    if (!passwordValidation.valid) {
      setServerError(
        isEn
          ? passwordValidation.messageEn || 'Password does not meet security policy.'
          : passwordValidation.messageId || 'Kata sandi belum memenuhi kebijakan keamanan.',
      );
      return;
    }
    if (password !== confirmPassword) {
      setServerError(isEn ? 'Password confirmation does not match.' : 'Konfirmasi kata sandi tidak cocok.');
      return;
    }
    if (!acceptTerms) {
      setServerError(
        isEn
          ? 'Please agree to the Privacy Policy and Terms of Service.'
          : 'Silakan setujui Kebijakan Privasi dan Syarat Ketentuan terlebih dahulu.',
      );
      return;
    }
    if (adaptiveChallenge && !challengeAnswer.trim()) {
      setServerError(
        isEn ? 'Please answer the security verification prompt.' : 'Silakan jawab pertanyaan verifikasi keamanan.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.register({
        name: trimmedName,
        email: trimmedEmail,
        password,
        journeyStage,
        acceptTerms: true,
        website: honeypotWebsite,
        challengeToken: adaptiveChallenge?.challengeToken,
        challengeAnswer: challengeAnswer.trim() || undefined,
      });

      setVerificationState({
        email: res.data.user?.email || trimmedEmail,
        demoCode: res.data.verificationDemoCode,
      });
      setAdaptiveChallenge(null);
      setChallengeAnswer('');
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 403 && err.details && typeof err.details === 'object') {
        const details = err.details as {
          requiresCaptcha?: boolean;
          challenge?: AdaptiveChallengePayload;
        };
        if (details.requiresCaptcha && details.challenge) {
          setAdaptiveChallenge(details.challenge);
          setChallengeAnswer('');
        }
      }
      setServerError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to create account.'
            : 'Gagal mendaftarkan akun.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verifying || !verificationState || !codeInput.trim()) {
      setServerError(isEn ? 'Enter the verification code first.' : 'Masukkan kode verifikasi terlebih dahulu.');
      return;
    }
    setVerifying(true);
    setServerError(null);
    try {
      const res = await authService.verifyEmail({
        email: verificationState.email,
        code: codeInput.trim(),
      });
      setAuthenticatedUser(res.data.user);
      navigate(pathFor('account'));
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Email verification failed.'
            : 'Verifikasi email gagal.',
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleResendCode = async () => {
    if (!verificationState || resending) return;
    setResending(true);
    setServerError(null);
    setResendMessage(null);
    try {
      const res = await authService.resendVerification(verificationState.email);
      setVerificationState((prev) =>
        prev ? { ...prev, demoCode: res.data.verificationDemoCode ?? prev.demoCode } : prev,
      );
      setResendMessage(
        res.message ||
          (isEn
            ? 'A new verification code has been requested.'
            : 'Permintaan kode verifikasi baru telah diproses.'),
      );
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Unable to resend verification code.'
            : 'Gagal mengirim ulang kode verifikasi.',
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="py-14 lg:py-24 bg-[#F9F6F2]">
      <div className="max-w-lg mx-auto px-4">
        <div className="rounded-[2rem] bg-white border border-[#E6DED8] p-7 sm:p-9 space-y-6">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
              {isEn ? 'Join PRENOVIA' : 'Bergabung dengan PRENOVIA'}
            </p>
            <h1 className="font-editorial text-3xl font-semibold text-[#51464B]">
              {verificationState
                ? isEn
                  ? 'Verify Email Address'
                  : 'Verifikasi Alamat Email'
                : isEn
                  ? 'Start Your Journey'
                  : 'Mulai Perjalanan Anda'}
            </h1>
            <p className="text-sm text-[#51464B]/80">
              {verificationState
                ? isEn
                  ? `Enter the 6-digit verification code prepared for ${verificationState.email}.`
                  : `Masukkan kode verifikasi 6 digit untuk mengaktifkan akun ${verificationState.email}.`
                : isEn
                  ? 'Create a protected personal account with passphrase encryption and private health sync.'
                  : 'Daftarkan akun pribadi dengan kata sandi kuat dan sinkronisasi data kesehatan terenkripsi.'}
            </p>
          </div>

          {serverError && (
            <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-900">
              {serverError}
            </div>
          )}

          {resendMessage && (
            <div className="p-3.5 rounded-xl bg-[#F5EBED] border border-[#E6DED8] text-xs sm:text-sm text-[#51464B]">
              {resendMessage}
            </div>
          )}

          {verificationState ? (
            <form key="verify-form" onSubmit={handleVerifyEmail} className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#E9DFEA]/45 border border-[#E6DED8] flex items-start gap-2.5 text-xs sm:text-sm text-[#51464B]">
                <CheckCircle2 className="w-5 h-5 text-[#9E5863] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">
                    {isEn ? 'Registration request received.' : 'Permintaan pendaftaran diterima.'}
                  </p>
                  <p className="text-[#51464B]/80 mt-0.5">
                    {isEn
                      ? 'Verification code expires in 10 minutes (max 5 attempts).'
                      : 'Kode verifikasi berlaku 10 menit (maksimal 5 percobaan).'}
                  </p>
                </div>
              </div>

              {verificationState.demoCode && (
                <div className="p-3.5 rounded-xl bg-[#F5EBED] border border-[#E6DED8] text-xs text-[#51464B] flex items-center justify-between gap-2">
                  <span>
                    {isEn ? 'Local verification code:' : 'Kode verifikasi lokal:'}{' '}
                    <strong className="font-mono-tabular">{verificationState.demoCode}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setCodeInput(verificationState.demoCode || '')}
                    className="font-semibold text-[#9E5863] hover:underline cursor-pointer"
                  >
                    {isEn ? 'Use Code' : 'Gunakan Kode'}
                  </button>
                </div>
              )}

              <div>
                <label htmlFor="verify-code" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Verification Code (6 Digits)' : 'Kode Verifikasi (6 Digit)'}
                </label>
                <input
                  id="verify-code"
                  type="text"
                  inputMode="numeric"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder={isEn ? 'Enter 6-digit code' : 'Masukkan 6 digit kode'}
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
                      ? 'Verify & Activate Account'
                      : 'Verifikasi & Aktifkan Akun'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleResendCode}
                disabled={resending}
                className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#9E5863] hover:underline cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {resending
                    ? isEn
                      ? 'Requesting new code...'
                      : 'Mengirim ulang kode...'
                    : isEn
                      ? 'Resend verification code'
                      : 'Kirim ulang kode verifikasi'}
                </span>
              </button>
            </form>
          ) : (
            <form key="register-form" onSubmit={handleRegisterSubmit} noValidate className="space-y-4">
              {/* Anti-bot honeypot field hidden from human visitors */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="reg-website">Website</label>
                <input
                  id="reg-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypotWebsite}
                  onChange={(e) => setHoneypotWebsite(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="reg-name" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Full Name' : 'Nama Lengkap'}
                </label>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isEn ? 'e.g. Nadia Kusuma' : 'Misal: Nadia Kusuma'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                />
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Email Address' : 'Alamat Email'}
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                />
              </div>

              <div>
                <label htmlFor="reg-stage" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Current Journey Stage' : 'Tahap Perjalanan Saat Ini'}
                </label>
                <select
                  id="reg-stage"
                  value={journeyStage}
                  onChange={(e) => setJourneyStage(e.target.value as UserProfile['journeyStage'])}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] bg-[#F9F6F2]/40 text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                >
                  <option value="fertility">
                    {isEn ? 'Cycle & Fertility Tracking' : 'Pemantauan Siklus & Kesuburan'}
                  </option>
                  <option value="planning">
                    {isEn ? 'Pregnancy Planning' : 'Program Kehamilan (Promil)'}
                  </option>
                  <option value="pregnant">{isEn ? 'Currently Pregnant' : 'Sedang Hamil'}</option>
                  <option value="postpartum">
                    {isEn ? 'Birth Prep & Newborn Care' : 'Persiapan / Perawatan Bayi'}
                  </option>
                </select>
              </div>

              <PasswordInputWithStrength
                id="reg-password"
                label={isEn ? 'Password / Passphrase' : 'Kata Sandi / Passphrase'}
                value={password}
                onChange={setPassword}
                isEn={isEn}
                identityHints={{ email, name }}
                showStrengthMeter
              />

              <div className="space-y-1.5">
                <label htmlFor="reg-confirm" className="block text-sm font-medium text-[#51464B]">
                  {isEn ? 'Confirm Password' : 'Konfirmasi Kata Sandi'}
                </label>
                <div className="relative">
                  <input
                    id="reg-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={isEn ? 'Repeat your password' : 'Ulangi kata sandi Anda'}
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={isEn ? 'Toggle confirm password visibility' : 'Tampilkan konfirmasi sandi'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#898184] hover:text-[#51464B] cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {adaptiveChallenge && (
                <div className="p-4 rounded-2xl bg-[#F5EBED] border border-[#E6DED8] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#9E5863]">
                    <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{isEn ? 'Security Check Required' : 'Verifikasi Keamanan Tambahan'}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#51464B]">
                    {isEn ? adaptiveChallenge.promptEn : adaptiveChallenge.promptId}
                  </p>
                  <input
                    id="reg-challenge-answer"
                    type="text"
                    value={challengeAnswer}
                    onChange={(e) => setChallengeAnswer(e.target.value)}
                    placeholder={isEn ? 'Enter answer' : 'Masukkan jawaban'}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E6DED8] bg-white text-sm font-mono-tabular text-[#51464B] focus:border-[#9E5863] outline-none"
                  />
                </div>
              )}

              <label className="flex items-start gap-2.5 text-xs sm:text-sm text-[#51464B]/85 cursor-pointer pt-1">
                <input
                  id="reg-consent"
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-0.5 rounded border-[#E6DED8] accent-[#9E5863]"
                />
                <span>
                  {isEn ? (
                    <>
                      I agree to the{' '}
                      <Link to={pathFor('privacy')} className="text-[#9E5863] font-medium hover:underline">
                        Privacy Policy
                      </Link>{' '}
                      and{' '}
                      <Link to={pathFor('terms')} className="text-[#9E5863] font-medium hover:underline">
                        Terms &amp; Conditions
                      </Link>
                      .
                    </>
                  ) : (
                    <>
                      Saya menyetujui{' '}
                      <Link to={pathFor('privacy')} className="text-[#9E5863] font-medium hover:underline">
                        Kebijakan Privasi
                      </Link>{' '}
                      dan{' '}
                      <Link to={pathFor('terms')} className="text-[#9E5863] font-medium hover:underline">
                        Syarat &amp; Ketentuan
                      </Link>{' '}
                      PRENOVIA.
                    </>
                  )}
                </span>
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
              >
                <span>
                  {isSubmitting
                    ? isEn
                      ? 'Creating account...'
                      : 'Mendaftarkan...'
                    : isEn
                      ? 'Create PRENOVIA Account'
                      : 'Daftar Akun PRENOVIA'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          )}

          <p className="pt-3 border-t border-[#E6DED8] text-sm text-center text-[#51464B]/80">
            {isEn ? 'Already have an account?' : 'Sudah punya akun?'}{' '}
            <Link to={pathFor('login')} className="font-semibold text-[#9E5863] hover:underline">
              {isEn ? 'Sign in here' : 'Masuk di sini'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
