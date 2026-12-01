import { use } from 'react';
import { LocaleContext, type LocaleContextValue } from './locale';

/** Active locale, its content and a setter. Must be used inside <LocaleProvider>. */
export function useLocale(): LocaleContextValue {
  const value = use(LocaleContext);
  if (!value) {
    throw new Error('useLocale must be used inside <LocaleProvider>');
  }
  return value;
}
