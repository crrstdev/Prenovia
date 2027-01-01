import React from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { useLocale } from '../../hooks/useLocale';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { UI_COPY } from '../../i18n/translations';

export const NetworkBanner: React.FC = () => {
  const { status, isDegraded, recheck } = useNetworkStatus();
  const { locale } = useLocale();
  const [checking, setChecking] = React.useState(false);

  if (!isDegraded) return null;

  const t = UI_COPY[locale].network;

  const handleRecheck = async () => {
    setChecking(true);
    await recheck();
    setChecking(false);
  };

  const message = status === 'browser_offline' ? t.offline : t.serverDown;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-[#E9DFEA]/55 border-b border-[#E6DED8] text-[#51464B]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-center gap-2.5">
          <WifiOff className="w-4 h-4 text-[#9E5863] shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </div>
        <button
          type="button"
          onClick={handleRecheck}
          disabled={checking}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E6DED8] text-xs font-medium text-[#51464B] hover:border-[#9E5863] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} aria-hidden="true" />
          {checking ? t.checking : t.retry}
        </button>
      </div>
    </div>
  );
};
