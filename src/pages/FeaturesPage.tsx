import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Baby, CalendarHeart, HeartPulse, Sparkles } from 'lucide-react';
import { EditorialImage } from '../components/common/EditorialImage';
import { FertilityCalculatorCard } from '../components/interactive/FertilityCalculatorCard';
import { PregnancyCalculatorCard } from '../components/interactive/PregnancyCalculatorCard';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';

export const FeaturesPage: React.FC = () => {
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';

  useDocumentMeta({
    title: isEn
      ? 'PRENOVIA Features – Fertility, Planning, Pregnancy & Birth Prep'
      : 'Fitur PRENOVIA – Fertility Tracker, Promil, Pregnancy Tracker & Persalinan',
    description: isEn
      ? 'Explore PRENOVIA’s four core modules: Fertility Tracker, Pregnancy Planner, Pregnancy Tracker, and Birth Preparation.'
      : 'Jelajahi empat fitur utama PRENOVIA: Fertility Tracker, Pregnancy Planner, Pregnancy Tracker, dan Birth Preparation.',
    canonicalPath: pathFor('features'),
  });

  const pillars = isEn
    ? [
        {
          title: 'Fertility Tracker',
          desc: 'Period calendar, monthly cycle notes, fertile window predictions, and ovulation awareness tailored to your natural rhythm.',
          to: pathFor('fertility'),
          cta: 'Open Fertility & Planning',
          icon: CalendarHeart,
          tone: 'bg-white',
        },
        {
          title: 'Pregnancy Planner',
          desc: 'Couple-friendly preconception tracking covering daily folic acid habits, shared partner calendars, and physician-reviewed fertility guides.',
          to: pathFor('fertility'),
          cta: 'Explore Conception Guides',
          icon: Sparkles,
          tone: 'bg-[#E9DFEA]/40',
        },
        {
          title: 'Pregnancy Tracker',
          desc: 'Follow gestational weeks and days, estimated due date, weekly fetal milestones, and your upcoming antenatal check-up logs.',
          to: pathFor('pregnancy'),
          cta: 'Open Pregnancy Tracker',
          icon: HeartPulse,
          tone: 'bg-[#F5EBED]/55',
        },
        {
          title: 'Birth Preparation',
          desc: 'Hospital bag packing checklists, newborn essentials, early labor awareness, and evidence-grounded first-week newborn care.',
          to: pathFor('pregnancy'),
          cta: 'View Birth Checklist',
          icon: Baby,
          tone: 'bg-white',
        },
      ]
    : [
        {
          title: 'Fertility Tracker',
          desc: 'Kalender menstruasi, catatan siklus bulanan, prediksi jendela masa subur, dan estimasi ovulasi yang membantu Anda mengenali ritme alami tubuh.',
          to: pathFor('fertility'),
          cta: 'Buka Program Hamil',
          icon: CalendarHeart,
          tone: 'bg-white',
        },
        {
          title: 'Pregnancy Planner',
          desc: 'Perencanaan kehamilan bersama pasangan mencakup catatan promil, kalender pasangan, asupan prakonsepsi, serta edukasi kesuburan berbasis literatur medis.',
          to: pathFor('fertility'),
          cta: 'Lihat Panduan Promil',
          icon: Sparkles,
          tone: 'bg-[#E9DFEA]/40',
        },
        {
          title: 'Pregnancy Tracker',
          desc: 'Pantau usia kehamilan dalam minggu dan hari, estimasi Hari Perkiraan Lahir (HPL), perkembangan janin mingguan, serta catatan jadwal pemeriksaan dokter.',
          to: pathFor('pregnancy'),
          cta: 'Buka Halaman Kehamilan',
          icon: HeartPulse,
          tone: 'bg-[#F5EBED]/55',
        },
        {
          title: 'Birth Preparation',
          desc: 'Checklist tas persalinan, persiapan perlengkapan bayi baru lahir, edukasi tanda awal kelahiran, serta panduan perawatan bayi minggu pertama.',
          to: pathFor('pregnancy'),
          cta: 'Lihat Persiapan Persalinan',
          icon: Baby,
          tone: 'bg-white',
        },
      ];

  return (
    <div className="bg-[#F9F6F2] py-14 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
              {isEn ? 'PRENOVIA Platform Ecosystem' : 'Fitur Platform PRENOVIA'}
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#51464B] leading-tight">
              {isEn
                ? 'A Thoughtful Ecosystem for Fertility, Pregnancy, and Early Motherhood.'
                : 'Ekosistem Terpadu untuk Kesuburan, Kehamilan, dan Persiapan Ibu.'}
            </h1>
            <p className="text-base sm:text-lg text-[#51464B]/85 leading-relaxed">
              {isEn
                ? 'Every module prioritizes calm readability and straightforward medical literacy so you can stay centered on well-being rather than technical clutter.'
                : 'Setiap modul dirancang dengan tampilan tenang dan bahasa yang mudah dipahami sehingga Anda dapat fokus pada kesehatan diri dan janin tanpa kebingungan istilah teknis.'}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-[2rem] overflow-hidden border border-[#E6DED8] bg-white">
              <EditorialImage
                src="/src/assets/images/v3_fertility_botanical_1798807720180.jpg"
                alt={isEn ? 'Calm linen fertility journal' : 'Buku catatan kesuburan PRENOVIA'}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className={`p-7 sm:p-8 rounded-[1.75rem] border border-[#E6DED8] ${pillar.tone} space-y-4 flex flex-col justify-between`}
              >
                <div className="space-y-3">
                  <Icon className="w-7 h-7 text-[#9E5863]" aria-hidden="true" />
                  <h2 className="font-editorial text-2xl font-semibold text-[#51464B]">
                    {pillar.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#51464B]/85 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
                <Link
                  to={pillar.to}
                  className="inline-flex items-center gap-1.5 font-ui text-sm font-medium text-[#9E5863] hover:text-[#51464B] pt-2"
                >
                  <span>{pillar.cta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <FertilityCalculatorCard />
          <PregnancyCalculatorCard />
        </div>
      </div>
    </div>
  );
};
