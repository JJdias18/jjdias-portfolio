import { useLayoutEffect, type ReactNode } from 'react';
import { Link } from 'react-router';
import { LanguageSwitch } from '@/components/layout/LanguageSwitch';
import { Button } from '@/components/ui/Button';
import { profile } from '@/content';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useLocale } from '@/i18n/useLocale';
import type { ResumeEntry } from '@/types/content';

/**
 * Printable resume generated from the same content as the site. While mounted it switches the
 * document to the light "paper" theme (a second [data-theme] block, no component changes), and
 * print styles drop the toolbar so it prints on 1–2 Letter pages.
 */
export function ResumePage() {
  const { content } = useLocale();
  const { resume } = content;
  useDocumentMeta({
    title: `${resume.title} · ${profile.name.full}`,
    description: resume.description,
    path: '/resume',
  });

  // Layout effect: switched and restored synchronously, before paint, so neither page flashes
  // in the other's theme.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const previous = root.dataset.theme;
    root.dataset.theme = 'paper';
    return () => {
      if (previous) root.dataset.theme = previous;
    };
  }, []);

  return (
    <div className="min-h-dvh bg-surface print:bg-bg">
      <div className="sticky top-0 z-10 border-b border-line bg-bg print:hidden">
        <div className="mx-auto flex max-w-[8.5in] flex-wrap items-center justify-between gap-4 px-6 py-3">
          <Link
            to="/"
            className="font-mono text-label-lg tracking-hud text-muted uppercase hover:text-text"
          >
            <span aria-hidden="true">← </span>
            {resume.back}
          </Link>
          <div className="flex items-center gap-5">
            <LanguageSwitch />
            <Button
              size="sm"
              onClick={() => {
                window.print();
              }}
            >
              {resume.print}
            </Button>
          </div>
        </div>
      </div>

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto my-8 max-w-[8.5in] bg-bg px-[0.6in] py-[0.55in] text-label-lg leading-[1.5] shadow-card outline-none print:my-0 print:max-w-none print:p-0 print:shadow-none"
      >
        <header className="border-b-2 border-accent pb-4">
          <h1 className="type-display text-doc-title">{profile.name.full}</h1>
          <p className="mt-2 text-ui font-semibold">{resume.headline}</p>
          <p className="mt-1.5 font-mono text-label text-muted">
            {[
              profile.email,
              'joaquindias.com',
              profile.links.github.label,
              profile.links.linkedin.label,
              profile.location,
            ].join(' · ')}
          </p>
        </header>

        <ResumeSection title={resume.labels.profile}>
          <p>{resume.summary}</p>
        </ResumeSection>

        <ResumeSection title={resume.labels.education}>
          {resume.education.map((entry) => (
            <Entry key={entry.title} entry={entry} />
          ))}
        </ResumeSection>

        <ResumeSection title={resume.labels.projects}>
          {content.projects.map((project) => (
            <article key={project.slug} className="break-inside-avoid">
              <h3 className="flex flex-wrap justify-between gap-x-4 font-semibold">
                <span>
                  {project.title} <span className="font-normal text-muted">· {project.type}</span>
                </span>
                <span className="font-mono text-label font-normal text-muted">
                  {project.period}
                </span>
              </h3>
              <p className="font-mono text-label text-muted">{project.stack.join(', ')}</p>
              <p className="mt-1 italic">{project.role}</p>
              <ul className="mt-1 list-disc pl-5 marker:text-accent">
                {project.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </article>
          ))}
        </ResumeSection>

        <ResumeSection title={resume.labels.skills}>
          <dl className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-x-4 gap-y-1">
            {resume.skills.map((skill) => (
              <div key={skill.label} className="contents">
                <dt className="font-semibold">{skill.label}</dt>
                <dd>{skill.items}</dd>
              </div>
            ))}
          </dl>
        </ResumeSection>

        <ResumeSection title={resume.labels.community}>
          {resume.community.map((entry) => (
            <Entry key={entry.title} entry={entry} />
          ))}
        </ResumeSection>

        <ResumeSection title={resume.labels.certifications}>
          <ul>
            {resume.certifications.map((certification) => (
              <li key={certification.name} className="flex justify-between gap-4">
                <span>
                  <span className="font-semibold">{certification.name}</span>, {certification.org}
                </span>
                <span className="font-mono text-label text-muted">{certification.date}</span>
              </li>
            ))}
          </ul>
        </ResumeSection>
      </main>
    </div>
  );
}

function ResumeSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-5">
      <h2 className="mb-2 break-after-avoid border-b border-line pb-1 font-mono text-label font-semibold tracking-label text-accent uppercase">
        {title}
      </h2>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

function Entry({ entry }: { entry: ResumeEntry }) {
  return (
    <article className="break-inside-avoid">
      <h3 className="flex flex-wrap justify-between gap-x-4 font-semibold">
        <span>
          {entry.title} <span className="font-normal text-muted">· {entry.org}</span>
        </span>
        <span className="font-mono text-label font-normal text-muted">{entry.period}</span>
      </h3>
      <p className="font-mono text-label text-muted">{entry.place}</p>
      <ul className="mt-1 list-disc pl-5 marker:text-accent">
        {entry.details.map((detail) => (
          <li key={detail}>{detail}</li>
        ))}
      </ul>
    </article>
  );
}
