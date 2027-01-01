import { useEffect, useState } from 'react';
import { contactService } from '../services/contactService';

export type NetworkHealth = 'online' | 'backend_unreachable' | 'browser_offline';

export function useNetworkStatus() {
  const [status, setStatus] = useState<NetworkHealth>(() =>
    typeof navigator !== 'undefined' && !navigator.onLine ? 'browser_offline' : 'online',
  );
  const [lastCheckedAt, setLastCheckedAt] = useState<number | null>(null);

  const verifyConnection = async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setStatus('browser_offline');
      return;
    }
    try {
      await contactService.checkHealth();
      setStatus('online');
    } catch {
      setStatus('backend_unreachable');
    } finally {
      setLastCheckedAt(Date.now());
    }
  };

  useEffect(() => {
    void verifyConnection();

    const handleOnline = () => {
      void verifyConnection();
    };
    const handleOffline = () => {
      setStatus('browser_offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return {
    status,
    isDegraded: status !== 'online',
    lastCheckedAt,
    recheck: verifyConnection,
  };
}
