import { Link } from 'react-router';
import { DecodeText } from '@/components/effects/DecodeText';
import { AccentTail } from '@/components/ui/AccentTail';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { ProjectBlock } from '@/components/work/ProjectBlock';
import { useLocale } from '@/i18n/useLocale';
import { padIndex } from '@/lib/format';
import type { SectionProps } from '@/config/sections';

export function SelectedWork({ id, index }: SectionProps) {
  const { content } = useLocale();
  const { work, projects, sections } = content;

  return (
    <section id={id} aria-labelledby="work-title">
      <div className="mx-auto w-full max-w-page px-6 pt-6 pb-2">
        <SectionLabel index={index} className="mb-10">
          <DecodeText text={sections.work.label} />
        </SectionLabel>
        <div className="flex flex-wrap items-end justify-between gap-8">
          <h2 id="work-title" className="type-display text-display-section">
            <AccentTail>{`${work.title}.`}</AccentTail>
          </h2>
          <p className="max-w-75 text-ui text-muted">{work.intro}</p>
        </div>
        <nav aria-labelledby="work-title" className="mt-14">
          <ul className="flex flex-wrap justify-between gap-4 border-y border-line py-4 font-mono text-label tracking-index">
            {projects.map((project, i) => (
              <li key={project.slug}>
                <Link
                  to={`#project-${project.slug}`}
                  className="text-muted uppercase hover:text-text"
                >
                  <span className="text-accent">{padIndex(i + 1)}</span> {project.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      {projects.map((project, i) => (
        <ProjectBlock
          key={project.slug}
          project={project}
          position={i + 1}
          total={projects.length}
        />
      ))}
    </section>
  );
}
