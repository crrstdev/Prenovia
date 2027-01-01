import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Lock, MailCheck } from 'lucide-react';
import { ApiClientError } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { authService } from '../services/authService';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuthenticatedUser } = useAuth();
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';

  const [serverError, setServerError] = useState<string | null>(null);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(null);
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  const loginSchema = useMemo(
    () =>
      z.object({
        email: z
          .string()
          .trim()
          .email(isEn ? 'Enter a valid email address' : 'Masukkan alamat email yang valid')
          .max(120),
        password: z
          .string()
          .min(1, isEn ? 'Password is required' : 'Kata sandi wajib diisi')
          .max(72),
      }),
    [isEn],
  );

  type LoginFormValues = z.infer<typeof loginSchema>;

  useDocumentMeta({
    title: isEn ? 'Sign In | PRENOVIA' : 'Masuk Akun | PRENOVIA',
    description: isEn
      ? 'Sign in to your PRENOVIA account with an encrypted web session.'
      : 'Masuk ke akun PRENOVIA Anda menggunakan sesi terenkripsi yang aman.',
    canonicalPath: pathFor('login'),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const res = await authService.login(values);
      setAuthenticatedUser(res.data.user);
      navigate(pathFor('account'));
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 403 && err.details && typeof err.details === 'object') {
        const details = err.details as {
          requiresVerification?: boolean;
          email?: string;
          verificationDemoCode?: string;
        };
        if (details.requiresVerification && details.email) {
          setPendingVerifyEmail(details.email);
          setDemoCode(details.verificationDemoCode || null);
          setServerError(err.message);
          return;
        }
      }
      setServerError(
        err instanceof Error ? err.message : isEn ? 'Unable to sign in.' : 'Gagal masuk ke akun.',
      );
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingVerifyEmail || !verificationCode.trim()) return;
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
              {pendingVerifyEmail
                ? isEn
                  ? 'Verify Your Email'
                  : 'Verifikasi Email Anda'
                : isEn
                  ? 'Welcome Back'
                  : 'Selamat Datang Kembali'}
            </h1>
            <p className="text-sm text-[#51464B]/80">
              {pendingVerifyEmail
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

          {pendingVerifyEmail ? (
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
            <form key="login-form" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Email Address' : 'Alamat Email'}
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@email.com"
                  {...register('email')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                />
                {errors.email && (
                  <p className="text-xs text-[#9E5863] mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="block text-sm font-medium text-[#51464B]">
                    {isEn ? 'Password' : 'Kata Sandi'}
                  </label>
                  <Link
                    to={pathFor('forgot')}
                    className="text-xs font-medium text-[#9E5863] hover:underline"
                  >
                    {isEn ? 'Forgot password?' : 'Lupa kata sandi?'}
                  </Link>
                </div>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder={isEn ? 'Enter your password' : 'Masukkan kata sandi'}
                  {...register('password')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                />
                {errors.password && (
                  <p className="text-xs text-[#9E5863] mt-1">{errors.password.message}</p>
                )}
              </div>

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
                  ? 'Web sessions use protected HttpOnly cookies and stay isolated from mobile companion storage.'
                  : 'Sesi web menggunakan cookie HttpOnly terenkripsi dan terpisah dari penyimpanan aplikasi Android.'}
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
