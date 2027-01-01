import React, { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { useLocale } from '../../hooks/useLocale';
import { UI_COPY } from '../../i18n/translations';
import { isSafeHttpUrl } from '../../utils/healthCalculators';

const APP_SHOWCASE_IMAGE =
  '/assets/aistudio/file_000000005dac92119e3df4524761be45_9c84c9ff.png';

export const PhoneMockup: React.FC = () => {
  const [apkNoticeOpen, setApkNoticeOpen] = useState(false);
  const { locale } = useLocale();
  const t = UI_COPY[locale].phoneShowcase;

  const rawApkUrl = (import.meta.env.VITE_APK_DOWNLOAD_URL || '').trim();
  const hasValidApk = rawApkUrl.length > 0 && isSafeHttpUrl(rawApkUrl);

  return (
    <div className="space-y-10 lg:space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs uppercase tracking-[0.14em] font-ui font-medium text-[#9E5863]">
            {t.eyebrow}
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#51464B] leading-tight">
            {t.title}
          </h2>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <p className="text-base text-[#51464B]/85 leading-relaxed">{t.body}</p>

          <div className="flex flex-wrap items-center gap-4">
            {hasValidApk ? (
              <a
                href={rawApkUrl}
                download
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{t.downloadBtn}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setApkNoticeOpen((prev) => !prev)}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#9E5863] hover:bg-[#854650] text-white font-ui text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                <Smartphone className="w-4 h-4" aria-hidden="true" />
                <span>{t.downloadBtn}</span>
              </button>
            )}

            <span className="text-xs sm:text-sm font-ui font-medium text-[#898184]">
              {hasValidApk ? t.releaseAvailable : t.releaseSoon}
            </span>
          </div>
        </div>
      </div>

      {!hasValidApk && apkNoticeOpen && (
        <div
          role="status"
          className="p-4 sm:p-5 rounded-2xl bg-[#E9DFEA]/45 border border-[#E6DED8] text-xs sm:text-sm text-[#51464B] leading-relaxed"
        >
          {t.apkNotice}
        </div>
      )}

      <figure className="rounded-[2rem] overflow-hidden border border-[#E6DED8] bg-white shadow-sm">
        <img
          src={APP_SHOWCASE_IMAGE}
          alt={t.imageAlt}
          loading="eager"
          decoding="async"
          className="w-full h-auto block"
        />
      </figure>
    </div>
  );
};
