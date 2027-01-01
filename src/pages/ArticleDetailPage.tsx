import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookCheck, ExternalLink, ShieldAlert } from 'lucide-react';
import { EditorialImage } from '../components/common/EditorialImage';
import { getCategoryLabel, getEducationArticles } from '../data/educationData';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { formatLocalizedDate, isSafeHttpUrl } from '../utils/healthCalculators';

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { locale, pathFor, articlePathFor } = useLocale();
  const isEn = locale === 'en';
  const articles = useMemo(() => getEducationArticles(locale), [locale]);
  const article = articles.find((a) => a.slug === slug);

  useDocumentMeta({
    title: article
      ? `${article.title} | PRENOVIA`
      : isEn
        ? 'Article Not Found | PRENOVIA'
        : 'Artikel Tidak Ditemukan | PRENOVIA',
    description: article
      ? article.excerpt
      : isEn
        ? 'PRENOVIA maternal and pregnancy educational journal.'
        : 'Artikel edukasi kesehatan ibu dan kehamilan PRENOVIA.',
    canonicalPath: slug ? articlePathFor(slug) : pathFor('education'),
  });

  if (!article) {
    return (
      <div className="bg-[#F9F6F2] py-20 max-w-3xl mx-auto px-4 text-center space-y-4">
        <h1 className="font-editorial text-3xl font-semibold text-[#51464B]">
          {isEn ? 'Article Not Found' : 'Artikel Tidak Ditemukan'}
        </h1>
        <p className="text-base text-[#51464B]/80">
          {isEn
            ? 'The story you are looking for is unavailable or has moved.'
            : 'Artikel yang Anda cari tidak tersedia atau telah dipindahkan.'}
        </p>
        <Link
          to={pathFor('education')}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#9E5863] text-white font-ui text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isEn ? 'Back to Journal' : 'Kembali ke Edukasi'}</span>
        </Link>
      </div>
    );
  }

  const related = articles.filter((a) => a.slug !== article.slug).slice(0, 2);

  return (
    <article className="bg-[#F9F6F2] py-14 lg:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <Link
          to={pathFor('education')}
          className="inline-flex items-center gap-2 font-ui text-sm font-medium text-[#9E5863] hover:text-[#51464B]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{isEn ? 'Back to Journal' : 'Kembali ke Daftar Edukasi'}</span>
        </Link>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#898184]">
            <span className="font-ui font-semibold text-[#9E5863]">
              {getCategoryLabel(article.category, locale)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatLocalizedDate(article.publishedAt, locale)}</span>
            <span aria-hidden="true">·</span>
            <span>
              {article.readMinutes} {isEn ? 'min read' : 'menit baca'}
            </span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#51464B] leading-tight">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-[#51464B]/85 leading-relaxed">
            {article.excerpt}
          </p>

          <div className="pt-3 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#51464B]/80 border-t border-[#E6DED8]">
            <span>
              {isEn ? 'Author:' : 'Penulis:'}{' '}
              <strong className="text-[#51464B]">{article.authorName}</strong> ({article.authorRole})
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isEn ? 'Reviewed by:' : 'Peninjau:'} {article.reviewerName}
            </span>
          </div>
        </header>

        {article.imagePath && (
          <div className="aspect-[16/9] rounded-[2rem] overflow-hidden border border-[#E6DED8] bg-white">
            <EditorialImage
              src={article.imagePath}
              alt={article.imageAlt || article.title}
              theme={article.visualTheme}
              priority
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <section className="p-6 sm:p-8 rounded-[1.75rem] bg-[#E9DFEA]/45 border border-[#E6DED8] space-y-3">
          <h2 className="font-ui text-base font-semibold text-[#51464B]">
            {isEn ? 'Key Takeaways' : 'Poin Penting Bacaan'}
          </h2>
          <ul className="space-y-2 text-sm sm:text-base text-[#51464B] list-disc pl-5">
            {article.keyTakeaways.map((point) => (
              <li key={point} className="leading-relaxed">
                {point}
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-8 bg-white rounded-[2rem] border border-[#E6DED8] p-7 sm:p-10">
          {article.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="font-editorial text-2xl font-semibold text-[#51464B]">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, idx) => (
                <p key={idx} className="text-base text-[#51464B]/90 leading-relaxed">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        {/* Medical References */}
        <section className="p-6 sm:p-8 rounded-[1.75rem] bg-white border border-[#E6DED8] space-y-4">
          <div className="flex items-center gap-2 text-[#9E5863]">
            <BookCheck className="w-5 h-5" aria-hidden="true" />
            <h2 className="font-ui text-base font-semibold text-[#51464B]">
              {isEn ? 'Medical References' : 'Sumber Referensi Medis'}
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm text-[#51464B]/80">
            {article.references.map((ref) => (
              <li key={ref.title} className="flex flex-wrap items-baseline justify-between gap-2">
                <span>
                  <strong className="text-[#51464B]">{ref.organization}</strong> ({ref.year}) —{' '}
                  {ref.title}
                </span>
                {isSafeHttpUrl(ref.url) && (
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#9E5863] hover:underline"
                  >
                    <span>{isEn ? 'Visit Source' : 'Kunjungi Sumber'}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>

        <div className="p-5 rounded-2xl bg-[#F5EBED]/60 border border-[#E6DED8] flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-[#9E5863] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs sm:text-sm text-[#51464B]/85 leading-relaxed">
            {isEn
              ? 'This article is intended for educational purposes only and does not replace individualized clinical advice from an OB/GYN or pediatrician.'
              : 'Artikel ini disusun untuk tujuan edukasi kesehatan dan bukan merupakan diagnosis medis atau pengganti konsultasi dokter kandungan/spesialis anak.'}
          </p>
        </div>

        <section className="pt-8 border-t border-[#E6DED8] space-y-5">
          <h2 className="font-editorial text-2xl font-semibold text-[#51464B]">
            {isEn ? 'More Curated Reading' : 'Bacaan Terkait Lainnya'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {related.map((item) => (
              <Link
                key={item.slug}
                to={articlePathFor(item.slug)}
                className="p-6 rounded-[1.5rem] bg-white border border-[#E6DED8] hover:border-[#9E5863] transition-colors space-y-1.5"
              >
                <p className="text-xs font-ui text-[#9E5863]">
                  {getCategoryLabel(item.category, locale)}
                </p>
                <h3 className="font-editorial text-lg font-semibold text-[#51464B]">{item.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
};
