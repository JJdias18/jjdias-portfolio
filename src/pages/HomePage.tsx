import { Fragment } from 'react';
import { NeonDivider } from '@/components/effects/NeonDivider';
import { PerspectiveGrid } from '@/components/effects/PerspectiveGrid';
import { SECTIONS } from '@/config/sections';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useLocale } from '@/i18n/useLocale';

/**
 * Renders the sections from the config with a neon divider before each one. The hero and
 * the first divider share a container so the hero's perspective grid can meet that line.
 */
export function HomePage() {
  const { content } = useLocale();
  useDocumentMeta({ title: content.meta.title, description: content.meta.description, path: '/' });

  const dividerBefore = (index: number) => {
    const section = SECTIONS[index];
    if (!section || index === 0) return null;
    const copy = content.sections[section.id];
    return (
      <NeonDivider
        from={index - 1}
        to={index}
        label={copy.label}
        hint={copy.dividerHint}
        direction={index % 2 === 1 ? 'down' : 'up'}
      />
    );
  };

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      {SECTIONS.map(({ id, Component }, index) => {
        if (index === 0) {
          return (
            <div key={id} className="relative">
              <PerspectiveGrid />
              <Component id={id} index={index} />
              {dividerBefore(1)}
            </div>
          );
        }
        return (
          <Fragment key={id}>
            {index > 1 && dividerBefore(index)}
            <Component id={id} index={index} />
          </Fragment>
        );
      })}
    </main>
  );
}
