import { useId } from 'react';
import { BrowserPreview } from './BrowserPreview';
import { DiagramPreview } from './DiagramPreview';
import { PreviewFrame } from './PreviewFrame';
import { BreakableText } from '@/components/ui/BreakableText';
import { Button } from '@/components/ui/Button';
import { useLocale } from '@/i18n/useLocale';
import { cx } from '@/lib/cx';
import { padIndex } from '@/lib/format';
import { previewDims } from '@/lib/preview';
import type { Project } from '@/types/content';

interface ProjectBlockProps {
  project: Project;
  /** 1-based position and total, shown as "01 / 04". */
  position: number;
  total: number;
}

/** One project: info on one side, framed preview on the other. Sides alternate. */
export function ProjectBlock({ project, position, total }: ProjectBlockProps) {
  const { content } = useLocale();
  const { work, nav, sections } = content;
  const titleId = useId();
  const number = padIndex(position);
  const side = position % 2 === 1 ? 'left' : 'right';
  const external = project.links.live ?? project.links.repo;

  return (
    <article
      id={`project-${project.slug}`}
      aria-labelledby={titleId}
      data-side={side}
      className="relative border-b border-line"
    >
      <span aria-hidden="true" className="absolute top-3.5 left-4.5 font-mono text-line">
        +
      </span>
      <span aria-hidden="true" className="absolute top-3.5 right-4.5 font-mono text-line">
        +
      </span>

      <div className="mx-auto w-full max-w-page px-6 pt-20 pb-9">
        <div
          className={cx(
            'flex flex-wrap items-center gap-14',
            side === 'right' && 'lg:flex-row-reverse',
          )}
        >
          <div className="min-w-0 flex-[1_1_380px]">
            <p className="font-mono text-label-lg text-muted">
              <span className="text-accent">{number}</span> / {padIndex(total)}
            </p>
            <h3 id={titleId} className="mt-3 type-display text-display-project">
              <BreakableText>{project.title}</BreakableText>
            </h3>
            <span
              aria-hidden="true"
              className="mt-4.5 block h-0.75 w-16 bg-neon shadow-neon-soft"
            />
            <dl className="mt-6.5 grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 font-mono text-label">
              <dt className="text-muted uppercase">{work.typeLabel}</dt>
              <dd className="tracking-tag uppercase">{project.type}</dd>
              <dt className="text-muted uppercase">{work.stackLabel}</dt>
              <dd className="tracking-tag uppercase">{project.stack.join(', ')}</dd>
            </dl>
            <p className="mt-5.5 max-w-105 text-ui leading-[1.7] text-muted">{project.summary}</p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              {/* The name starts with the visible label (WCAG 2.5.3) and says which case. */}
              <Button
                variant="secondary"
                to={`/project/${project.slug}`}
                trailing="→"
                aria-label={`${work.viewCase}: ${project.title}`}
              >
                {work.viewCase}
              </Button>
              {external && (
                <Button variant="ghost" href={external} external trailing="↗">
                  {project.links.live ? work.liveSite : work.repository}
                  <span className="sr-only"> {nav.opensInNewTab}</span>
                </Button>
              )}
            </div>
          </div>

          <div className="relative min-w-0 flex-[1.6_1_560px]">
            <PreviewFrame
              figure={`${work.figure} ${number} · ${project.title}`}
              caption={project.caption}
              dims={previewDims(project.preview)}
            >
              {project.preview.kind === 'diagram' ? (
                <DiagramPreview
                  diagrams={project.preview.diagrams}
                  alts={project.alts}
                  labels={work.diagrams}
                  title={project.title}
                />
              ) : project.preview.kind === 'browser' ? (
                <BrowserPreview
                  url={project.preview.url}
                  screens={project.preview.screens}
                  alts={project.alts}
                />
              ) : null}
            </PreviewFrame>
          </div>
        </div>

        <div className="mt-11 flex flex-wrap justify-between gap-3 font-mono text-hud tracking-index text-muted uppercase">
          <span>
            {number} / {padIndex(total)} · {sections.work.hud}
          </span>
          <span>{work.hudHint}</span>
        </div>
      </div>
    </article>
  );
}
