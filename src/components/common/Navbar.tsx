import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, User, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLocale } from '../../hooks/useLocale';
import { UI_COPY } from '../../i18n/translations';
import { BrandLogo } from './BrandLogo';

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const { locale, pathFor, switchPath } = useLocale();
  const location = useLocation();
  const navigate = useNavigate();
  const t = UI_COPY[locale];

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const primaryNavItems = [
    { to: pathFor('home'), label: t.nav.home, end: true },
    { to: pathFor('features'), label: t.nav.features, end: false },
    { to: pathFor('fertility'), label: t.nav.fertility, end: false },
    { to: pathFor('pregnancy'), label: t.nav.pregnancy, end: false },
    { to: pathFor('education'), label: t.nav.education, end: false },
  ];

  const isIdActive = locale === 'id';

  const handleLanguageSwitch = (target: 'id' | 'en') => {
    if (target === locale) return;
    navigate(switchPath(target));
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F9F6F2]/92 backdrop-blur-md border-b border-[#E6DED8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-[72px] flex items-center justify-between gap-4">
        {/* Left: Brand */}
        <Link
          to={pathFor('home')}
          aria-label={`PRENOVIA ${t.nav.home}`}
          className="focus-visible:outline-2 focus-visible:outline-[#9E5863] rounded-lg shrink-0"
        >
          <BrandLogo size="md" />
        </Link>

        {/* Center: 5 concise editorial navigation items */}
        <nav
          aria-label={locale === 'en' ? 'Primary navigation' : 'Navigasi utama'}
          className="hidden lg:flex items-center gap-7 xl:gap-9"
        >
          {primaryNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative py-2 font-ui text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#9E5863]'
                    : 'text-[#51464B]/85 hover:text-[#51464B]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#D9A0A9] rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right: Language Switcher + Get Started */}
        <div className="hidden lg:flex items-center gap-3.5 shrink-0">
          <div
            role="group"
            aria-label={locale === 'en' ? 'Select language' : 'Pilih bahasa'}
            className="inline-flex items-center rounded-full bg-white border border-[#E6DED8] p-0.5 text-xs font-ui font-medium"
          >
            <button
              type="button"
              onClick={() => handleLanguageSwitch('id')}
              aria-pressed={isIdActive}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                isIdActive
                  ? 'bg-[#51464B] text-white'
                  : 'text-[#898184] hover:text-[#51464B]'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => handleLanguageSwitch('en')}
              aria-pressed={!isIdActive}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                !isIdActive
                  ? 'bg-[#51464B] text-white'
                  : 'text-[#898184] hover:text-[#51464B]'
              }`}
            >
              EN
            </button>
          </div>

          {isAuthenticated && user ? (
            <Link
              to={pathFor('account')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#51464B] hover:bg-[#3A3135] text-white font-ui text-xs xl:text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="max-w-[110px] truncate">{user.name}</span>
            </Link>
          ) : (
            <>
              <Link
                to={pathFor('login')}
                className="font-ui text-xs xl:text-sm font-medium text-[#51464B] hover:text-[#9E5863] transition-colors whitespace-nowrap px-2 py-1.5"
              >
                {t.nav.login}
              </Link>
              <Link
                to={pathFor('register')}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-xs xl:text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.getStarted}
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="lg:hidden flex items-center gap-2.5">
          <div
            role="group"
            aria-label={locale === 'en' ? 'Language' : 'Bahasa'}
            className="inline-flex items-center rounded-full bg-white border border-[#E6DED8] p-0.5 text-[11px] font-ui font-medium"
          >
            <button
              type="button"
              onClick={() => handleLanguageSwitch('id')}
              aria-pressed={isIdActive}
              className={`px-2 py-1 rounded-full cursor-pointer ${
                isIdActive ? 'bg-[#51464B] text-white' : 'text-[#898184]'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => handleLanguageSwitch('en')}
              aria-pressed={!isIdActive}
              className={`px-2 py-1 rounded-full cursor-pointer ${
                !isIdActive ? 'bg-[#51464B] text-white' : 'text-[#898184]'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#E6DED8] bg-white text-[#51464B] hover:border-[#D9A0A9] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive single-hand friendly mobile drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-[#E6DED8] bg-[#F9F6F2] px-5 py-6 space-y-5 shadow-lg"
        >
          <nav
            aria-label={locale === 'en' ? 'Mobile navigation' : 'Navigasi seluler'}
            className="flex flex-col space-y-1"
          >
            {[
              ...primaryNavItems,
              { to: pathFor('community'), label: t.nav.community, end: false },
              { to: pathFor('about'), label: t.nav.about, end: false },
              { to: pathFor('contact'), label: t.nav.contact, end: false },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3.5 py-2.5 rounded-xl font-ui text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white text-[#9E5863] border border-[#E6DED8]'
                      : 'text-[#51464B] hover:bg-white/70'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="pt-4 border-t border-[#E6DED8] flex flex-col gap-2.5">
            {isAuthenticated && user ? (
              <Link
                to={pathFor('account')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#51464B] text-white font-ui text-sm font-medium"
              >
                <User className="w-4 h-4" aria-hidden="true" />
                <span>
                  {t.nav.account}: {user.name}
                </span>
              </Link>
            ) : (
              <>
                <Link
                  to={pathFor('register')}
                  className="w-full inline-flex items-center justify-center px-5 py-3 rounded-full bg-[#9E5863] text-white font-ui text-sm font-medium"
                >
                  {t.nav.getStarted}
                </Link>
                <Link
                  to={pathFor('login')}
                  className="w-full inline-flex items-center justify-center px-5 py-3 rounded-full bg-white border border-[#E6DED8] text-[#51464B] font-ui text-sm font-medium"
                >
                  {t.nav.login}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
