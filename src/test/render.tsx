import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement } from 'react';
import { LocaleProvider } from '@/i18n/LocaleProvider';
import type { Locale } from '@/types/content';

interface Options extends RenderOptions {
  locale?: Locale;
}

/** Renders inside the app providers (locale). */
export function renderWithProviders(ui: ReactElement, { locale = 'en', ...options }: Options = {}) {
  return render(<LocaleProvider initialLocale={locale}>{ui}</LocaleProvider>, options);
}
