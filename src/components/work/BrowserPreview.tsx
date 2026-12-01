import { useRef } from 'react';
import { BrowserFrame } from './BrowserFrame';
import { SLIDE_MS } from './constants';
import { SlideIndicators } from './SlideIndicators';
import { TiltPreview } from '@/components/effects/TiltPreview';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { useCycle } from '@/hooks/useCycle';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { ScreenAsset } from '@/types/content';

interface BrowserPreviewProps {
  url: string;
  screens: readonly ScreenAsset[];
  alts: Readonly<Record<string, string>>;
}

/** The preview column is roughly 2/3 of the 75rem container; the window is 86% of it. */
const SCREEN_SIZES = '(min-width: 1024px) 680px, 90vw';

/**
 * Browser window with a URL bar showing real screenshots. They slide horizontally every 2.6s
 * while on screen (not with reduced motion), and the window tilts towards the cursor.
 */
export function BrowserPreview({ url, screens, alts }: BrowserPreviewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useCycle(screens.length, SLIDE_MS, inView && !reducedMotion);

  return (
    <div ref={ref} className="absolute inset-0">
      <TiltPreview
        overlay={<SlideIndicators count={screens.length} active={active} onSelect={setActive} />}
      >
        <div className="absolute inset-x-[7%] top-11.5 bottom-18.5">
          <BrowserFrame url={url} className="h-full">
            {screens.length === 0 ? (
              <p className="absolute inset-0 grid place-items-center font-mono text-label text-muted">
                {url}
              </p>
            ) : (
              <ul
                className="fx-strip fx-animated flex h-full"
                style={{
                  width: `${screens.length * 100}%`,
                  transform: `translateX(-${(active * 100) / screens.length}%)`,
                }}
              >
                {screens.map((screen) => (
                  <li
                    key={screen.id}
                    className="h-full"
                    style={{ width: `${100 / screens.length}%` }}
                  >
                    <ResponsiveImage
                      src={screen.src}
                      widths={screen.widths}
                      width={screen.width}
                      height={screen.height}
                      alt={alts[screen.id] ?? ''}
                      sizes={SCREEN_SIZES}
                      className="size-full object-cover object-top"
                    />
                  </li>
                ))}
              </ul>
            )}
          </BrowserFrame>
        </div>
      </TiltPreview>
    </div>
  );
}
