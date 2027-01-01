import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { PasswordInputWithStrength } from '../components/common/PasswordInputWithStrength';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { authService } from '../services/authService';
import { evaluatePasswordStrength } from '../utils/passwordPolicy';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';

  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useDocumentMeta({
    title: isEn ? 'Reset Password | PRENOVIA' : 'Atur Ulang Kata Sandi | PRENOVIA',
    description: isEn
      ? 'Set a strong new passphrase for your PRENOVIA account.'
      : 'Tetapkan kata sandi baru yang kuat untuk akun PRENOVIA Anda.',
    canonicalPath: pathFor('reset'),
  });

  const strength = useMemo(
    () => evaluatePasswordStrength(newPassword, { email }),
    [newPassword, email],
  );

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg(isEn ? 'Invalid email format.' : 'Format email tidak valid.');
      return;
    }
    if (token.trim().length < 12) {
      setErrorMsg(isEn ? 'Reset token is invalid or incomplete.' : 'Token reset tidak valid atau belum lengkap.');
      return;
    }
    if (!strength.valid) {
      setErrorMsg(
        isEn
          ? strength.messageEn || 'New password does not meet policy.'
          : strength.messageId || 'Kata sandi baru belum memenuhi kebijakan keamanan.',
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg(isEn ? 'Passwords do not match.' : 'Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await authService.resetPassword({
        email: trimmedEmail,
        token: token.trim(),
        newPassword,
      });
      setSuccessMessage(
        res.message ||
          (isEn
            ? 'Password updated successfully. All prior device sessions were revoked.'
            : 'Kata sandi berhasil diperbarui dan seluruh sesi perangkat lama telah dihentikan.'),
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Unable to update password.'
            : 'Gagal memperbarui kata sandi.',
      );
    } finally {
      setIsSubmitting(false);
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
                ? 'Enter your single-use recovery token and set a strong new passphrase (15+ characters).'
                : 'Masukkan token pemulihan sekali pakai beserta kata sandi baru minimal 15 karakter.'}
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
            <form onSubmit={handleResetSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Email Address' : 'Alamat Email'}
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                />
              </div>

              <div>
                <label htmlFor="reset-token" className="block text-sm font-medium text-[#51464B] mb-1.5">
                  {isEn ? 'Reset Token' : 'Token Reset'}
                </label>
                <input
                  id="reset-token"
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm font-mono-tabular text-[#51464B] focus:border-[#9E5863] outline-none"
                />
              </div>

              <PasswordInputWithStrength
                id="reset-new-password"
                label={isEn ? 'New Password / Passphrase' : 'Kata Sandi Baru'}
                value={newPassword}
                onChange={setNewPassword}
                isEn={isEn}
                identityHints={{ email }}
                showStrengthMeter
              />

              <div className="space-y-1.5">
                <label htmlFor="reset-confirm" className="block text-sm font-medium text-[#51464B]">
                  {isEn ? 'Confirm New Password' : 'Konfirmasi Kata Sandi Baru'}
                </label>
                <div className="relative">
                  <input
                    id="reset-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={isEn ? 'Repeat new password' : 'Ulangi kata sandi baru'}
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] focus:border-[#9E5863] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={isEn ? 'Toggle password visibility' : 'Tampilkan atau sembunyikan sandi'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#898184] hover:text-[#51464B] cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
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
