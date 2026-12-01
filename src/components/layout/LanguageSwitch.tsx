import { Fragment } from 'react';
import { useLocale } from '@/i18n/useLocale';
import { cx } from '@/lib/cx';
import { LOCALES, type Locale } from '@/types/content';

/** Each language is named in itself, so it is recognisable whatever the active locale. */
const LANGUAGE_NAMES: Record<Locale, string> = { en: 'English', es: 'Español' };

/** "EN / ES" toggle. Each option is a pressed/unpressed button. */
export function LanguageSwitch({ className }: { className?: string }) {
  const { locale, content, setLocale } = useLocale();

  return (
    <div
      role="group"
      aria-label={content.nav.language}
      className={cx('flex items-center gap-1.5 font-mono text-label-lg tracking-hud', className)}
    >
      {LOCALES.map((option, index) => {
        const isActive = option === locale;
        return (
          <Fragment key={option}>
            {index > 0 && (
              <span aria-hidden="true" className="text-muted">
                /
              </span>
            )}
            <button
              type="button"
              lang={option}
              // Starts with the visible code so voice-control users can say "EN" (WCAG 2.5.3).
              aria-label={`${option.toUpperCase()} ${LANGUAGE_NAMES[option]}`}
              aria-pressed={isActive}
              onClick={() => {
                setLocale(option);
              }}
              className={cx('uppercase', isActive ? 'text-text' : 'text-muted hover:text-text')}
            >
              {option}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}
