import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { authService } from '../services/authService';

export const ForgotPasswordPage: React.FC = () => {
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [demoToken, setDemoToken] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [honeypotWebsite, setHoneypotWebsite] = useState('');

  const forgotSchema = useMemo(
    () =>
      z.object({
        email: z
          .string()
          .trim()
          .email(isEn ? 'Enter a valid email address' : 'Masukkan alamat email yang valid')
          .max(120),
      }),
    [isEn],
  );

  type ForgotFormValues = z.infer<typeof forgotSchema>;

  useDocumentMeta({
    title: isEn ? 'Forgot Password | PRENOVIA' : 'Lupa Kata Sandi | PRENOVIA',
    description: isEn
      ? 'Request password reset instructions for your PRENOVIA account.'
      : 'Minta instruksi pengaturan ulang kata sandi akun PRENOVIA Anda.',
    canonicalPath: pathFor('forgot'),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (values: ForgotFormValues) => {
    setErrorMsg(null);
    setNotice(null);
    try {
      const res = await authService.forgotPassword(values.email, honeypotWebsite);
      setSubmittedEmail(values.email);
      setDemoToken(res.data.resetDemoToken || null);
      setNotice(
        res.message ||
          (isEn
            ? 'If that email is registered, password reset instructions have been issued.'
            : 'Jika email terdaftar, instruksi pengaturan ulang kata sandi telah dikirimkan.'),
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to process request.'
            : 'Gagal memproses permintaan.',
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
              {isEn ? 'Forgot Password' : 'Lupa Kata Sandi'}
            </h1>
            <p className="text-sm text-[#51464B]/80">
              {isEn
                ? 'Enter your registered PRENOVIA email address to receive a single-use 15-minute recovery token.'
                : 'Masukkan alamat email akun PRENOVIA Anda untuk menerima token pemulihan sekali pakai yang berlaku 15 menit.'}
            </p>
          </div>

          {errorMsg && (
            <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-900">
              {errorMsg}
            </div>
          )}

          {notice ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#F5EBED] border border-[#E6DED8] flex items-start gap-2.5 text-sm text-[#51464B]">
                <CheckCircle2 className="w-5 h-5 text-[#9E5863] shrink-0 mt-0.5" />
                <span>{notice}</span>
              </div>

              {demoToken && submittedEmail && (
                <div className="p-3.5 rounded-xl bg-[#E9DFEA]/50 border border-[#E6DED8] text-xs text-[#51464B] space-y-1">
                  <p>
                    {isEn
                      ? 'Local recovery token (valid 15 min, single-use):'
                      : 'Token pemulihan lokal (berlaku 15 menit, sekali pakai):'}
                  </p>
                  <p className="font-mono-tabular font-semibold break-all">{demoToken}</p>
                </div>
              )}

              <Link
                to={
                  submittedEmail
                    ? `${pathFor('reset')}?email=${encodeURIComponent(submittedEmail)}${
                        demoToken ? `&token=${encodeURIComponent(demoToken)}` : ''
                      }`
                    : pathFor('reset')
                }
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium"
              >
                <span>{isEn ? 'Continue to Reset Password' : 'Lanjutkan Atur Ulang Sandi'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div className="hidden" aria-hidden="true">
                <label htmlFor="forgot-website">Website</label>
                <input
                  id="forgot-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypotWebsite}
                  onChange={(e) => setHoneypotWebsite(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="forgot-email" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Registered Email' : 'Alamat Email Terdaftar'}
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  placeholder="name@email.com"
                  {...register('email')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                />
                {errors.email && (
                  <p className="text-xs text-[#9E5863] mt-1">{errors.email.message}</p>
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
                      ? 'Sending...'
                      : 'Mengirim...'
                    : isEn
                      ? 'Request Reset Token'
                      : 'Kirim Permintaan Reset'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          )}

          <p className="pt-3 border-t border-[#E6DED8] text-sm text-center text-[#51464B]/80">
            <Link to={pathFor('login')} className="font-semibold text-[#9E5863] hover:underline">
              {isEn ? 'Back to Sign In' : 'Kembali ke Halaman Masuk'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
