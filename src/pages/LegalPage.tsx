import React from 'react';
import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import type { Locale } from '../i18n/locale';

interface LegalPageProps {
  variant: 'privacy' | 'terms' | 'medical';
}

const LEGAL_CONTENT: Record<
  Locale,
  Record<
    LegalPageProps['variant'],
    {
      title: string;
      subtitle: string;
      sections: { heading: string; body: string }[];
    }
  >
> = {
  id: {
    privacy: {
      title: 'Kebijakan Privasi PRENOVIA',
      subtitle: 'Bagaimana kami melindungi identitas, catatan siklus, dan privasi kesehatan Anda.',
      sections: [
        {
          heading: '1. Data yang Kami Kumpulkan',
          body: 'PRENOVIA hanya mengumpulkan data yang Anda masukkan secara sadar saat mendaftar akun (nama, email, tahap perjalanan) serta catatan kesehatan pribadi yang Anda simpan di akun Anda.',
        },
        {
          heading: '2. Perlindungan Sesi & Penyimpanan',
          body: 'Kata sandi di-hash menggunakan algoritma kriptografi standar dan sesi situs web dikelola melalui cookie HttpOnly yang terlindung dari akses skrip browser. Kami tidak menyimpan kata sandi maupun token sensitif di localStorage.',
        },
        {
          heading: '3. Larangan Publikasi Data Kesehatan Pribadi',
          body: 'Informasi siklus menstruasi, riwayat pemeriksaan, maupun data pribadi akun Anda tidak pernah ditampilkan secara publik di halaman komunitas atau dibagikan ke pihak ketiga untuk iklan.',
        },
      ],
    },
    terms: {
      title: 'Syarat dan Ketentuan Penggunaan',
      subtitle: 'Ketentuan layanan platform web dan ekosistem PRENOVIA.',
      sections: [
        {
          heading: '1. Penggunaan Layanan yang Bertanggung Jawab',
          body: 'Pengguna bertanggung jawab menjaga kerahasiaan akun serta tidak mengunggah konten yang mengandung klaim pengobatan palsu, ujaran kebencian, atau data pribadi pihak lain di komunitas.',
        },
        {
          heading: '2. Moderasi Komunitas',
          body: 'Tim PRENOVIA berhak meninjau, menyembunyikan, atau menghapus unggahan komunitas yang melanggar panduan keselamatan maupun etika kesehatan.',
        },
        {
          heading: '3. Ketersediaan Aplikasi Android',
          body: 'Tautan unduhan aplikasi Android hanya disediakan melalui kanal resmi PRENOVIA ketika paket rilis tersedia.',
        },
      ],
    },
    medical: {
      title: 'Disclaimer Medis PRENOVIA',
      subtitle: 'Batasan informasi edukatif dan kalkulator kesehatan digital.',
      sections: [
        {
          heading: '1. Bukan Pengganti Konsultasi Dokter',
          body: 'Seluruh konten artikel, estimasi masa subur, perhitungan usia kehamilan, dan HPL pada PRENOVIA disusun semata-mata untuk tujuan informasi dan edukasi, bukan diagnosis medis.',
        },
        {
          heading: '2. Kondisi Darurat Medis',
          body: 'Apabila Anda mengalami perdarahan hebat, nyeri perut mendadak, demam tinggi, ketuban pecah, atau penurunan gerak janin, segera hubungi dokter kandungan atau kunjungi instalasi gawat darurat terdekat.',
        },
        {
          heading: '3. Rujukan Literatur',
          body: 'Artikel PRENOVIA merujuk pada publikasi organisasi kesehatan tepercaya seperti Kementerian Kesehatan RI, WHO, POGI, IDAI, dan ACOG.',
        },
      ],
    },
  },
  en: {
    privacy: {
      title: 'PRENOVIA Privacy Policy',
      subtitle: 'How we protect your identity, cycle notes, and personal health privacy.',
      sections: [
        {
          heading: '1. Information You Provide',
          body: 'PRENOVIA collects only the information you intentionally enter when registering (name, email, journey stage) and the personal logs you choose to save.',
        },
        {
          heading: '2. Session Protection & Storage',
          body: 'Passwords are cryptographically salted and hashed, and web sessions rely on HttpOnly cookies protected from client-side scripts. Sensitive tokens are never stored in localStorage.',
        },
        {
          heading: '3. Strict Isolation of Medical Records',
          body: 'Cycle dates, antenatal notes, and account credentials are never shown publicly in community discussions or shared with third-party advertisers.',
        },
      ],
    },
    terms: {
      title: 'Terms of Use',
      subtitle: 'Guidelines for using the PRENOVIA web platform and companion services.',
      sections: [
        {
          heading: '1. Responsible Community Participation',
          body: 'Members are responsible for protecting their account credentials and refraining from sharing unverified medical cures, harassment, or third-party private records.',
        },
        {
          heading: '2. Active Moderation',
          body: 'PRENOVIA reserves the right to review, hide, or remove reported community posts that breach medical safety or respectful conduct standards.',
        },
        {
          heading: '3. Mobile Release Availability',
          body: 'Official Android companion downloads are distributed strictly through verified PRENOVIA channels upon release.',
        },
      ],
    },
    medical: {
      title: 'PRENOVIA Medical Disclaimer',
      subtitle: 'Scope and boundaries of educational content and digital calculators.',
      sections: [
        {
          heading: '1. Informational Use Only',
          body: 'Articles, fertile window calculations, gestational age trackers, and due date estimates are offered strictly for educational literacy—not clinical diagnosis or treatment.',
        },
        {
          heading: '2. Urgent Clinical Care',
          body: 'If you experience heavy bleeding, severe abdominal pain, high fever, ruptured membranes, or noticeably reduced fetal movement, seek emergency obstetric care immediately.',
        },
        {
          heading: '3. Evidence Standards',
          body: 'Editorial guides reference reputable organizations including WHO, ACOG, Kemenkes RI, POGI, and IDAI.',
        },
      ],
    },
  },
};

