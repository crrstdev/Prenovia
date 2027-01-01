import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, ShieldAlert } from 'lucide-react';
import { useLocale } from '../../hooks/useLocale';
import { UI_COPY } from '../../i18n/translations';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const { locale, pathFor } = useLocale();
  const t = UI_COPY[locale];

  return (
    <footer className="bg-[#F9F6F2] border-t border-[#E6DED8] text-[#51464B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          <div className="lg:col-span-4 space-y-4">
            <Link to={pathFor('home')} className="inline-block">
              <BrandLogo size="md" />
            </Link>
            <p className="text-sm font-ui font-medium text-[#9E5863]">
              {t.footer.tagline}
            </p>
            <p className="text-sm text-[#51464B]/85 leading-relaxed max-w-sm">
              {t.footer.description}
            </p>
            <div className="pt-2 space-y-2 text-sm text-[#51464B]/85">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#9E5863] shrink-0" aria-hidden="true" />
                <a href="mailto:halo@prenovia.id" className="hover:text-[#9E5863] transition-colors">
                  halo@prenovia.id
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#9E5863] shrink-0" aria-hidden="true" />
                <span>Jakarta, Indonesia</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="font-ui text-sm font-semibold text-[#51464B]">
              {t.footer.navHeading}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#51464B]/80">
              <li>
                <Link to={pathFor('home')} className="hover:text-[#9E5863] transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link to={pathFor('features')} className="hover:text-[#9E5863] transition-colors">
                  {t.nav.features}
                </Link>
              </li>
              <li>
                <Link to={pathFor('fertility')} className="hover:text-[#9E5863] transition-colors">
                  {t.nav.fertility}
                </Link>
              </li>
              <li>
                <Link to={pathFor('pregnancy')} className="hover:text-[#9E5863] transition-colors">
                  {t.nav.pregnancy}
                </Link>
              </li>
              <li>
                <Link to={pathFor('education')} className="hover:text-[#9E5863] transition-colors">
                  {t.nav.education}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="font-ui text-sm font-semibold text-[#51464B]">
              {t.footer.supportHeading}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#51464B]/80">
              <li>
                <Link to={pathFor('community')} className="hover:text-[#9E5863] transition-colors">
                  {t.footer.communityLink}
                </Link>
              </li>
              <li>
                <Link to={pathFor('about')} className="hover:text-[#9E5863] transition-colors">
                  {t.footer.aboutLink}
                </Link>
              </li>
              <li>
                <Link to={pathFor('contact')} className="hover:text-[#9E5863] transition-colors">
                  {t.footer.faqContactLink}
                </Link>
              </li>
              <li>
                <Link to={pathFor('login')} className="hover:text-[#9E5863] transition-colors">
                  {t.footer.loginLink}
                </Link>
              </li>
              <li>
                <Link to={pathFor('register')} className="hover:text-[#9E5863] transition-colors">
                  {t.footer.registerLink}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="font-ui text-sm font-semibold text-[#51464B]">
              {t.footer.legalHeading}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#51464B]/80">
              <li>
                <Link to={pathFor('privacy')} className="hover:text-[#9E5863] transition-colors">
                  {t.footer.privacyLink}
                </Link>
              </li>
              <li>
                <Link to={pathFor('terms')} className="hover:text-[#9E5863] transition-colors">
                  {t.footer.termsLink}
                </Link>
              </li>
              <li>
                <Link to={pathFor('medical')} className="hover:text-[#9E5863] transition-colors">
                  {t.footer.medicalLink}
                </Link>
              </li>
              <li>
                <Link to={pathFor('security')} className="hover:text-[#9E5863] transition-colors">
                  {locale === 'en' ? 'Security & Audit' : 'Keamanan Platform'}
                </Link>
              </li>
            </ul>
            <div className="pt-2 flex items-center gap-4 text-xs font-ui font-medium text-[#898184]">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#9E5863] transition-colors"
              >
                Instagram
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#9E5863] transition-colors"
              >
                YouTube
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#9E5863] transition-colors"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 p-5 rounded-2xl bg-white border border-[#E6DED8] flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-[#9E5863] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs text-[#51464B]/85 leading-relaxed">
            <strong className="font-semibold text-[#51464B]">{t.footer.disclaimerTitle}</strong>{' '}
            {t.footer.disclaimerBody}
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E6DED8] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#898184]">
          <p>
            © {currentYear} {t.footer.copyright}
          </p>
          <p>{t.footer.craftNote}</p>
        </div>
      </div>
    </footer>
  );
};
