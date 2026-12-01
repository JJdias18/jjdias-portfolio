import { useRef } from 'react';
import { DecodeText } from '@/components/effects/DecodeText';
import { StackCrown } from '@/components/effects/StackCrown';
import { WordSlider } from '@/components/effects/WordSlider';
import { Chip } from '@/components/ui/Chip';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { RichTextView } from '@/components/ui/RichTextView';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { profile } from '@/content';
import { useInView } from '@/hooks/useInView';
import { useIsTouch } from '@/hooks/useReducedMotion';
import { useLocale } from '@/i18n/useLocale';
import type { SectionProps } from '@/config/sections';

const SUBHEADING = 'font-mono text-label-lg tracking-divider text-muted uppercase';
const CORNER = 'pointer-events-none absolute top-0 z-10 size-3.5 border-t-2 border-accent';
const PORTRAIT_SIZES = '(min-width: 640px) 460px, 100vw';
const PORTRAIT_FIT = 'absolute inset-0 size-full object-cover object-bottom';

/**
 * Portrait with the stack crown, in layers:
 *   1. the full photo with its studio background (flat, at the back);
 *   2. a preserve-3d context holding the cutout of the person (same canvas, so it overlays the
 *      photo exactly) and the ring of cards.
 * Inside the 3D context the browser depth-sorts the cards against the cutout: cards in front of
 * the person cover it, cards behind are hidden by the person but still show against the wall.
 * Both images are bottom-anchored, so a crop removes background above the head, not the body.
 */
function PortraitStage() {
  const { content } = useLocale();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const isTouch = useIsTouch();
  const { portrait } = profile;

  return (
    <div
      ref={ref}
      data-fx-paused={!inView}
      data-touch={isTouch}
      className="fx-stage fx-animated relative h-110 overflow-hidden border border-line bg-surface sm:h-135"
    >
      <span aria-hidden="true" className={`${CORNER} left-0 border-l-2`} />
      <span aria-hidden="true" className={`${CORNER} right-0 border-r-2`} />
      <ResponsiveImage
        src={portrait.src}
        widths={portrait.widths}
        width={portrait.width}
        height={portrait.height}
        alt={content.about.portraitAlt}
        sizes={PORTRAIT_SIZES}
        className={PORTRAIT_FIT}
      />
      <div className="fx-stage-3d">
        <ResponsiveImage
          src={portrait.cutoutSrc}
          widths={portrait.widths}
          width={portrait.width}
          height={portrait.height}
          alt=""
          sizes={PORTRAIT_SIZES}
          className={PORTRAIT_FIT}
        />
        <StackCrown items={profile.crown} label={content.about.toolsLabel} />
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
          <DecodeText text={sections.about.label} />
        </SectionLabel>

        <div className="flex flex-wrap items-start gap-14">
          <div className="min-w-0 flex-[1_1_560px]">
            <h2 id="about-title" className="type-heading text-heading">
              {about.heading}
            </h2>

            <div className="mt-11 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4.5">
              <span className={SUBHEADING}>{about.buildLabel}</span>
              <WordSlider words={about.buildWords} />
            </div>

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
            <PortraitStage />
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
