import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckSquare, Square } from 'lucide-react';
import { EditorialImage } from '../components/common/EditorialImage';
import { PregnancyCalculatorCard } from '../components/interactive/PregnancyCalculatorCard';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';

const BIRTH_CHECKLIST = {
  id: [
    { id: 'doc', label: 'Map dokumen: KTP, Kartu Keluarga, buku kontrol kehamilan, dan kartu BPJS/asuransi' },
    { id: 'mom-bag', label: 'Pakaian ibu berkancing depan untuk menyusui, pembalut nifas, dan sandal nyaman' },
    { id: 'baby-bag', label: '4–5 set pakaian katun bayi baru lahir, popok, selimut lembut, dan topi bayi' },
    { id: 'plan', label: 'Diskusi rencana persalinan & inisiasi menyusu dini (IMD) bersama dokter atau bidan' },
    { id: 'home', label: 'Siapkan area tidur bayi datar dan aman (Safe Sleep) di rumah sebelum persalinan' },
  ],
  en: [
    { id: 'doc', label: 'Document folder: ID cards, insurance coverage, and antenatal check-up records' },
    { id: 'mom-bag', label: 'Front-button nursing outfits, maternity pads, gentle toiletries, and slippers' },
    { id: 'baby-bag', label: '4–5 soft cotton newborn outfits, diapers, receiving blanket, and knit hat' },
    { id: 'plan', label: 'Discuss birth preferences and early skin-to-skin initiation with your care team' },
    { id: 'home', label: 'Prepare a firm, flat Safe Sleep bassinet space at home prior to due date' },
  ],
};

export const KehamilanPage: React.FC = () => {
  const [checkedIds, setCheckedIds] = useState<string[]>(['doc']);
  const { locale, pathFor, articlePathFor } = useLocale();
  const isEn = locale === 'en';
  const checklist = BIRTH_CHECKLIST[locale];

  useDocumentMeta({
    title: isEn
      ? 'Pregnancy Tracker & Birth Preparation | PRENOVIA'
      : 'Pregnancy Tracker & Persiapan Persalinan | PRENOVIA',
    description: isEn
      ? 'Estimate gestational age and due date, understand each trimester milestone, and organize your birth preparation checklist.'
      : 'Hitung usia kehamilan, estimasi Hari Perkiraan Lahir (HPL), pahami perkembangan tiap trimester, dan kelola checklist persalinan.',
    canonicalPath: pathFor('pregnancy'),
  });

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const trimesters = isEn
    ? [
        {
          trimester: 'Trimester 1 (Weeks 1–13)',
          focus: 'Early organogenesis, daily folic acid, and first ultrasound confirmation.',
          link: articlePathFor('panduan-trimester-1-minggu-1-hingga-13'),
        },
        {
          trimester: 'Trimester 2 (Weeks 14–27)',
          focus: 'First fetal flutters, anatomical ultrasound scan, and glucose screening.',
          link: articlePathFor('trimester-2-gerakan-janin-dan-pemeriksaan-fetomaternal'),
        },
        {
          trimester: 'Trimester 3 (Weeks 28–40)',
          focus: 'Daily movement tracking, labor awareness, and hospital bag readiness.',
          link: articlePathFor('trimester-3-menghitung-gerak-janin-dan-tanda-persalinan'),
        },
      ]
    : [
        {
          trimester: 'Trimester 1 (Minggu 1–13)',
          focus: 'Pembentukan organ awal, asupan asam folat, dan konfirmasi USG pertama.',
          link: articlePathFor('panduan-trimester-1-minggu-1-hingga-13'),
        },
        {
          trimester: 'Trimester 2 (Minggu 14–27)',
          focus: 'Gerakan janin pertama terasa, USG anatomi, dan skrining gula darah.',
          link: articlePathFor('trimester-2-gerakan-janin-dan-pemeriksaan-fetomaternal'),
        },
        {
          trimester: 'Trimester 3 (Minggu 28–40)',
          focus: 'Pemantauan gerak janin harian, tanda persalinan, dan kesiapan tas bersalin.',
          link: articlePathFor('trimester-3-menghitung-gerak-janin-dan-tanda-persalinan'),
        },
      ];

  return (
    <div className="bg-[#F9F6F2] py-14 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
              Pregnancy Tracker & Birth Preparation
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#51464B] leading-tight">
              {isEn
                ? 'Follow Every Week With Calm Readiness Through Birth.'
                : 'Pantau Perkembangan Minggu demi Minggu Hingga Menyambut Buah Hati.'}
            </h1>
            <p className="text-base sm:text-lg text-[#51464B]/85 leading-relaxed">
              {isEn
                ? 'Estimate gestational age and due date, review each trimester’s medical focus, and pack your hospital bag at an unhurried pace.'
                : 'Dapatkan estimasi usia kehamilan dan Hari Perkiraan Lahir (HPL), pahami fokus utama di setiap trimester, dan persiapkan tas bersalin sejak dini.'}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-[2rem] overflow-hidden border border-[#E6DED8] bg-white">
              <EditorialImage
                src="/src/assets/images/v3_pregnancy_tracker_1798807722550.jpg"
                alt={isEn ? 'Expectant mother preparing baby booties' : 'Ibu hamil menyiapkan rajutan bayi'}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <PregnancyCalculatorCard />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {trimesters.map((card) => (
            <div
              key={card.trimester}
              className="p-7 rounded-[1.75rem] bg-white border border-[#E6DED8] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <h2 className="font-editorial text-xl font-semibold text-[#51464B]">
                  {card.trimester}
                </h2>
                <p className="text-sm text-[#51464B]/80 leading-relaxed">{card.focus}</p>
              </div>
              <Link
                to={card.link}
                className="inline-flex items-center gap-1.5 font-ui text-sm font-medium text-[#9E5863] hover:text-[#51464B]"
              >
                <span>{isEn ? 'Read trimester guide' : 'Baca panduan'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>

        <div className="rounded-[2rem] bg-white border border-[#E6DED8] p-6 sm:p-9 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#51464B]">
                {isEn
                  ? 'Hospital Bag & Newborn Essentials Checklist'
                  : 'Checklist Persiapan Persalinan & Perlengkapan Bayi'}
              </h2>
              <p className="text-sm text-[#898184] mt-1">
                {isEn
                  ? 'Recommended to organize calmly starting at week 34.'
                  : 'Dianjurkan mulai dilengkapi saat memasuki usia kehamilan 34 minggu.'}
              </p>
            </div>
            <span className="font-mono-tabular text-sm font-semibold text-[#9E5863]">
              {checkedIds.length}/{checklist.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {checklist.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-pressed={checked}
                  className={`flex items-start gap-3 p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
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
      </div>
    </div>
  );
};