export const LegalPage: React.FC<LegalPageProps> = ({ variant }) => {
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';
  const doc = LEGAL_CONTENT[locale][variant];

  useDocumentMeta({
    title: `${doc.title} | PRENOVIA`,
    description: doc.subtitle,
    canonicalPath: pathFor(variant),
  });

  return (
    <div className="bg-[#F9F6F2] py-14 lg:py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <div className="space-y-3 border-b border-[#E6DED8] pb-6">
          <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
            {isEn ? 'Official PRENOVIA Policy' : 'Dokumen Resmi PRENOVIA'}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#51464B]">
            {doc.title}
          </h1>
          <p className="text-base text-[#51464B]/80">{doc.subtitle}</p>
        </div>

        <div className="space-y-6 bg-white rounded-[2rem] border border-[#E6DED8] p-7 sm:p-10">
          {doc.sections.map((section) => (
            <section key={section.heading} className="space-y-2">
              <h2 className="font-editorial text-xl font-semibold text-[#51464B]">
                {section.heading}
              </h2>
              <p className="text-sm sm:text-base text-[#51464B]/85 leading-relaxed">{section.body}</p>
            </section>
          ))}
        </div>

        <div className="pt-4 flex flex-wrap gap-5 font-ui text-sm font-medium">
          <Link to={pathFor('privacy')} className="text-[#9E5863] hover:underline">
            {isEn ? 'Privacy Policy' : 'Kebijakan Privasi'}
          </Link>
          <Link to={pathFor('terms')} className="text-[#9E5863] hover:underline">
            {isEn ? 'Terms of Use' : 'Syarat & Ketentuan'}
          </Link>
          <Link to={pathFor('medical')} className="text-[#9E5863] hover:underline">
            {isEn ? 'Medical Disclaimer' : 'Disclaimer Medis'}
          </Link>
        </div>
      </div>
    </div>
  );
};
