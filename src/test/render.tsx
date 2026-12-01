import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import { LocaleProvider } from '@/i18n/LocaleProvider';
import type { Locale } from '@/types/content';

interface Options extends RenderOptions {
  locale?: Locale;
  /** Wrap in a MemoryRouter. Disable when the UI renders its own RouterProvider. */
  withRouter?: boolean;
}

/** Renders inside the app providers (locale and, by default, a memory router). */
export function renderWithProviders(
  ui: ReactElement,
  { locale = 'en', withRouter = true, ...options }: Options = {},
) {
  const tree = withRouter ? <MemoryRouter>{ui}</MemoryRouter> : ui;
  return render(<LocaleProvider initialLocale={locale}>{tree}</LocaleProvider>, options);
}
