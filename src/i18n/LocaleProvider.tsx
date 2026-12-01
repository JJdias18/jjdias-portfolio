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

  // Screen readers and search engines read the page language from <html lang>. Each page sets
  // its own title and description (useDocumentMeta), so they follow the locale too.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, content, setLocale }),
    [locale, content, setLocale],
  );

  return <LocaleContext value={value}>{children}</LocaleContext>;
}
