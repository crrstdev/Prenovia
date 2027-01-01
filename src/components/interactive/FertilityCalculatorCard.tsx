import React, { useMemo, useState } from 'react';
import { Calendar, Info } from 'lucide-react';
import { useLocale } from '../../hooks/useLocale';
import {
  calculateFertilityWindow,
  formatLocalizedDate,
} from '../../utils/healthCalculators';

export const FertilityCalculatorCard: React.FC = () => {
  const { locale } = useLocale();
  const isEn = locale === 'en';

  const defaultDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 10);
    return d.toISOString().slice(0, 10);
  }, []);

  const [lastPeriodDate, setLastPeriodDate] = useState(defaultDate);
  const [cycleLength, setCycleLength] = useState(28);

  const calculation = useMemo(() => {
    try {
      return {
        result: calculateFertilityWindow(lastPeriodDate, cycleLength),
        error: null,
      };
    } catch (err) {
      return {
        result: null,
        error:
          err instanceof Error
            ? err.message
            : isEn
              ? 'Please enter a valid date.'
              : 'Tanggal tidak valid.',
      };
    }
  }, [lastPeriodDate, cycleLength, isEn]);

  return (
    <div className="rounded-3xl bg-white border border-[#E6DED8] p-6 sm:p-9 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] font-ui font-medium text-[#9E5863]">
            {isEn ? 'Fertility Tracker Simulation' : 'Simulasi Fertility Tracker'}
          </p>
          <h3 className="font-editorial text-2xl font-semibold text-[#51464B] mt-1">
            {isEn ? 'Fertile Window & Ovulation Estimate' : 'Estimasi Masa Subur & Ovulasi'}
          </h3>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-[#F9F6F2] border border-[#E6DED8] text-[#9E5863] flex items-center justify-center shrink-0">
          <Calendar className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="fertility-lmp" className="block text-sm font-medium text-[#51464B] mb-1.5">
            {isEn ? 'First Day of Last Period (LMP)' : 'Hari Pertama Haid Terakhir (HPHT)'}
          </label>
          <input
            id="fertility-lmp"
            type="date"
            value={lastPeriodDate}
            onChange={(e) => setLastPeriodDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] bg-[#F9F6F2]/50 focus:border-[#9E5863] outline-none"
          />
        </div>

        <div>
          <label htmlFor="fertility-cycle" className="block text-sm font-medium text-[#51464B] mb-1.5">
            {isEn ? 'Average Cycle Length (Days)' : 'Rata-rata Panjang Siklus (Hari)'}
          </label>
          <input
            id="fertility-cycle"
            type="number"
            min={21}
            max={45}
            value={cycleLength}
            onChange={(e) => setCycleLength(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DED8] text-sm text-[#51464B] font-mono-tabular bg-[#F9F6F2]/50 focus:border-[#9E5863] outline-none"
          />
        </div>
      </div>

      {calculation.error && (
        <p role="alert" className="text-sm text-[#9E5863]">
          {calculation.error}
        </p>
      )}

      {calculation.result && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-[#F9F6F2] border border-[#E6DED8]">
            <p className="text-xs text-[#898184]">
              {isEn ? 'Estimated Fertile Window' : 'Perkiraan Jendela Subur'}
            </p>
            <p className="text-sm font-semibold text-[#51464B] mt-1 font-mono-tabular">
              {formatLocalizedDate(calculation.result.fertileStartDate, locale)} –{' '}
              {formatLocalizedDate(calculation.result.fertileEndDate, locale)}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#E9DFEA]/45 border border-[#E6DED8]">
            <p className="text-xs text-[#898184]">
              {isEn ? 'Estimated Ovulation' : 'Estimasi Ovulasi'}
            </p>
            <p className="text-sm font-semibold text-[#9E5863] mt-1 font-mono-tabular">
              {formatLocalizedDate(calculation.result.ovulationDate, locale)}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#F5EBED]/55 border border-[#E6DED8]">
            <p className="text-xs text-[#898184]">
              {isEn ? 'Next Expected Period' : 'Perkiraan Haid Berikutnya'}
            </p>
            <p className="text-sm font-semibold text-[#51464B] mt-1 font-mono-tabular">
              {formatLocalizedDate(calculation.result.nextPeriodDate, locale)}
            </p>
          </div>
        </div>
      )}

      <div className="flex items-start gap-2.5 text-xs text-[#898184] pt-1">
        <Info className="w-4 h-4 text-[#9E5863] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          {isEn
            ? 'Estimates are informational based on an average 14-day luteal phase and do not replace clinical ovulation testing or medical advice.'
            : 'Estimasi bersifat informatif berdasarkan fase luteal rata-rata 14 hari dan tidak menggantikan pemeriksaan medis maupun alat uji ovulasi klinis.'}
        </p>
      </div>
    </div>
  );
};
