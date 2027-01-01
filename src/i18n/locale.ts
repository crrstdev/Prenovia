export type Locale = 'id' | 'en';

export type RouteKey =
  | 'home'
  | 'features'
  | 'fertility'
  | 'pregnancy'
  | 'education'
  | 'community'
  | 'about'
  | 'contact'
  | 'login'
  | 'register'
  | 'forgot'
  | 'reset'
  | 'account'
  | 'security'
  | 'privacy'
  | 'terms'
  | 'medical';

const ROUTE_TABLE: Record<RouteKey, { id: string; en: string }> = {
  home: { id: '/id', en: '/en' },
  features: { id: '/id/fitur', en: '/en/features' },
  fertility: { id: '/id/kesuburan', en: '/en/fertility' },
  pregnancy: { id: '/id/kehamilan', en: '/en/pregnancy' },
  education: { id: '/id/edukasi', en: '/en/education' },
  community: { id: '/id/komunitas', en: '/en/community' },
  about: { id: '/id/tentang-kami', en: '/en/about' },
  contact: { id: '/id/kontak', en: '/en/contact' },
  login: { id: '/id/login', en: '/en/login' },
  register: { id: '/id/register', en: '/en/register' },
  forgot: { id: '/id/forgot-password', en: '/en/forgot-password' },
  reset: { id: '/id/reset-password', en: '/en/reset-password' },
  account: { id: '/id/akun', en: '/en/account' },
  security: { id: '/id/keamanan', en: '/en/security' },
  privacy: { id: '/id/kebijakan-privasi', en: '/en/privacy-policy' },
  terms: { id: '/id/syarat-ketentuan', en: '/en/terms' },
  medical: { id: '/id/disclaimer-medis', en: '/en/medical-disclaimer' },
};

const LEGACY_ALIASES: Record<string, RouteKey> = {
  '/': 'home',
  '/fitur': 'features',
  '/program-hamil': 'fertility',
  '/id/program-hamil': 'fertility',
  '/kehamilan': 'pregnancy',
  '/edukasi': 'education',
  '/komunitas': 'community',
  '/tentang-kami': 'about',
  '/kontak': 'contact',
  '/login': 'login',
  '/register': 'register',
  '/forgot-password': 'forgot',
  '/reset-password': 'reset',
  '/akun': 'account',
  '/keamanan': 'security',
  '/kebijakan-privasi': 'privacy',
  '/syarat-ketentuan': 'terms',
  '/disclaimer-medis': 'medical',
};

export function getLocaleFromPath(pathname: string): Locale {
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    return 'en';
  }
  return 'id';
}

export function localizedPath(key: RouteKey, locale: Locale): string {
  return ROUTE_TABLE[key][locale];
}

export function localizedArticlePath(slug: string, locale: Locale): string {
  return locale === 'en' ? `/en/education/${slug}` : `/id/edukasi/${slug}`;
}

export function translateRoutePath(pathname: string, targetLocale: Locale): string {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

  // Handle article detail routes cleanly
  const idArticleMatch = /^\/(?:id\/)?edukasi\/([^/]+)$/.exec(clean);
  if (idArticleMatch) {
    return localizedArticlePath(idArticleMatch[1], targetLocale);
  }
  const enArticleMatch = /^\/en\/education\/([^/]+)$/.exec(clean);
  if (enArticleMatch) {
    return localizedArticlePath(enArticleMatch[1], targetLocale);
  }

  if (clean in LEGACY_ALIASES) {
    return ROUTE_TABLE[LEGACY_ALIASES[clean]][targetLocale];
  }

  for (const key of Object.keys(ROUTE_TABLE) as RouteKey[]) {
    if (ROUTE_TABLE[key].id === clean || ROUTE_TABLE[key].en === clean) {
      return ROUTE_TABLE[key][targetLocale];
    }
  }

  return ROUTE_TABLE.home[targetLocale];
}

export function getAlternatePaths(pathname: string): { id: string; en: string } {
  return {
    id: translateRoutePath(pathname, 'id'),
    en: translateRoutePath(pathname, 'en'),
  };
}
