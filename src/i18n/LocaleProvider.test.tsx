import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageSwitch } from '@/components/layout/LanguageSwitch';
import { LOCALE_STORAGE_KEY } from './locale';
import { LocaleProvider } from './LocaleProvider';
import { useLocale } from './useLocale';

function NavLabel() {
  const { content } = useLocale();
  return <p>{content.nav.about}</p>;
}

function renderApp() {
  return render(
    <LocaleProvider>
      <LanguageSwitch />
      <NavLabel />
    </LocaleProvider>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.lang = '';
});

afterEach(() => {
  window.localStorage.clear();
});

describe('LocaleProvider', () => {
  it('defaults to English', () => {
    renderApp();
    expect(screen.getByText('About')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
  });

  it('restores the stored locale', () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, 'es');
    renderApp();
    expect(screen.getByText('Sobre mí')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('es');
  });

  it('ignores an invalid stored value', () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, 'fr');
    renderApp();
    expect(screen.getByText('About')).toBeInTheDocument();
  });

  it('still works when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    renderApp();
    expect(screen.getByText('About')).toBeInTheDocument();
  });

  it('switches language, persists it and updates the document', async () => {
    renderApp();
    await userEvent.click(screen.getByRole('button', { name: /español/i }));

    expect(screen.getByText('Sobre mí')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('es');
    expect(document.title).toContain('Desarrollador de software');
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('es');
  });

  it('throws a clear error when used outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<NavLabel />)).toThrow(/inside <LocaleProvider>/);
  });
});

describe('LanguageSwitch', () => {
  it('marks the active language as pressed', async () => {
    renderApp();
    const english = screen.getByRole('button', { name: /english/i });
    const spanish = screen.getByRole('button', { name: /español/i });
    expect(english).toHaveAttribute('aria-pressed', 'true');
    expect(spanish).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(spanish);
    expect(english).toHaveAttribute('aria-pressed', 'false');
    expect(spanish).toHaveAttribute('aria-pressed', 'true');
  });

  it('keeps the visible code in the accessible name and labels the group', () => {
    renderApp();
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^en english$/i })).toBeInTheDocument();
  });
});
