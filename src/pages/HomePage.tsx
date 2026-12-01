import { LanguageSwitch } from '@/components/layout/LanguageSwitch';
import { StatusPill } from '@/components/ui/StatusPill';
import { profile } from '@/content';
import { useLocale } from '@/i18n/useLocale';

/**
 * Temporary home page that previews the localized content. Sections are composed here in
 * the layout phase.
 */
export function HomePage() {
  const { content } = useLocale();

  return (
    <main className="mx-auto flex min-h-dvh max-w-page flex-col justify-center gap-6 px-6 py-16">
      <LanguageSwitch className="self-end" />
      <StatusPill className="self-start">{content.hero.status}</StatusPill>
      <h1 className="type-display text-display-hero">
        {profile.name.first}
        <br />
        {profile.name.last}
        <span className="text-accent">.</span>
      </h1>
      <p className="font-mono text-lead text-accent">{content.hero.subtitle}</p>
      <p className="max-w-xl text-muted">{content.hero.bio}</p>
    </main>
  );
}
