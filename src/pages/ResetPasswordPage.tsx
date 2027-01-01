import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { authService } from '../services/authService';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resetSchema = useMemo(
    () =>
      z
        .object({
          email: z
            .string()
            .trim()
            .email(isEn ? 'Invalid email format' : 'Format email tidak valid')
            .max(120),
          token: z
            .string()
            .trim()
            .min(6, isEn ? 'Reset token is required' : 'Token reset wajib diisi')
            .max(128),
          newPassword: z
            .string()
            .min(8, isEn ? 'New password min. 8 characters' : 'Kata sandi baru minimal 8 karakter')
            .max(72)
            .regex(/[A-Za-z]/, isEn ? 'Must include a letter' : 'Harus mengandung minimal 1 huruf')
            .regex(/[0-9]/, isEn ? 'Must include a number' : 'Harus mengandung minimal 1 angka'),
          confirmPassword: z.string(),
        })
        .refine((data) => data.newPassword === data.confirmPassword, {
          message: isEn ? 'Passwords do not match' : 'Konfirmasi kata sandi tidak cocok',
          path: ['confirmPassword'],
        }),
    [isEn],
  );

  type ResetFormValues = z.infer<typeof resetSchema>;

  useDocumentMeta({
    title: isEn ? 'Reset Password | PRENOVIA' : 'Atur Ulang Kata Sandi | PRENOVIA',
    description: isEn
      ? 'Set a strong new password for your PRENOVIA account.'
      : 'Tetapkan kata sandi baru yang aman untuk akun PRENOVIA Anda.',
    canonicalPath: pathFor('reset'),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      email: searchParams.get('email') || '',
      token: searchParams.get('token') || '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: ResetFormValues) => {
    setErrorMsg(null);
    try {
      const res = await authService.resetPassword({
        email: values.email,
        token: values.token,
        newPassword: values.newPassword,
      });
      setSuccessMessage(
        res.message ||
          (isEn
            ? 'Password updated successfully. Please sign in with your new password.'
            : 'Kata sandi berhasil diperbarui. Silakan masuk dengan sandi baru Anda.'),
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Unable to update password.'
            : 'Gagal memperbarui kata sandi.',
      );
    }
  };

  return (
    <div className="py-14 lg:py-24 bg-[#F9F6F2]">
      <div className="max-w-md mx-auto px-4">
        <div className="rounded-[2rem] bg-white border border-[#E6DED8] p-7 sm:p-9 space-y-6">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
              {isEn ? 'Account Recovery' : 'Pemulihan Akun'}
            </p>
            <h1 className="font-editorial text-3xl font-semibold text-[#51464B]">
              {isEn ? 'Reset Password' : 'Atur Ulang Kata Sandi'}
            </h1>
            <p className="text-sm text-[#51464B]/80">
              {isEn
                ? 'Enter your recovery token along with a strong new password.'
                : 'Masukkan token pemulihan beserta kata sandi baru yang kuat.'}
            </p>
          </div>

          {errorMsg && (
            <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-900">
              {errorMsg}
            </div>
          )}

          {successMessage ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#F5EBED] border border-[#E6DED8] flex items-start gap-2.5 text-sm text-[#51464B]">
                <CheckCircle2 className="w-5 h-5 text-[#9E5863] shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </div>
              <Link
                to={pathFor('login')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium"
              >
                <span>{isEn ? 'Sign In Now' : 'Masuk Sekarang'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Email Address' : 'Alamat Email'}
                </label>
                <input
                  id="reset-email"
                  type="email"
                  {...register('email')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                />
                {errors.email && (
                  <p className="text-xs text-[#9E5863] mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reset-token" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Reset Token' : 'Token Reset'}
                </label>
                <input
                  id="reset-token"
                  type="text"
                  {...register('token')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm font-mono-tabular text-[#51464B] focus:border-[#9E5863] outline-none"
                />
                {errors.token && (
                  <p className="text-xs text-[#9E5863] mt-1">{errors.token.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reset-new-password" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'New Password' : 'Kata Sandi Baru'}
                </label>
                <input
                  id="reset-new-password"
                  type="password"
                  placeholder={isEn ? 'Min. 8 chars + number' : 'Min. 8 karakter + angka'}
                  {...register('newPassword')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                />
                {errors.newPassword && (
                  <p className="text-xs text-[#9E5863] mt-1">{errors.newPassword.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reset-confirm" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Confirm New Password' : 'Konfirmasi Kata Sandi Baru'}
                </label>
                <input
                  id="reset-confirm"
                  type="password"
                  placeholder={isEn ? 'Repeat new password' : 'Ulangi kata sandi baru'}
                  {...register('confirmPassword')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-[#9E5863] mt-1">{errors.confirmPassword.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium cursor-pointer disabled:opacity-60"
              >
                <span>
                  {isSubmitting
                    ? isEn
                      ? 'Saving...'
                      : 'Menyimpan...'
                    : isEn
                      ? 'Save New Password'
                      : 'Simpan Kata Sandi Baru'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
