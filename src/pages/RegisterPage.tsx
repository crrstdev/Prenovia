import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle2, MailCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { authService } from '../services/authService';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuthenticatedUser } = useAuth();
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';

  const [serverError, setServerError] = useState<string | null>(null);
  const [verificationState, setVerificationState] = useState<{
    email: string;
    demoCode?: string;
  } | null>(null);
  const [codeInput, setCodeInput] = useState('');
  const [verifying, setVerifying] = useState(false);

  const registerSchema = useMemo(
    () =>
      z
        .object({
          name: z
            .string()
            .trim()
            .min(2, isEn ? 'Name must be at least 2 characters' : 'Nama minimal 2 karakter')
            .max(80),
          email: z
            .string()
            .trim()
            .email(isEn ? 'Invalid email format' : 'Format email tidak valid')
            .max(120),
          journeyStage: z.enum(['fertility', 'planning', 'pregnant', 'postpartum']),
          password: z
            .string()
            .min(8, isEn ? 'Password must be at least 8 characters' : 'Kata sandi minimal 8 karakter')
            .max(72)
            .regex(/[A-Za-z]/, isEn ? 'Must include at least 1 letter' : 'Harus mengandung minimal 1 huruf')
            .regex(/[0-9]/, isEn ? 'Must include at least 1 number' : 'Harus mengandung minimal 1 angka'),
          confirmPassword: z.string(),
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: isEn ? 'Passwords do not match' : 'Konfirmasi kata sandi tidak cocok',
          path: ['confirmPassword'],
        }),
    [isEn],
  );

  type RegisterFormValues = z.infer<typeof registerSchema>;

  useDocumentMeta({
    title: isEn ? 'Create Account | PRENOVIA' : 'Daftar Akun Baru | PRENOVIA',
    description: isEn
      ? 'Create your PRENOVIA account to start fertility tracking, conception planning, and pregnancy support.'
      : 'Buat akun PRENOVIA untuk memulai pendampingan kesuburan, program kehamilan, dan persiapan menjadi ibu.',
    canonicalPath: pathFor('register'),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      journeyStage: 'planning',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const res = await authService.register({
        name: values.name,
        email: values.email,
        password: values.password,
        journeyStage: values.journeyStage,
      });
      setVerificationState({
        email: res.data.user.email,
        demoCode: res.data.verificationDemoCode,
      });
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to create account.'
            : 'Gagal mendaftarkan akun.',
      );
    }
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationState || !codeInput.trim()) {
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
                  ? `We prepared a verification code for ${verificationState.email}.`
                  : `Kami telah menyiapkan kode verifikasi untuk ${verificationState.email}.`
                : isEn
                  ? 'Create a personal account to access the community and save your stage preferences.'
                  : 'Daftarkan akun pribadi untuk mengakses komunitas dan menyimpan preferensi perjalanan.'}
            </p>
          </div>

          {serverError && (
            <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-900">
              {serverError}
            </div>
          )}

          {verificationState ? (
            <form key="verify-form" onSubmit={handleVerifyEmail} className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#E9DFEA]/45 border border-[#E6DED8] flex items-start gap-2.5 text-xs sm:text-sm text-[#51464B]">
                <CheckCircle2 className="w-5 h-5 text-[#9E5863] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">
                    {isEn ? 'Account created.' : 'Akun berhasil dibuat.'}
                  </p>
                  <p className="text-[#51464B]/80 mt-0.5">
                    {isEn
                      ? 'Complete email verification to activate your secure session right away.'
                      : 'Selesaikan verifikasi email agar akun Anda dapat langsung masuk dengan aman.'}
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
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder={isEn ? 'Enter verification code' : 'Masukkan kode verifikasi'}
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
            </form>
          ) : (
            <form key="register-form" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div>
                <label htmlFor="reg-name" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Full Name' : 'Nama Lengkap'}
                </label>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  placeholder={isEn ? 'e.g. Nadia Kusuma' : 'Misal: Nadia Kusuma'}
                  {...register('name')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                />
                {errors.name && (
                  <p className="text-xs text-[#9E5863] mt-1">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Email Address' : 'Alamat Email'}
                </label>
                <input
                  id="reg-email"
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
                <label htmlFor="reg-stage" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Current Journey Stage' : 'Tahap Perjalanan Saat Ini'}
                </label>
                <select
                  id="reg-stage"
                  {...register('journeyStage')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] bg-[#F9F6F2]/40 text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                >
                  <option value="fertility">
                    {isEn ? 'Cycle & Fertility Tracking' : 'Pemantauan Siklus & Kesuburan'}
                  </option>
                  <option value="planning">
                    {isEn ? 'Pregnancy Planning' : 'Program Kehamilan (Promil)'}
                  </option>
                  <option value="pregnant">
                    {isEn ? 'Currently Pregnant' : 'Sedang Hamil'}
                  </option>
                  <option value="postpartum">
                    {isEn ? 'Birth Prep & Newborn Care' : 'Persiapan / Perawatan Bayi'}
                  </option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-password" className="block text-sm font-medium text-[#51464B] mb-1.5">
                    {isEn ? 'Password' : 'Kata Sandi'}
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder={isEn ? 'Min. 8 chars + number' : 'Min. 8 karakter + angka'}
                    {...register('password')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                  />
                  {errors.password && (
                    <p className="text-xs text-[#9E5863] mt-1">{errors.password.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-confirm" className="block text-sm font-medium text-[#51464B] mb-1.5">
                    {isEn ? 'Confirm Password' : 'Konfirmasi Sandi'}
                  </label>
                  <input
                    id="reg-confirm"
                    type="password"
                    autoComplete="new-password"
                    placeholder={isEn ? 'Repeat password' : 'Ulangi kata sandi'}
                    {...register('confirmPassword')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                  />
                  {errors.confirmPassword && (
                    <p className="text-xs text-[#9E5863] mt-1">{errors.confirmPassword.message}</p>
                  )}
                </div>
              </div>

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
