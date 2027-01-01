import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckSquare, Square } from 'lucide-react';
import { EditorialImage } from '../components/common/EditorialImage';
import { FertilityCalculatorCard } from '../components/interactive/FertilityCalculatorCard';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';

const PROMIL_CHECKLIST = {
  id: [
    { id: 'folat', label: 'Mulai konsumsi asam folat 400 mcg per hari sesuai saran tenaga medis' },
    { id: 'siklus', label: 'Catat tanggal haid dan durasi siklus selama minimal 2–3 bulan' },
    { id: 'lab', label: 'Jadwalkan konsultasi prakonsepsi & skrining darah dasar bersama pasangan' },
    { id: 'tidur', label: 'Jaga kualitas tidur 7–8 jam dan kelola stres harian secara seimbang' },
    { id: 'gizi', label: 'Penuhi asupan zat besi, protein seimbang, dan kurangi kafein berlebih' },
  ],
  en: [
    { id: 'folat', label: 'Start daily 400 mcg folic acid supplementation per clinician advice' },
    { id: 'siklus', label: 'Track period start dates and cycle length across 2–3 consecutive months' },
    { id: 'lab', label: 'Schedule a couple preconception visit & baseline blood screening' },
    { id: 'tidur', label: 'Prioritize 7–8 hours of restorative sleep and steady stress regulation' },
    { id: 'gizi', label: 'Support iron, balanced protein, and moderate caffeine intake daily' },
  ],
};

export const ProgramHamilPage: React.FC = () => {
  const [checkedIds, setCheckedIds] = useState<string[]>(['folat', 'siklus']);
  const { locale, pathFor, articlePathFor } = useLocale();
  const isEn = locale === 'en';
  const checklist = PROMIL_CHECKLIST[locale];

  useDocumentMeta({
    title: isEn
      ? 'Fertility Tracker & Pregnancy Planning | PRENOVIA'
      : 'Program Hamil & Fertility Tracker | PRENOVIA',
    description: isEn
      ? 'Track menstrual cycles, estimate fertile windows, and prepare calmly for conception together with PRENOVIA.'
      : 'Pantau siklus menstruasi, perkiraan masa subur, dan siapkan program kehamilan bersama pasangan dengan panduan terstruktur PRENOVIA.',
    canonicalPath: pathFor('fertility'),
  });

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  return (
    <div className="bg-[#F9F6F2] py-14 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
              Fertility Tracker & Pregnancy Planner
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#51464B] leading-tight">
              {isEn
                ? 'Plan for Conception With Clearer Cycle Understanding.'
                : 'Rencanakan Kehamilan dengan Pemahaman Siklus yang Lebih Tenang.'}
            </h1>
            <p className="text-base sm:text-lg text-[#51464B]/85 leading-relaxed">
              {isEn
                ? 'Explore our cycle estimator and preconception checklist designed to support informed, unhurried conversations with your healthcare team.'
                : 'Gunakan estimasi kalender kesuburan dan daftar persiapan prakonsepsi untuk membantu Anda dan pasangan berdiskusi lebih terarah dengan dokter kandungan.'}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-[2rem] overflow-hidden border border-[#E6DED8] bg-white">
              <EditorialImage
                src="/src/assets/images/v3_couple_planner_1798807721226.jpg"
                alt={isEn ? 'Couple planning conception calmly at home' : 'Pasangan merencanakan program hamil'}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <FertilityCalculatorCard />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 rounded-[2rem] bg-white border border-[#E6DED8] p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#51464B]">
                  {isEn ? 'Preconception Readiness Checklist' : 'Checklist Persiapan Program Hamil'}
                </h2>
                <p className="text-sm text-[#898184] mt-1">
                  {isEn
                    ? 'Check off habits you and your partner have started.'
                    : 'Tandai langkah persiapan yang sudah Anda dan pasangan jalankan.'}
                </p>
              </div>
              <span className="font-mono-tabular text-sm font-semibold text-[#9E5863] whitespace-nowrap">
                {checkedIds.length}/{checklist.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {checklist.map((item) => {
                const checked = checkedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-pressed={checked}
                    className={`w-full flex items-start gap-3 p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                      checked
                        ? 'bg-[#F9F6F2] border-[#9E5863] text-[#51464B]'
                        : 'bg-white border-[#E6DED8] text-[#51464B]/80 hover:border-[#D9A0A9]'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-5 h-5 text-[#9E5863] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-[#898184] shrink-0 mt-0.5" />
                    )}
                    <span className="text-sm leading-relaxed">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-[2rem] bg-[#E9DFEA]/45 border border-[#E6DED8] p-6 sm:p-8 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#51464B]">
              {isEn ? 'Conception Companion Reading' : 'Bacaan Pendamping Promil'}
            </h2>
            <p className="text-sm text-[#51464B]/85 leading-relaxed">
              {isEn
                ? 'Explore how hormone cycles, micronutrient reserves, and restorative habits shape preconception health.'
                : 'Pelajari bagaimana peran hormon, nutrisi mikronutrien, serta faktor gaya hidup memengaruhi kesiapan kehamilan dari sumber medis terpercaya.'}
            </p>
            <div className="space-y-3 pt-2">
              <Link
                to={articlePathFor('memahami-siklus-menstruasi-dan-jendela-subur')}
                className="block p-4 rounded-2xl bg-white border border-[#E6DED8] hover:border-[#9E5863] transition-colors"
              >
                <p className="text-xs font-ui text-[#9E5863]">
                  {isEn ? 'Female Fertility' : 'Kesuburan Wanita'}
                </p>
                <p className="text-sm font-semibold text-[#51464B] mt-1">
                  {isEn
                    ? 'Understanding Menstrual Cycles and Fertile Window Estimates'
                    : 'Memahami Siklus Menstruasi dan Estimasi Masa Subur Secara Ilmiah'}
                </p>
              </Link>
              <Link
                to={articlePathFor('persiapan-nutrisi-prakonsepsi-asam-folat-dan-zat-besi')}
                className="block p-4 rounded-2xl bg-white border border-[#E6DED8] hover:border-[#9E5863] transition-colors"
              >
                <p className="text-xs font-ui text-[#9E5863]">
                  {isEn ? 'Pregnancy Planning' : 'Program Kehamilan'}
                </p>
                <p className="text-sm font-semibold text-[#51464B] mt-1">
                  {isEn
                    ? 'Preconception Nutrition: Folic Acid, Iron, and Balanced Meals'
                    : 'Nutrisi Prakonsepsi: Asam Folat, Zat Besi, dan Pola Makan Seimbang'}
                </p>
              </Link>
            </div>
            <Link
              to={pathFor('register')}
              className="inline-flex items-center gap-2 font-ui text-sm font-medium text-[#9E5863] hover:text-[#51464B] pt-2"
            >
              <span>
                {isEn
                  ? 'Create an account to save your journey'
                  : 'Buat akun untuk menyimpan perjalanan Anda'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
