import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, Lock, ShieldCheck, Smile } from 'lucide-react';
import { EditorialImage } from '../components/common/EditorialImage';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';

export const AboutPage: React.FC = () => {
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';

  useDocumentMeta({
    title: isEn
      ? 'About PRENOVIA – Vision, Mission & Privacy Commitment'
      : 'Tentang PRENOVIA – Visi, Misi & Komitmen Privasi',
    description: isEn
      ? 'Learn about PRENOVIA’s mission to bring warm, evidence-grounded fertility and maternal literacy to every household.'
      : 'Mengenal PRENOVIA sebagai pendamping kesehatan reproduksi dan kehamilan dengan visi, misi, privasi data, serta informasi berbasis sumber medis terpercaya.',
    canonicalPath: pathFor('about'),
  });

  return (
    <div className="bg-[#F9F6F2] py-14 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
              {isEn ? 'About PRENOVIA' : 'Tentang PRENOVIA'}
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#51464B] leading-tight">
              {isEn
                ? 'Walking Gently Beside Every Family Toward Parenthood.'
                : 'Menemani Setiap Langkah Menuju Keluarga Bahagia.'}
            </h1>
            <p className="text-base sm:text-lg text-[#51464B]/85 leading-relaxed">
              {isEn
                ? 'PRENOVIA was created to offer reproductive health literacy, cycle awareness, and pregnancy preparation in a calm, trustworthy digital space free of anxiety-driven clutter.'
                : 'PRENOVIA dibangun untuk menjembatani kebutuhan literasi kesehatan reproduksi, pemantauan kesuburan, dan pendampingan kehamilan bagi perempuan dan pasangan secara jujur, tenang, dan bertanggung jawab.'}
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-[2rem] overflow-hidden border border-[#E6DED8] bg-white">
              <EditorialImage
                src="/src/assets/images/about_maternal_care_1798806876514.jpg"
                alt={
                  isEn
                    ? 'Warm prenatal medical consultation'
                    : 'Konsultasi medis kehamilan yang hangat dan profesional'
                }
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          <div className="p-8 rounded-[1.75rem] bg-white border border-[#E6DED8] space-y-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#51464B]">
              {isEn ? 'Our Vision' : 'Visi PRENOVIA'}
            </h2>
            <p className="text-sm sm:text-base text-[#51464B]/85 leading-relaxed">
              {isEn
                ? 'To become the most trusted maternal and reproductive companion helping parents prepare for conception, pregnancy, and birth feeling calm, informed, and supported.'
                : 'Menjadi platform pendamping kesehatan reproduksi dan kehamilan paling tepercaya di Indonesia yang membantu setiap calon ibu mempersiapkan kehamilan dan persalinan dengan tenang, terinformasi, dan bermartabat.'}
            </p>
          </div>

          <div className="p-8 rounded-[1.75rem] bg-[#E9DFEA]/45 border border-[#E6DED8] space-y-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#51464B]">
              {isEn ? 'Our Mission' : 'Misi PRENOVIA'}
            </h2>
            <p className="text-sm sm:text-base text-[#51464B]/85 leading-relaxed">
              {isEn
                ? 'Deliver thoughtful cycle and pregnancy tools, articles grounded in respected medical guidance, and a supportive moderated community.'
                : 'Menyediakan pencatatan siklus dan kehamilan yang mudah dipakai, konten edukasi yang merujuk pada organisasi kesehatan kredibel, serta komunitas saling dukung yang aman.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-7 rounded-[1.75rem] bg-white border border-[#E6DED8] space-y-3">
            <Lock className="w-6 h-6 text-[#9E5863]" aria-hidden="true" />
            <h3 className="font-editorial text-xl font-semibold text-[#51464B]">
              {isEn ? 'Privacy Commitment' : 'Komitmen Privasi'}
            </h3>
            <p className="text-sm text-[#51464B]/80 leading-relaxed">
              {isEn
                ? 'Accounts and health logs are protected through cryptographic hashing and protected cookies. Personal health data is never sold.'
                : 'Data akun dan riwayat pribadi diamankan melalui kata sandi terenkripsi dan sesi terproteksi. Kami tidak memperjualbelikan data kesehatan pengguna.'}
            </p>
          </div>
          <div className="p-7 rounded-[1.75rem] bg-white border border-[#E6DED8] space-y-3">
            <Smile className="w-6 h-6 text-[#9E5863]" aria-hidden="true" />
            <h3 className="font-editorial text-xl font-semibold text-[#51464B]">
              {isEn ? 'Gentle Usability' : 'Kemudahan Penggunaan'}
            </h3>
            <p className="text-sm text-[#51464B]/80 leading-relaxed">
              {isEn
                ? 'Warm typography and unhurried layouts let expectant mothers read comfortably without clinical intimidation.'
                : 'Antarmuka bersih dengan kontras ramah mata dan navigasi terstruktur membantu calon ibu mengakses informasi penting tanpa distraksi.'}
            </p>
          </div>
          <div className="p-7 rounded-[1.75rem] bg-white border border-[#E6DED8] space-y-3">
            <BookOpenCheck className="w-6 h-6 text-[#9E5863]" aria-hidden="true" />
            <h3 className="font-editorial text-xl font-semibold text-[#51464B]">
              {isEn ? 'Evidence-Grounded' : 'Berbasis Sumber Terpercaya'}
            </h3>
            <p className="text-sm text-[#51464B]/80 leading-relaxed">
              {isEn
                ? 'Articles cite Kemenkes RI, WHO, POGI, IDAI, and ACOG guidance while honoring the essential role of clinical care.'
                : 'Setiap materi edukasi mencantumkan sumber referensi dari Kemenkes RI, WHO, POGI, IDAI, maupun ACOG, serta menghormati batas peran konsultasi dokter.'}
            </p>
          </div>
        </div>

        <div className="rounded-[2rem] bg-white border border-[#E6DED8] p-7 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <ShieldCheck className="w-7 h-7 text-[#9E5863] shrink-0 mt-1" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="font-editorial text-2xl font-semibold text-[#51464B]">
                {isEn
                  ? 'Interested in collaborating with PRENOVIA?'
                  : 'Ingin berdiskusi atau bermitra dengan tim PRENOVIA?'}
              </h2>
              <p className="text-sm text-[#51464B]/80">
                {isEn
                  ? 'Reach out for editorial partnerships, clinician reviews, or support questions.'
                  : 'Hubungi kami untuk pertanyaan klinis, kolaborasi edukasi, maupun dukungan teknis.'}
              </p>
            </div>
          </div>
          <Link
            to={pathFor('contact')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
          >
            <span>{isEn ? 'Contact Our Team' : 'Hubungi Tim Kami'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
};
