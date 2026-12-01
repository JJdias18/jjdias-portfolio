import { useId } from 'react';
import { Link, useParams } from 'react-router';
import { NotFoundPage } from './NotFoundPage';
import { DIAGRAMS } from '@/components/diagrams/registry';
import { BreakableText } from '@/components/ui/BreakableText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { BrowserFrame } from '@/components/work/BrowserFrame';
import { profile } from '@/content';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useLocale } from '@/i18n/useLocale';
import { padIndex } from '@/lib/format';
import type { Project } from '@/types/content';

const LABEL = 'font-mono text-label tracking-label text-muted uppercase';

/** Case page for one project, built from the same content as the home page. */
export function ProjectPage() {
  const { slug } = useParams();
  const { content } = useLocale();
  const index = content.projects.findIndex((project) => project.slug === slug);
  const project = content.projects[index];

  if (!project) return <NotFoundPage />;
  return <ProjectCase key={project.slug} project={project} index={index} />;
}

function ProjectCase({ project, index }: { project: Project; index: number }) {
  const { content } = useLocale();
  const { projectPage, work, nav } = content;
  const titleId = useId();
  const galleryId = useId();
  const total = content.projects.length;
  const number = padIndex(index + 1);
  const previous = content.projects[(index - 1 + total) % total];
  const next = content.projects[(index + 1) % total];
  useDocumentMeta({
    title: `${project.title} · ${profile.name.full}`,
    description: project.summary,
    path: `/project/${project.slug}`,
  });

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <article aria-labelledby={titleId} className="mx-auto w-full max-w-page px-6 pt-12 pb-24">
        <Link
          to={`/#project-${project.slug}`}
          className="font-mono text-label-lg tracking-hud text-muted uppercase hover:text-text"
        >
          <span aria-hidden="true">← </span>
          {projectPage.back}
        </Link>

        <p className="mt-12 font-mono text-label-lg text-muted">
          <span className="text-accent">{number}</span> / {padIndex(total)} · {project.type}
        </p>
        <h1 id={titleId} className="mt-3 type-display text-display-project lg:text-display-hero">
          <BreakableText>{project.title}</BreakableText>
        </h1>
        <span aria-hidden="true" className="mt-6 block h-0.75 w-16 bg-neon shadow-neon-soft" />

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div>
            <p className="text-lead leading-[1.6] text-text">{project.summary}</p>
            <h2 className={`mt-14 ${LABEL}`}>{projectPage.highlights}</h2>
            <ol className="mt-5 flex flex-col gap-4">
              {project.highlights.map((highlight, i) => (
                <li key={highlight} className="flex gap-4">
                  <span className="flex-none font-mono text-label-lg text-accent">
                    {padIndex(i + 1)}
                  </span>
                  <span className="text-muted">{highlight}</span>
                </li>
              ))}
            </ol>
          </div>

          <aside className="flex flex-col gap-6 self-start rounded-card border border-line bg-surface p-6">
            <dl className="flex flex-col gap-5">
              <div>
                <dt className={LABEL}>{work.typeLabel}</dt>
                <dd className="mt-1.5 font-mono text-label-lg tracking-tag uppercase">
                  {project.type}
                </dd>
              </div>
              <div>
                <dt className={LABEL}>{projectPage.period}</dt>
                <dd className="mt-1.5 font-mono text-label-lg">{project.period}</dd>
              </div>
              <div>
                <dt className={LABEL}>{work.stackLabel}</dt>
                <dd className="mt-2">
                  <ul className="flex flex-wrap gap-1.5">
                    {project.stack.map((item) => (
                      <li key={item}>
                        <Chip>{item}</Chip>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt className={LABEL}>{projectPage.role}</dt>
                <dd className="mt-1.5 text-ui text-muted">{project.role}</dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-2.5">
              {project.links.live && (
                <Button href={project.links.live} external trailing="↗">
                  {work.liveSite} <span className="sr-only">{nav.opensInNewTab}</span>
                </Button>
              )}
              {project.links.repo && (
                <Button variant="secondary" href={project.links.repo} external trailing="↗">
                  {work.repository} <span className="sr-only">{nav.opensInNewTab}</span>
                </Button>
              )}
            </div>
          </aside>
        </div>

        <section aria-labelledby={galleryId} className="mt-20">
          <h2 id={galleryId} className={LABEL}>
            {projectPage.gallery}
          </h2>
          <div className="mt-8 flex flex-col gap-14">
            {project.preview.kind === 'diagram'
              ? project.preview.diagrams.map((id, i) => {
                  const Diagram = DIAGRAMS[id];
                  const alt = project.alts[id] ?? '';
                  return (
                    <figure key={id}>
                      <div className="rounded-card border border-line bg-surface bg-dots p-4 sm:p-8">
                        <Diagram
                          labels={work.diagrams}
                          title={project.title}
                          description={alt}
                          className="w-full"
                        />
                      </div>
                      <figcaption className="mt-3 font-mono text-label text-muted">
                        {work.figure} {number}.{i + 1} · {alt}
                      </figcaption>
                    </figure>
                  );
                })
              : project.preview.screens.map((screen, i) => {
                  const alt = project.alts[screen.id] ?? '';
                  return (
                    <figure key={screen.id}>
                      <BrowserFrame
                        url={project.preview.kind === 'browser' ? project.preview.url : ''}
                      >
                        <ResponsiveImage
                          src={screen.src}
                          widths={screen.widths}
                          width={screen.width}
                          height={screen.height}
                          alt={alt}
                          sizes="(min-width: 1200px) 1152px, 100vw"
                          className="block h-auto w-full"
                        />
                      </BrowserFrame>
                      <figcaption className="mt-3 font-mono text-label text-muted">
                        {work.figure} {number}.{i + 1} · {alt}
                      </figcaption>
                    </figure>
                  );
                })}
          </div>
        </section>

        {previous && next && (
          <nav
            aria-label={`${projectPage.previous} / ${projectPage.next}`}
            className="mt-20 grid grid-cols-1 gap-4 border-t border-line pt-8 sm:grid-cols-2"
          >
            <Link to={`/project/${previous.slug}`} className="group flex flex-col gap-1.5">
              <span className={LABEL}>
                <span aria-hidden="true">← </span>
                {projectPage.previous}
              </span>
              <span className="type-display text-heading group-hover:text-accent">
                <BreakableText>{previous.title}</BreakableText>
              </span>
            </Link>
            <Link
              to={`/project/${next.slug}`}
              className="group flex flex-col gap-1.5 sm:items-end sm:text-right"
            >
              <span className={LABEL}>
                {projectPage.next}
                <span aria-hidden="true"> →</span>
              </span>
              <span className="type-display text-heading group-hover:text-accent">
                <BreakableText>{next.title}</BreakableText>
              </span>
            </Link>
          </nav>
        )}
      </article>
    </main>
  );
}
