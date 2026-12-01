import { Link } from 'react-router';
import { LanguageSwitch } from './LanguageSwitch';
import { Button } from '@/components/ui/Button';
import { profile } from '@/content';
import { useLocale } from '@/i18n/useLocale';

const NAV_LINK = 'text-muted hover:text-text';

export function SiteHeader() {
  const { content } = useLocale();
  const { nav } = content;

  return (
    <header className="relative z-10 border-b border-line">
      <a
        href="#main"
        className="sr-only rounded-control bg-primary px-4 py-2 text-on-primary focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50"
      >
        {nav.skipToContent}
      </a>
      <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-4 px-6 py-4.5">
        <Link
          to="/"
          aria-label={`JJ, ${profile.name.full}`}
          className="font-mono text-lead font-semibold"
        >
          <span aria-hidden="true">
            <span className="text-accent">{'{'}</span> JJ <span className="text-accent">{'}'}</span>
          </span>
        </Link>
        <nav className="flex flex-wrap items-center gap-x-7 gap-y-3 font-mono text-label-lg tracking-hud uppercase">
          <Link to="/#work" className={NAV_LINK}>
            {nav.work}
          </Link>
          <Link to="/#about" className={NAV_LINK}>
            {nav.about}
          </Link>
          <Link to="/resume" className={NAV_LINK}>
            {nav.resume} <span aria-hidden="true">↓</span>
          </Link>
          <LanguageSwitch />
          <Button variant="accent" size="sm" to="/#contact" className="font-mono uppercase">
            {nav.contact}
          </Button>
        </nav>
      </div>
    </header>
  );
}
