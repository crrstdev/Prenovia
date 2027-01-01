import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';

export const NotFoundPage: React.FC = () => {
  const { locale, pathFor } = useLocale();
  const isEn = locale === 'en';

  useDocumentMeta({
    title: isEn ? 'Page Not Found | PRENOVIA' : 'Halaman Tidak Ditemukan | PRENOVIA',
    description: isEn
      ? 'The page you requested could not be found on PRENOVIA.'
      : 'Halaman yang Anda cari tidak tersedia di situs resmi PRENOVIA.',
  });

  return (
    <div className="bg-[#F9F6F2] py-24 px-4 text-center max-w-xl mx-auto space-y-5">
      <p className="text-sm font-mono-tabular text-[#9E5863]">404</p>
      <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#51464B]">
        {isEn ? 'Page Not Found' : 'Halaman Tidak Ditemukan'}
      </h1>
      <p className="text-base text-[#51464B]/80">
        {isEn
          ? 'Sorry, the link you followed is unavailable or has moved.'
          : 'Maaf, tautan yang Anda tuju tidak tersedia atau telah berpindah.'}
      </p>
      <Link
        to={pathFor('home')}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{isEn ? 'Return Home' : 'Kembali ke Beranda'}</span>
      </Link>
    </div>
  );
};
