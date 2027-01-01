import type { ApiEnvelope } from '../types/prenovia';

export class ApiClientError extends Error {
  status: number;
  isNetworkError: boolean;
  details?: unknown;

  constructor(message: string, status = 0, isNetworkError = false, details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.isNetworkError = isNetworkError;
    this.details = details;
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '');
const DEFAULT_TIMEOUT_MS = 10000;

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  timeoutMs?: number;
  skipAuthRefresh?: boolean;
  retryCount?: number;
}

function getCookieValue(name: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) return null;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) continue;
    const key = part.slice(0, eqIndex).trim();
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(eqIndex + 1).trim());
      } catch {
        return part.slice(eqIndex + 1).trim();
      }
    }
  }
  return null;
}

function isRetriableError(status: number, method: string): boolean {
  if (method !== 'GET') return false;
  return status === 0 || status === 502 || status === 503 || status === 504;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let refreshPromise: Promise<boolean> | null = null;

async function tryRefreshSession(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const headers: Record<string, string> = {
        'X-Requested-With': 'XMLHttpRequest',
        'Content-Type': 'application/json',
      };
      const csrfToken = getCookieValue('prenovia_csrf');
      if (csrfToken) {
        headers['X-CSRF-Token'] = csrfToken;
      }

      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers,
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<ApiEnvelope<T>> {
  const method = options.method || 'GET';
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxRetries = method === 'GET' ? (options.retryCount ?? 1) : 0;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${cleanPath}`;

  let attempt = 0;
  while (attempt <= maxRetries) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
      const headers: Record<string, string> = {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (options.body !== undefined) {
        headers['Content-Type'] = 'application/json';
      }
      if (method !== 'GET') {
        const csrfToken = getCookieValue('prenovia_csrf');
        if (csrfToken) {
          headers['X-CSRF-Token'] = csrfToken;
        }
      }

      const response = await fetch(url, {
        method,
        credentials: 'include',
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });

      window.clearTimeout(timer);

      if (
        response.status === 401 &&
        !options.skipAuthRefresh &&
        !cleanPath.startsWith('/auth/')
      ) {
        const refreshed = await tryRefreshSession();
        if (refreshed) {
          return apiRequest<T>(path, { ...options, skipAuthRefresh: true });
        }
      }

      let parsed: ApiEnvelope<T> | null = null;
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        parsed = (await response.json()) as ApiEnvelope<T>;
      }

      if (!response.ok) {
        if (attempt < maxRetries && isRetriableError(response.status, method)) {
          attempt += 1;
          await sleep(300 * attempt);
          continue;
        }
        const safeMessage =
          parsed && typeof parsed.message === 'string' && parsed.message.length > 0
            ? parsed.message
            : response.status >= 500
              ? 'Server PRENOVIA sedang mengalami gangguan sementara. Silakan coba lagi nanti.'
              : 'Permintaan tidak dapat diproses. Periksa kembali data Anda.';
        throw new ApiClientError(safeMessage, response.status, false, parsed?.data);
      }

      if (!parsed || typeof parsed.success !== 'boolean') {
        throw new ApiClientError('Format respons server tidak sesuai.', response.status, false);
      }

      return parsed;
    } catch (err) {
      window.clearTimeout(timer);
      if (err instanceof ApiClientError) {
        throw err;
      }

      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      if (attempt < maxRetries) {
        attempt += 1;
        await sleep(300 * attempt);
        continue;
      }

      throw new ApiClientError(
        isAbort
          ? 'Koneksi ke server melebihi batas waktu. Periksa jaringan Wi-Fi atau koneksi internet Anda.'
          : 'Tidak dapat terhubung ke server PRENOVIA saat ini. Halaman informasi tetap dapat diakses.',
        0,
        true,
      );
    }
  }

  throw new ApiClientError('Gagal memproses permintaan.', 0, true);
}

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}
