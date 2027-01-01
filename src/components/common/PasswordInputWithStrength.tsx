import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import {
  evaluatePasswordStrength,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from '../../utils/passwordPolicy';

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  autoComplete?: 'new-password' | 'current-password';
  error?: string;
  isEn?: boolean;
  identityHints?: { email?: string; name?: string };
  showStrengthMeter?: boolean;
}

export const PasswordInputWithStrength: React.FC<PasswordInputProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete = 'new-password',
  error,
  isEn = false,
  identityHints,
  showStrengthMeter = true,
}) => {
  const [visible, setVisible] = useState(false);

  const strength = useMemo(
    () => evaluatePasswordStrength(value, identityHints),
    [value, identityHints],
  );

  const barColors = [
    'bg-[#E6DED8]',
    'bg-[#C85A6A]',
    'bg-[#D99B66]',
    'bg-[#7D9B76]',
    'bg-[#3E7B5A]',
  ];

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium text-[#51464B]">
          {label}
        </label>
        {showStrengthMeter && (
          <span className="text-[11px] font-mono-tabular text-[#898184]">
            {value.length}/{PASSWORD_MAX_LENGTH}
          </span>
        )}
      </div>

      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={PASSWORD_MAX_LENGTH}
          placeholder={
            placeholder ||
            (isEn
              ? `Min. ${PASSWORD_MIN_LENGTH} chars (passphrases welcome)`
              : `Min. ${PASSWORD_MIN_LENGTH} karakter (mendukung passphrase)`)
          }
          className="w-full pl-3.5 pr-11 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] bg-white focus:border-[#9E5863] outline-none"
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={
            visible
              ? isEn
                ? 'Hide password'
                : 'Sembunyikan kata sandi'
              : isEn
                ? 'Show password'
                : 'Tampilkan kata sandi'
          }
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#898184] hover:text-[#51464B] cursor-pointer"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {showStrengthMeter && value.length > 0 && (
        <div className="pt-1 space-y-1">
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((segment) => (
              <div
                key={segment}
                className={`h-1.5 rounded-full transition-colors ${
                  strength.score >= segment ? barColors[strength.score] : 'bg-[#EFE9E4]'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 font-medium text-[#51464B]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#9E5863]" aria-hidden="true" />
              {isEn ? strength.labelEn : strength.labelId}
            </span>
            {!strength.valid && (
              <span className="text-[#9E5863] text-right">
                {isEn ? strength.messageEn : strength.messageId}
              </span>
            )}
          </div>
        </div>
      )}

      {showStrengthMeter && value.length === 0 && (
        <p className="text-[11px] text-[#898184]">
          {isEn
            ? `Use at least ${PASSWORD_MIN_LENGTH} characters (e.g., 4 memorable words). Password managers & paste supported.`
            : `Gunakan minimal ${PASSWORD_MIN_LENGTH} karakter atau rangkaian 4 kata. Mendukung password manager & tempel (paste).`}
        </p>
      )}

      {error && <p className="text-xs text-[#9E5863] mt-1">{error}</p>}
    </div>
  );
};
