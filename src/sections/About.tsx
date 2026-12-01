import { Chip } from '@/components/ui/Chip';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { RichTextView } from '@/components/ui/RichTextView';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { profile } from '@/content';
import { useLocale } from '@/i18n/useLocale';
import { cx } from '@/lib/cx';
import type { SectionProps } from '@/config/sections';

const SUBHEADING = 'font-mono text-label-lg tracking-divider text-muted uppercase';
const CORNER = 'pointer-events-none absolute top-0 z-10 size-3.5 border-t-2 border-accent';

/**
 * Static "I build" window: three lines with the first word highlighted in the middle.
 * The vertical slider replaces it in the effects phase. Screen readers get the full list.
 */
function BuildWords({ label, words }: { label: string; words: readonly string[] }) {
  const visible = [words.at(-1), words[0], words[1]];
  return (
    <div className="mt-11 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4.5">
      <span className={SUBHEADING}>{label}</span>
      <p className="sr-only">{words.join(', ')}</p>
      <div
        aria-hidden="true"
        className="relative -ml-3 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_36%,black_64%,transparent)] px-3 type-display text-build"
      >
        {visible.map((word, i) => (
          <div key={i} className={cx('whitespace-nowrap', i === 1 ? 'text-accent' : 'text-text')}>
            {word}
          </div>
        ))}
        <span className="absolute top-[1.2em] left-0 size-2.5 border-t-2 border-l-2 border-accent" />
        <span className="absolute top-[2.4em] right-0 -mt-2.5 size-2.5 border-r-2 border-b-2 border-accent" />
      </div>
    </div>
  );
}

export function About({ id, index }: SectionProps) {
  const { content } = useLocale();
  const { about, sections } = content;

  return (
    <section id={id} aria-labelledby="about-title" className="relative bg-dots">
      <div className="mx-auto w-full max-w-page px-6 pt-6 pb-10">
        <SectionLabel index={index} className="mb-10">
          {sections.about.label}
        </SectionLabel>

        <div className="flex flex-wrap items-start gap-14">
          <div className="min-w-0 flex-[1_1_560px]">
            <h2 id="about-title" className="type-heading text-heading">
              {about.heading}
            </h2>

            <BuildWords label={about.buildLabel} words={about.buildWords} />

            <p className="mt-10 max-w-155 leading-[1.8] text-text">
              <RichTextView value={about.bio} />
            </p>

            <div className="mt-12 mb-9 h-px bg-line" />

            <div className="flex flex-wrap gap-10 font-mono text-label-lg">
              <div className="flex flex-[1_1_260px] flex-col gap-4">
                <h3 className={SUBHEADING}>{about.timelineLabel}</h3>
                <ol className="flex flex-col gap-4">
                  {about.timeline.map((item) => (
                    <li key={item.org} className="flex gap-4">
                      <span className="w-18 flex-none text-accent">{item.period}</span>
                      <span className="flex flex-col gap-0.75">
                        <span className="font-semibold tracking-tag">{item.org}</span>
                        <span className="text-muted">{item.role}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="flex flex-[1_1_220px] flex-col gap-2.5">
                <h3 className={`${SUBHEADING} mb-1.5`}>{about.disciplinesLabel}</h3>
                <ul className="flex flex-col gap-2.5">
                  {about.disciplines.map((discipline) => (
                    <li key={discipline} className="font-semibold tracking-tag uppercase">
                      {discipline}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-9">
              <h3 className={`${SUBHEADING} mb-3.5`}>{about.toolsLabel}</h3>
              <ul className="flex flex-wrap gap-2">
                {profile.tools.map((tool) => (
                  <li key={tool}>
                    <Chip>{tool}</Chip>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="w-full flex-[0_1_460px] sm:min-w-75">
            <div className="mb-2 flex items-end justify-between font-mono">
              <span className="bg-primary px-2.25 py-1.25 text-label font-semibold text-on-primary">
                {about.portraitLabel}
              </span>
              <span className="text-label text-muted">{profile.location}</span>
            </div>
            <div className="relative h-110 overflow-hidden border border-line bg-surface sm:h-135">
              <span aria-hidden="true" className={`${CORNER} left-0 border-l-2`} />
              <span aria-hidden="true" className={`${CORNER} right-0 border-r-2`} />
              {/* Full photo with its studio background. Anchored to the bottom so any crop
                  removes empty background above the head instead of the body. */}
              <ResponsiveImage
                src={profile.portrait.src}
                widths={profile.portrait.widths}
                width={profile.portrait.width}
                height={profile.portrait.height}
                alt={about.portraitAlt}
                sizes="(min-width: 640px) 460px, 100vw"
                className="absolute inset-0 size-full object-cover object-bottom"
              />
            </div>
            <div className="mt-2.5 flex justify-center">
              <span
                aria-hidden="true"
                className="rounded-frame bg-raise px-2 py-0.75 font-mono text-hud text-muted"
              >
                STACK · ORBIT
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
