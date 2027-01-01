import { useLocation } from 'react-router-dom';
import {
  getAlternatePaths,
  getLocaleFromPath,
  localizedArticlePath,
  localizedPath,
  translateRoutePath,
  type Locale,
  type RouteKey,
} from '../i18n/locale';

export function useLocale() {
  const location = useLocation();
  const locale: Locale = getLocaleFromPath(location.pathname);

  return {
    locale,
    pathname: location.pathname,
    pathFor: (key: RouteKey) => localizedPath(key, locale),
    articlePathFor: (slug: string) => localizedArticlePath(slug, locale),
    alternatePaths: getAlternatePaths(location.pathname),
    switchPath: (targetLocale: Locale) => translateRoutePath(location.pathname, targetLocale),
  };
}
