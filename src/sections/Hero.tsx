import { Button } from '@/components/ui/Button';
import { StatusPill } from '@/components/ui/StatusPill';
import { profile } from '@/content';
import { useLocale } from '@/i18n/useLocale';
import type { SectionProps } from '@/config/sections';

export function Hero({ id }: SectionProps) {
  const { content } = useLocale();
  const { hero, nav } = content;

  return (
    <section id={id} aria-labelledby="hero-title" className="relative">
      <div className="mx-auto w-full max-w-page px-6 pt-20 pb-24 lg:pt-30 lg:pb-37.5">
        <StatusPill>{hero.status}</StatusPill>
        <h1 id="hero-title" className="mt-8 type-display text-display-hero">
          {profile.name.first}
          <br />
          {profile.name.last}
          <span className="text-accent">.</span>
        </h1>
        <p className="mt-7 font-mono text-lead text-accent">{hero.subtitle}</p>
        <p className="mt-6 max-w-140 text-muted">{hero.bio}</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Button href="#work">{hero.viewProjects}</Button>
          <Button variant="secondary" href={profile.links.github.href} external trailing="↗">
            GitHub <span className="sr-only">{nav.opensInNewTab}</span>
          </Button>
          <Button variant="secondary" href={profile.links.linkedin.href} external trailing="↗">
            LinkedIn <span className="sr-only">{nav.opensInNewTab}</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
