import { Button } from '@/components/ui/Button';
import { profile } from '@/content';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useLocale } from '@/i18n/useLocale';

export function NotFoundPage() {
  const { content } = useLocale();
  const { notFound } = content;
  useDocumentMeta({ title: `${notFound.title} · ${profile.name.full}`, path: null });

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <div className="mx-auto flex w-full max-w-page flex-col items-start gap-6 px-6 py-30">
        <p className="font-mono text-label-lg tracking-label text-accent">404</p>
        <h1 className="type-display text-display-section">{notFound.heading}</h1>
        <p className="max-w-xl text-muted">{notFound.text}</p>
        <Button to="/" trailing="→">
          {notFound.home}
        </Button>
      </div>
    </main>
  );
}
