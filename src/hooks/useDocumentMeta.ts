import { useEffect } from 'react';
import { getAlternatePaths, getLocaleFromPath } from '../i18n/locale';

interface DocumentMetaOptions {
  title: string;
  description: string;
  canonicalPath?: string;
}

export function useDocumentMeta({ title, description, canonicalPath }: DocumentMetaOptions) {
  useEffect(() => {
    const pathname = canonicalPath || window.location.pathname;
    const locale = getLocaleFromPath(pathname);
    document.documentElement.lang = locale;

    const fullTitle = title.includes('PRENOVIA') ? title : `${title} | PRENOVIA`;
    document.title = fullTitle;

    const updateMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    updateMeta('meta[name="description"]', 'name', 'description', description);
    updateMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    updateMeta('meta[property="og:description"]', 'property', 'og:description', description);
    updateMeta('meta[property="og:locale"]', 'property', 'og:locale', locale === 'en' ? 'en_US' : 'id_ID');
    updateMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    updateMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    const origin = window.location.origin;
    const updateLink = (rel: string, href: string, hreflang?: string) => {
      const selector = hreflang
        ? `link[rel="${rel}"][hreflang="${hreflang}"]`
        : `link[rel="${rel}"]:not([hreflang])`;
      let link = document.querySelector<HTMLLinkElement>(selector);
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', rel);
        if (hreflang) link.setAttribute('hreflang', hreflang);
        document.head.appendChild(link);
      }
      link.setAttribute('href', href);
    };

    const alternates = getAlternatePaths(pathname);
    updateLink('canonical', `${origin}${pathname}`);
    updateLink('alternate', `${origin}${alternates.id}`, 'id');
    updateLink('alternate', `${origin}${alternates.en}`, 'en');
    updateLink('alternate', `${origin}${alternates.id}`, 'x-default');
  }, [title, description, canonicalPath]);
}
