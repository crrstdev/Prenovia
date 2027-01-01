import React, { useMemo, useState } from 'react';
import { HeartPulse, Info } from 'lucide-react';
import { useLocale } from '../../hooks/useLocale';
import {
  calculatePregnancyProgress,
  formatLocalizedDate,
} from '../../utils/healthCalculators';

export const PregnancyCalculatorCard: React.FC = () => {
  const { locale } = useLocale();
  const isEn = locale === 'en';

  const defaultLmp = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 98);
    return d.toISOString().slice(0, 10);
  }, []);

  const [lastPeriodDate, setLastPeriodDate] = useState(defaultLmp);

  const calculation = useMemo(() => {
    try {
      return {
        result: calculatePregnancyProgress(lastPeriodDate, undefined, locale),
        error: null,
      };
    } catch (err) {
      return {
        result: null,
        error:
          err instanceof Error
            ? err.message
            : isEn
              ? 'Invalid LMP date.'
              : 'Tanggal HPHT tidak valid.',
      };
    }
  }, [lastPeriodDate, locale, isEn]);

  return (
    <div className="rounded-3xl bg-white border border-[#E6DED8] p-6 sm:p-9 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] font-ui font-medium text-[#9E5863]">
            {isEn ? 'Pregnancy Tracker Simulation' : 'Simulasi Pregnancy Tracker'}
          </p>
          <h3 className="font-editorial text-2xl font-semibold text-[#51464B] mt-1">
            {isEn ? 'Gestational Age & Due Date Estimate' : 'Estimasi Usia Kehamilan & HPL'}
          </h3>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-[#E9DFEA]/55 border border-[#E6DED8] text-[#9E5863] flex items-center justify-center shrink-0">
          <HeartPulse className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>

      <div>
        <label htmlFor="pregnancy-lmp" className="block text-sm font-medium text-[#51464B] mb-1.5">
          {isEn ? 'First Day of Last Period (LMP)' : 'Hari Pertama Haid Terakhir (HPHT)'}
        </label>
        <input
          id="pregnancy-lmp"
          type="date"
          value={lastPeriodDate}
          onChange={(e) => setLastPeriodDate(e.target.value)}
          className="w-full sm:max-w-xs px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] bg-[#F9F6F2]/50 focus:border-[#9E5863] outline-none"
        />
      </div>

      {calculation.error && (
        <p role="alert" className="text-sm text-[#9E5863]">
          {calculation.error}
        </p>
      )}

      {calculation.result && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[#F5EBED]/60 border border-[#E6DED8]">
              <p className="text-xs text-[#898184]">
                {isEn ? 'Estimated Gestational Age' : 'Perkiraan Usia Kehamilan'}
              </p>
              <p className="text-lg font-semibold text-[#9E5863] mt-1 font-mono-tabular">
                {calculation.result.gestationalWeeks}{' '}
                {isEn ? 'weeks' : 'minggu'} {calculation.result.gestationalDays}{' '}
                {isEn ? 'days' : 'hari'}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#E9DFEA]/50 border border-[#E6DED8]">
              <p className="text-xs text-[#898184]">{isEn ? 'Current Stage' : 'Fase Saat Ini'}</p>
              <p className="text-lg font-semibold text-[#51464B] mt-1">
                Trimester {calculation.result.trimester}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F9F6F2] border border-[#E6DED8]">
              <p className="text-xs text-[#898184]">{isEn ? 'Estimated Due Date' : 'Estimasi HPL'}</p>
              <p className="text-sm sm:text-base font-semibold text-[#51464B] mt-1 font-mono-tabular">
                {formatLocalizedDate(calculation.result.estimatedDueDate, locale)}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F9F6F2] border border-[#E6DED8] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#51464B]">
                {isEn ? '40-Week Progress Estimate' : 'Progres Perkiraan 40 Minggu'}
              </span>
              <span className="font-mono-tabular text-[#9E5863]">
                {calculation.result.progressPercent}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-white border border-[#E6DED8] overflow-hidden">
              <div
                className="h-full bg-[#D9A0A9] rounded-full transition-all duration-300"
                style={{ width: `${calculation.result.progressPercent}%` }}
              />
            </div>
            <p className="text-sm text-[#51464B]/85 pt-1 leading-relaxed">
              {calculation.result.milestoneSummary}
            </p>
          </div>
        </div>
      )}

      <div className="flex items-start gap-2.5 text-xs text-[#898184]">
        <Info className="w-4 h-4 text-[#9E5863] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          {isEn
            ? 'Calculations use the standard 280-day obstetric rule from LMP. Confirm gestational age and due date with your physician’s ultrasound.'
            : 'Perhitungan menggunakan rumus standar 280 hari dari HPHT. Konfirmasi usia kehamilan dan HPL tetap mengacu pada hasil USG dokter kandungan Anda.'}
        </p>
      </div>
    </div>
  );
};
