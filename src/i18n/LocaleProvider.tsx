import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getContent } from '@/content';
import type { Locale } from '@/types/content';
import {
  DEFAULT_LOCALE,
  LocaleContext,
  readStoredLocale,
  storeLocale,
  type LocaleContextValue,
} from './locale';

interface LocaleProviderProps {
  children: ReactNode;
  /** Overrides the stored preference (tests, stories). */
  initialLocale?: Locale;
}

export function LocaleProvider({ children, initialLocale }: LocaleProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(
    () => initialLocale ?? readStoredLocale() ?? DEFAULT_LOCALE,
  );
  const content = getContent(locale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    storeLocale(next);
  }, []);

  // Keep the document in sync so screen readers, search engines and the tab title follow
  // the active language.
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = content.meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', content.meta.description);
  }, [locale, content]);

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, content, setLocale }),
    [locale, content, setLocale],
  );

  return <LocaleContext value={value}>{children}</LocaleContext>;
}
