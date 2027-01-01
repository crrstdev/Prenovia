import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Search, ShieldAlert } from 'lucide-react';
import { EditorialImage } from '../components/common/EditorialImage';
import {
  EDUCATION_CATEGORIES,
  getCategoryLabel,
  getEducationArticles,
} from '../data/educationData';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { EducationCategory } from '../types/prenovia';
import { formatLocalizedDate } from '../utils/healthCalculators';

const ITEMS_PER_PAGE = 4;

export const EducationPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<EducationCategory>(
    EducationCategory.ALL,
  );
  const [currentPage, setCurrentPage] = useState(1);

  const { locale, pathFor, articlePathFor } = useLocale();
  const isEn = locale === 'en';
  const articles = useMemo(() => getEducationArticles(locale), [locale]);

  useDocumentMeta({
    title: isEn
      ? 'Maternal Health, Fertility & Pregnancy Education | PRENOVIA'
      : 'Edukasi Kesehatan Ibu, Kesuburan & Kehamilan | PRENOVIA',
    description: isEn
      ? 'Evidence-referenced articles covering female fertility, conception planning, trimesters 1–3, birth preparation, and newborn care.'
      : 'Artikel edukasi kesehatan reproduksi, kesuburan wanita, program hamil, trimester 1–3, persiapan persalinan, dan perawatan bayi dengan rujukan medis jelas.',
    canonicalPath: pathFor('education'),
  });

  const featuredArticle = useMemo(
    () => articles.find((a) => a.featured) || articles[0],
    [articles],
  );

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return articles.filter((article) => {
      const catLabel = getCategoryLabel(article.category, locale).toLowerCase();
      const matchesCat =
        selectedCategory === EducationCategory.ALL || article.category === selectedCategory;
      const matchesQuery =
        query.length === 0 ||
        article.title.toLowerCase().includes(query) ||
        article.excerpt.toLowerCase().includes(query) ||
        catLabel.includes(query);
      return matchesCat && matchesQuery;
    });
  }, [articles, searchQuery, selectedCategory, locale]);

  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedArticles = filteredArticles.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE,
  );

  const handleCategorySelect = (cat: EducationCategory) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  return (
    <div className="bg-[#F9F6F2] py-14 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
            {isEn ? 'PRENOVIA Editorial Journal' : 'Pusat Edukasi PRENOVIA'}
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#51464B] leading-tight">
            {isEn
              ? 'Maternal & Family Literacy Grounded in Trusted Clinical References.'
              : 'Literasi Kesehatan Ibu dan Keluarga Berbasis Rujukan Medis.'}
          </h1>
          <p className="text-base sm:text-lg text-[#51464B]/85 leading-relaxed">
            {isEn
              ? 'Every guide is written for clarity and calm understanding while referencing official maternal and pediatric health institutions.'
              : 'Seluruh artikel disusun untuk membantu Anda memahami proses fisiologis tubuh dan kehamilan dengan merujuk pada pedoman organisasi kesehatan resmi.'}
          </p>
        </div>

        {/* Non-diagnostic notice */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E6DED8] flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-[#9E5863] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs sm:text-sm text-[#51464B]/85 leading-relaxed">
            {isEn
              ? 'PRENOVIA articles are educational and never offer automated diagnoses or treatment claims. Always discuss your individual care plan with your doctor or midwife.'
              : 'Artikel edukasi PRENOVIA bersifat informatif dan tidak memberikan diagnosis medis otomatis maupun klaim kesembuhan. Selalu konsultasikan kondisi spesifik Anda kepada dokter atau bidan.'}
          </p>
        </div>

        {/* Featured Editorial Story */}
        {featuredArticle && selectedCategory === EducationCategory.ALL && searchQuery.trim() === '' && (
          <article className="rounded-[2rem] bg-white border border-[#E6DED8] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 min-h-[260px]">
              <EditorialImage
                src={featuredArticle.imagePath}
                alt={featuredArticle.imageAlt || featuredArticle.title}
                theme={featuredArticle.visualTheme}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#898184]">
                  <span className="font-ui font-semibold text-[#9E5863]">
                    {isEn ? 'Featured Story' : 'Artikel Pilihan'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{getCategoryLabel(featuredArticle.category, locale)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {featuredArticle.readMinutes} {isEn ? 'min read' : 'menit baca'}
                  </span>
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#51464B]">
                  <Link
                    to={articlePathFor(featuredArticle.slug)}
                    className="hover:text-[#9E5863] transition-colors"
                  >
                    {featuredArticle.title}
                  </Link>
                </h2>
                <p className="text-sm sm:text-base text-[#51464B]/80 leading-relaxed">
                  {featuredArticle.excerpt}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E6DED8]">
                <span className="text-xs text-[#898184]">
                  {isEn ? 'By ' : 'Ditulis oleh '}
                  {featuredArticle.authorName}
                </span>
                <Link
                  to={articlePathFor(featuredArticle.slug)}
                  className="inline-flex items-center gap-2 font-ui text-sm font-medium text-[#9E5863] hover:text-[#51464B]"
                >
                  <span>{isEn ? 'Read Full Story' : 'Baca Selengkapnya'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        )}

        {/* Search & Filter */}
        <div className="space-y-5">
          <div className="relative max-w-md">
            <Search
              className="w-4 h-4 text-[#898184] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="edu-search" className="sr-only">
              {isEn ? 'Search educational articles' : 'Cari artikel edukasi'}
            </label>
            <input
              id="edu-search"
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={
                isEn
                  ? 'Search topics, e.g., ovulation, folic acid, trimester...'
                  : 'Cari topik, misal: ovulasi, asam folat, trimester...'
              }
              className="w-full pl-11 pr-4 py-3 rounded-full border border-[#E6DED8] bg-white text-sm text-[#51464B] placeholder:text-[#898184] focus:border-[#9E5863] outline-none"
            />
          </div>

          <div
            role="tablist"
            aria-label={isEn ? 'Filter education categories' : 'Filter kategori edukasi'}
            className="flex flex-wrap gap-2"
          >
            {EDUCATION_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategorySelect(category)}
                  className={`px-4 py-2 rounded-full font-ui text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer border ${
                    active
                      ? 'bg-[#51464B] border-[#51464B] text-white'
                      : 'bg-white border-[#E6DED8] text-[#51464B]/80 hover:border-[#D9A0A9] hover:text-[#51464B]'
                  }`}
                >
                  {getCategoryLabel(category, locale)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Articles Grid */}
        {paginatedArticles.length === 0 ? (
          <div className="p-10 rounded-[2rem] bg-white border border-[#E6DED8] text-center space-y-3">
            <p className="font-editorial text-xl font-semibold text-[#51464B]">
              {isEn ? 'No articles found' : 'Artikel tidak ditemukan'}
            </p>
            <p className="text-sm text-[#898184]">
              {isEn
                ? 'Try adjusting your search keywords or picking another category.'
                : 'Coba ubah kata kunci pencarian atau pilih kategori lain.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory(EducationCategory.ALL);
                setCurrentPage(1);
              }}
              className="px-5 py-2 rounded-full bg-[#F9F6F2] border border-[#E6DED8] text-sm font-medium text-[#51464B] hover:border-[#9E5863] cursor-pointer"
            >
              {isEn ? 'Reset Filters' : 'Reset Pencarian'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {paginatedArticles.map((article) => (
              <article
                key={article.slug}
                className="rounded-[1.75rem] bg-white border border-[#E6DED8] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/9] bg-[#F5EBED] overflow-hidden">
                    <EditorialImage
                      src={article.imagePath}
                      alt={article.imageAlt || article.title}
                      theme={article.visualTheme}
                      fallbackLabel={getCategoryLabel(article.category, locale)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 sm:p-7 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#898184]">
                      <span className="font-ui font-medium text-[#9E5863]">
                        {getCategoryLabel(article.category, locale)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatLocalizedDate(article.publishedAt, locale)}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {article.readMinutes} {isEn ? 'min read' : 'mnt baca'}
                      </span>
                    </div>
                    <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#51464B] leading-snug">
                      <Link
                        to={articlePathFor(article.slug)}
                        className="hover:text-[#9E5863] transition-colors"
                      >
                        {article.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-[#51464B]/80 leading-relaxed">{article.excerpt}</p>
                  </div>
                </div>

                <div className="px-6 sm:px-7 pb-6 pt-3 border-t border-[#E6DED8]/70 flex items-center justify-between gap-4 text-xs text-[#898184]">
                  <span className="truncate">
                    {isEn ? 'References: ' : 'Referensi: '}
                    {article.references.map((r) => r.organization).join(', ')}
                  </span>
                  <Link
                    to={articlePathFor(article.slug)}
                    className="inline-flex items-center gap-1 font-ui text-sm font-medium text-[#9E5863] hover:text-[#51464B] shrink-0"
                  >
                    <span>{isEn ? 'Read' : 'Baca'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label={isEn ? 'Education pagination' : 'Navigasi halaman edukasi'}
            className="flex items-center justify-between pt-4 border-t border-[#E6DED8]"
          >
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E6DED8] text-sm font-medium text-[#51464B] disabled:opacity-45 hover:border-[#9E5863] cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>{isEn ? 'Previous' : 'Sebelumnya'}</span>
            </button>

            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }, (_, idx) => {
                const pageNum = idx + 1;
                const active = pageNum === safePage;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-10 h-10 rounded-full text-sm font-mono-tabular font-medium cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#51464B] text-white'
                        : 'bg-white border border-[#E6DED8] text-[#51464B]/80 hover:border-[#9E5863]'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E6DED8] text-sm font-medium text-[#51464B] disabled:opacity-45 hover:border-[#9E5863] cursor-pointer disabled:cursor-not-allowed"
            >
              <span>{isEn ? 'Next' : 'Berikutnya'}</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
};
