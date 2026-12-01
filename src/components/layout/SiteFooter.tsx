import { profile } from '@/content';
import { useLocale } from '@/i18n/useLocale';

export function SiteFooter() {
  const { content } = useLocale();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-page flex-wrap justify-between gap-3 px-6 py-7 text-label-lg text-muted">
        <p className="font-mono">
          <span aria-hidden="true" className="text-accent">
            ${' '}
          </span>
          ./contact --email{' '}
          <a href={`mailto:${profile.email}`} className="text-text">
            {profile.email}
          </a>
        </p>
        <p>
          © {year} {profile.name.full} · {content.footer.credits}
        </p>
      </div>
    </footer>
  );
}
