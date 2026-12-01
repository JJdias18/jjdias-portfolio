import { en } from './en';
import { es } from './es';
import type { Locale, SiteContent } from '@/types/content';

export { profile } from './profile';

const CONTENT: Readonly<Record<Locale, SiteContent>> = { en, es };

export function getContent(locale: Locale): SiteContent {
  return CONTENT[locale];
}
