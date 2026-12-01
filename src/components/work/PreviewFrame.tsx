import type { ReactNode } from 'react';

interface PreviewFrameProps {
  /** Label above the frame, e.g. "Fig. 01 · Brújula Vocacional". */
  figure: string;
  /** Caption inside the frame, bottom left. */
  caption: string;
  /** Size tag under the frame, e.g. "1440 × 900". */
  dims: string;
  children: ReactNode;
}

const CORNER = 'pointer-events-none absolute z-10 size-3.5 border-accent';

/** Technical-drawing frame around a project preview: accent corners, figure label, caption. */
export function PreviewFrame({ figure, caption, dims, children }: PreviewFrameProps) {
  return (
    <figure className="relative">
      <p className="absolute -top-5.5 left-0 font-mono text-hud tracking-index text-muted uppercase">
        {figure}
      </p>
      <div className="relative">
        <span aria-hidden="true" className={`${CORNER} -top-px -left-px border-t-2 border-l-2`} />
        <span aria-hidden="true" className={`${CORNER} -top-px -right-px border-t-2 border-r-2`} />
        <span
          aria-hidden="true"
          className={`${CORNER} -bottom-px -left-px border-b-2 border-l-2`}
        />
        <span
          aria-hidden="true"
          className={`${CORNER} -right-px -bottom-px border-r-2 border-b-2`}
        />
        <div className="relative aspect-[4/3] overflow-hidden rounded-frame border border-line bg-surface bg-dots sm:aspect-[16/11] lg:aspect-auto lg:h-125">
          {children}
          <figcaption className="absolute bottom-3 left-3.5 font-mono text-hud text-muted">
            {caption}
          </figcaption>
        </div>
      </div>
      <div className="mt-2.5 flex justify-center">
        <span className="rounded-frame bg-raise px-2 py-0.75 font-mono text-hud text-muted">
          {dims}
        </span>
      </div>
    </figure>
  );
}
