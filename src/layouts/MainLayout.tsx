import React from 'react';
import { Footer } from '../components/common/Footer';
import { Navbar } from '../components/common/Navbar';
import { NetworkBanner } from '../components/common/NetworkBanner';
import { useLocale } from '../hooks/useLocale';
import { UI_COPY } from '../i18n/translations';

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { locale } = useLocale();
  const t = UI_COPY[locale];

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F6F2] text-[#51464B]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#9E5863] focus:text-white focus:rounded-full focus:text-sm focus:font-medium"
      >
        {t.skipToContent}
      </a>
      <Navbar />
      <NetworkBanner />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
};
