import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Baby,
  BookOpen,
  CalendarHeart,
  Check,
  HeartPulse,
  MessageSquareHeart,
  Sparkles,
} from 'lucide-react';
import { EditorialImage } from '../components/common/EditorialImage';
import { PhoneMockup } from '../components/common/PhoneMockup';
import { FaqAccordion } from '../components/interactive/FaqAccordion';
import { getCategoryLabel, getEducationArticles } from '../data/educationData';
import { getFaqItems } from '../data/faqData';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocale } from '../hooks/useLocale';
import { UI_COPY } from '../i18n/translations';
import { formatLocalizedDate } from '../utils/healthCalculators';

export const HomePage: React.FC = () => {
  const location = useLocation();
  const { locale, pathFor, articlePathFor } = useLocale();
  const t = UI_COPY[locale];
  const articles = getEducationArticles(locale);
  const faqItems = getFaqItems(locale);

  useDocumentMeta({
    title:
      locale === 'en'
        ? 'PRENOVIA – Your Journey to Motherhood | Warm Maternal & Fertility Companion'
        : 'PRENOVIA – Your Journey to Motherhood | Kesehatan Ibu & Kesuburan',
    description: t.hero.description,
    canonicalPath: pathFor('home'),
  });

  useEffect(() => {
    if (location.hash === '#app-showcase') {
      const el = document.getElementById('app-showcase');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  const leadArticle = articles[0];
  const secondaryArticles = articles.slice(1, 3);

  return (
    <div>
      {/* 1. HERO SECTION — Warm Ivory (#F9F6F2), asymmetric editorial split */}
      <section className="bg-[#F9F6F2] pt-10 pb-16 lg:pt-16 lg:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="text-xs uppercase tracking-[0.16em] font-ui font-medium text-[#9E5863]">
                {t.hero.eyebrow}
              </p>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold text-[#51464B] leading-[1.12] tracking-tight">
                {t.hero.headline}
              </h1>

              <p className="text-base sm:text-lg text-[#51464B]/85 leading-relaxed max-w-xl">
                {t.hero.description}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to={pathFor('features')}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium transition-colors whitespace-nowrap"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <a
                  href="#editorial-features"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white border border-[#E6DED8] hover:border-[#D9A0A9] text-[#51464B] font-ui text-sm font-medium transition-colors whitespace-nowrap"
                >
                  <span>{t.hero.secondaryCta}</span>
                </a>
              </div>

              <div className="pt-6 border-t border-[#E6DED8] grid grid-cols-2 sm:grid-cols-4 gap-4">
                {t.hero.pillars.map((pillar) => (
                  <div key={pillar.label} className="space-y-1">
                    <p className="font-ui text-sm font-semibold text-[#51464B]">{pillar.label}</p>
                    <p className="text-xs text-[#898184] leading-snug">{pillar.note}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="aspect-[3/4] max-h-[560px] w-full rounded-[2rem] overflow-hidden border border-[#E6DED8] bg-white">
                <EditorialImage
                  src="/src/assets/images/v3_hero_motherhood_1798807719527.jpg"
                  alt={t.hero.caption}
                  priority
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="hidden sm:block sm:max-w-xs lg:absolute lg:-bottom-6 lg:-left-6 mt-4 lg:mt-0 p-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-[#E6DED8] shadow-sm">
                <p className="font-editorial text-sm italic text-[#51464B] leading-relaxed">
                  “{t.hero.caption}”
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. MINIMAL TEXT-ONLY EDITORIAL MANIFESTO — Pure White (#FFFFFF) */}
      <section className="bg-white py-20 lg:py-28 border-t border-[#E6DED8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs uppercase tracking-[0.16em] font-ui font-medium text-[#9E5863]">
                {t.manifesto.eyebrow}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-[#51464B] leading-[1.18]">
                {t.manifesto.title}
              </h2>
            </div>
            <div className="lg:col-span-5 space-y-4">
              <p className="text-base text-[#51464B]/85 leading-relaxed">
                {t.manifesto.body}
              </p>
              <Link
                to={pathFor('about')}
                className="inline-flex items-center gap-2 font-ui text-sm font-medium text-[#9E5863] hover:text-[#51464B] transition-colors"
              >
                <span>{t.manifesto.linkLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-[#E6DED8]">
            {t.manifesto.pillars.map((pillar, idx) => (
              <div key={pillar.title} className="space-y-2">
                <span className="font-mono-tabular text-xs text-[#9E5863]">0{idx + 1}</span>
                <h3 className="font-editorial text-xl font-semibold text-[#51464B]">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#51464B]/80 leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURE JOURNEY — Varied asymmetric layouts alternating Ivory & White */}
      <div id="editorial-features">
        {/* 3A. Fertility Tracker — Image left, Editorial copy right (#F9F6F2) */}
        <section className="bg-[#F9F6F2] py-16 lg:py-24 border-t border-[#E6DED8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] rounded-[2rem] overflow-hidden border border-[#E6DED8] bg-white">
                <EditorialImage
                  src="/src/assets/images/v3_fertility_botanical_1798807720180.jpg"
                  alt={t.editorialSections.fertility.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
                <CalendarHeart className="w-4 h-4" aria-hidden="true" />
                <span>{t.editorialSections.fertility.eyebrow}</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#51464B] leading-tight">
                {t.editorialSections.fertility.title}
              </h2>
              <p className="text-base text-[#51464B]/85 leading-relaxed">
                {t.editorialSections.fertility.body}
              </p>
              <ul className="space-y-2.5 pt-1">
                {t.editorialSections.fertility.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#51464B]">
                    <Check className="w-4 h-4 text-[#9E5863] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <Link
                  to={pathFor('fertility')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#E6DED8] hover:border-[#9E5863] font-ui text-sm font-medium text-[#51464B] hover:text-[#9E5863] transition-colors"
                >
                  <span>{t.editorialSections.fertility.cta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 3B. Pregnancy Planner — Text left, Overlapping composition right (#FFFFFF) */}
        <section className="bg-white py-20 lg:py-28 border-t border-[#E6DED8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-5 space-y-5 order-2 lg:order-1">
              <div className="inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>{t.editorialSections.planner.eyebrow}</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#51464B] leading-tight">
                {t.editorialSections.planner.title}
              </h2>
              <p className="text-base text-[#51464B]/85 leading-relaxed">
                {t.editorialSections.planner.body}
              </p>
              <ul className="space-y-2.5 pt-1">
                {t.editorialSections.planner.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#51464B]">
                    <Check className="w-4 h-4 text-[#9E5863] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <Link
                  to={pathFor('fertility')}
                  className="inline-flex items-center gap-2 font-ui text-sm font-semibold text-[#9E5863] hover:text-[#51464B] transition-colors"
                >
                  <span>{t.editorialSections.planner.cta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 order-1 lg:order-2 relative pb-8 lg:pb-12">
              <div className="aspect-[4/3] rounded-[2rem] overflow-hidden border border-[#E6DED8] bg-[#F9F6F2]">
                <EditorialImage
                  src="/src/assets/images/v3_couple_planner_1798807721226.jpg"
                  alt={t.editorialSections.planner.mainAlt}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="hidden sm:block sm:w-56 md:w-64 aspect-[4/3] rounded-2xl overflow-hidden border-4 border-white shadow-lg sm:absolute sm:bottom-0 sm:-left-6 bg-[#E9DFEA]">
                <EditorialImage
                  src="/src/assets/images/about_maternal_care_1798806876514.jpg"
                  alt={t.editorialSections.planner.insetAlt}
                  theme="lavender"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3C. Pregnancy Tracker — Asymmetric tall portrait + Trimester narrative (#F9F6F2) */}
        <section className="bg-[#F9F6F2] py-16 lg:py-24 border-t border-[#E6DED8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-5">
              <div className="aspect-[3/4] max-h-[500px] rounded-[2rem] overflow-hidden border border-[#E6DED8] bg-white">
                <EditorialImage
                  src="/src/assets/images/v3_pregnancy_tracker_1798807722550.jpg"
                  alt={t.editorialSections.tracker.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
                <HeartPulse className="w-4 h-4" aria-hidden="true" />
                <span>{t.editorialSections.tracker.eyebrow}</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#51464B] leading-tight">
                {t.editorialSections.tracker.title}
              </h2>
              <p className="text-base text-[#51464B]/85 leading-relaxed max-w-2xl">
                {t.editorialSections.tracker.body}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E6DED8]">
                {t.editorialSections.tracker.highlights.map((item, idx) => (
                  <div key={item} className="pt-3 space-y-1">
                    <p className="font-mono-tabular text-xs text-[#9E5863]">0{idx + 1}</p>
                    <p className="text-sm font-medium text-[#51464B] leading-snug">{item}</p>
                  </div>
                ))}
              </div>

              <div>
                <Link
                  to={pathFor('pregnancy')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#51464B] hover:bg-[#3A3135] text-white font-ui text-sm font-medium transition-colors"
                >
                  <span>{t.editorialSections.tracker.cta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 3D. Full-Width Image-Backed Editorial Section: Birth Preparation */}
        <section className="relative overflow-hidden bg-[#51464B] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
            <div className="relative rounded-[2.25rem] overflow-hidden min-h-[420px] lg:min-h-[480px] flex items-center">
              <div className="absolute inset-0">
                <EditorialImage
                  src="/src/assets/images/v3_birth_preparation_1798807722790.jpg"
                  alt={t.editorialSections.birthPrep.imageAlt}
                  className="w-full h-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#3A3135]/92 via-[#3A3135]/72 to-[#3A3135]/20"
                />
              </div>

              <div className="relative z-10 max-w-xl p-8 sm:p-12 lg:p-14 space-y-5">
                <div className="inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#E9DFEA]">
                  <Baby className="w-4 h-4" aria-hidden="true" />
                  <span>{t.editorialSections.birthPrep.eyebrow}</span>
                </div>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-white leading-tight">
                  {t.editorialSections.birthPrep.title}
                </h2>
                <p className="text-sm sm:text-base text-[#F9F6F2]/90 leading-relaxed">
                  {t.editorialSections.birthPrep.body}
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-[#F9F6F2]/90">
                  {t.editorialSections.birthPrep.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#D9A0A9] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2">
                  <Link
                    to={pathFor('pregnancy')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F9F6F2] hover:bg-white text-[#51464B] font-ui text-sm font-medium transition-colors"
                  >
                    <span>{t.editorialSections.birthPrep.cta}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 4. ANDROID APP SHOWCASE — Pure White (#FFFFFF) */}
      <section id="app-showcase" className="bg-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <PhoneMockup />
        </div>
      </section>

      {/* 5. MAGAZINE 3-TIER EDUCATION SECTION — Warm Ivory (#F9F6F2) */}
      <section className="bg-[#F9F6F2] py-20 lg:py-28 border-t border-[#E6DED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
                {t.homeEducation.eyebrow}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#51464B]">
                {t.homeEducation.title}
              </h2>
            </div>
            <Link
              to={pathFor('education')}
              className="inline-flex items-center gap-2 font-ui text-sm font-medium text-[#9E5863] hover:text-[#51464B] transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>{t.homeEducation.viewAll}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Lead large magazine story */}
            {leadArticle && (
              <article className="lg:col-span-7 rounded-[2rem] bg-white border border-[#E6DED8] overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="aspect-[16/10] bg-[#F5EBED] overflow-hidden">
                    <EditorialImage
                      src={leadArticle.imagePath}
                      alt={leadArticle.imageAlt || leadArticle.title}
                      theme={leadArticle.visualTheme}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-7 sm:p-9 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#898184]">
                      <span className="font-ui font-medium text-[#9E5863]">
                        {getCategoryLabel(leadArticle.category, locale)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatLocalizedDate(leadArticle.publishedAt, locale)}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {leadArticle.readMinutes} {t.homeEducation.minutesRead}
                      </span>
                    </div>
                    <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#51464B] leading-snug">
                      <Link
                        to={articlePathFor(leadArticle.slug)}
                        className="hover:text-[#9E5863] transition-colors"
                      >
                        {leadArticle.title}
                      </Link>
                    </h3>
                    <p className="text-sm sm:text-base text-[#51464B]/80 leading-relaxed">
                      {leadArticle.excerpt}
                    </p>
                  </div>
                </div>
                <div className="px-7 sm:px-9 pb-7 pt-3 border-t border-[#E6DED8]/70 flex items-center justify-between text-xs text-[#898184]">
                  <span>
                    {t.homeEducation.reviewedBy} {leadArticle.reviewerName}
                  </span>
                  <Link
                    to={articlePathFor(leadArticle.slug)}
                    className="inline-flex items-center gap-1.5 font-ui text-sm font-medium text-[#9E5863] hover:text-[#51464B]"
                  >
                    <span>{t.homeEducation.readMore}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            )}

            {/* Stacked side magazine stories */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              {secondaryArticles.map((article) => (
                <article
                  key={article.slug}
                  className="flex-1 rounded-[1.75rem] bg-white border border-[#E6DED8] p-6 sm:p-7 flex flex-col justify-between space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                    <div className="sm:col-span-4 aspect-[4/3] sm:aspect-square rounded-2xl overflow-hidden bg-[#F5EBED]">
                      <EditorialImage
                        src={article.imagePath}
                        alt={article.imageAlt || article.title}
                        theme={article.visualTheme}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="sm:col-span-8 space-y-2">
                      <p className="text-xs font-ui font-medium text-[#9E5863]">
                        {getCategoryLabel(article.category, locale)} · {article.readMinutes}{' '}
                        {t.homeEducation.minutesRead}
                      </p>
                      <h3 className="font-editorial text-xl font-semibold text-[#51464B] leading-snug">
                        <Link
                          to={articlePathFor(article.slug)}
                          className="hover:text-[#9E5863] transition-colors"
                        >
                          {article.title}
                        </Link>
                      </h3>
                      <p className="text-xs sm:text-sm text-[#51464B]/80 line-clamp-2 leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-[#E6DED8]/70 flex items-center justify-between text-xs text-[#898184]">
                    <span>
                      {t.homeEducation.reviewedBy} {article.reviewerName}
                    </span>
                    <Link
                      to={articlePathFor(article.slug)}
                      className="font-ui font-medium text-[#9E5863] hover:text-[#51464B]"
                    >
                      {t.homeEducation.readMore} →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. COMMUNITY & FAQ SPLIT — Pure White (#FFFFFF) */}
      <section className="bg-white py-20 lg:py-28 border-t border-[#E6DED8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-20">
          {/* Community asymmetric invitation */}
          <div className="rounded-[2rem] bg-[#F9F6F2] border border-[#E6DED8] p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
                <MessageSquareHeart className="w-4 h-4" aria-hidden="true" />
                <span>{t.homeCommunity.eyebrow}</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#51464B] leading-tight">
                {t.homeCommunity.title}
              </h2>
              <p className="text-base text-[#51464B]/85 leading-relaxed">
                {t.homeCommunity.body}
              </p>
              <div className="pt-1">
                <Link
                  to={pathFor('community')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#51464B] hover:bg-[#3A3135] text-white font-ui text-sm font-medium transition-colors whitespace-nowrap"
                >
                  <span>{t.homeCommunity.cta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E6DED8] bg-white">
                <EditorialImage
                  src="/src/assets/images/community_mothers_circle_1798806876874.jpg"
                  alt={t.homeCommunity.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* FAQ + Contact editorial band */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
                {t.homeCommunity.faqEyebrow}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#51464B] leading-tight">
                {t.homeCommunity.faqTitle}
              </h2>
              <div className="pt-4 p-6 rounded-3xl bg-[#E9DFEA]/45 border border-[#E6DED8] space-y-3">
                <h3 className="font-editorial text-xl font-semibold text-[#51464B]">
                  {t.homeCommunity.contactCtaTitle}
                </h3>
                <p className="text-sm text-[#51464B]/80 leading-relaxed">
                  {t.homeCommunity.contactCtaBody}
                </p>
                <Link
                  to={pathFor('contact')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium transition-colors"
                >
                  <span>{t.homeCommunity.contactCtaBtn}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <FaqAccordion items={faqItems} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
