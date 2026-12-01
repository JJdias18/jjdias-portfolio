import { useRef } from 'react';
import { SLIDE_MS } from './constants';
import { SlideIndicators } from './SlideIndicators';
import { DIAGRAMS } from '@/components/diagrams/registry';
import { TiltPreview } from '@/components/effects/TiltPreview';
import { useCycle } from '@/hooks/useCycle';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { DiagramCopy, DiagramId } from '@/types/content';

interface DiagramPreviewProps {
  diagrams: readonly DiagramId[];
  alts: Readonly<Record<string, string>>;
  labels: DiagramCopy;
  title: string;
}

/** Strip of SVG diagrams, cycling and tilting like the browser preview, without browser chrome. */
export function DiagramPreview({ diagrams, alts, labels, title }: DiagramPreviewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useCycle(diagrams.length, SLIDE_MS, inView && !reducedMotion);

  return (
    <div ref={ref} className="absolute inset-0">
      <TiltPreview
        overlay={<SlideIndicators count={diagrams.length} active={active} onSelect={setActive} />}
      >
        <div className="absolute inset-x-[4%] top-8 bottom-18.5 overflow-hidden">
          <ul
            className="fx-strip fx-animated flex h-full"
            style={{
              width: `${diagrams.length * 100}%`,
              transform: `translateX(-${(active * 100) / diagrams.length}%)`,
            }}
          >
            {diagrams.map((id) => {
              const Diagram = DIAGRAMS[id];
              return (
                <li key={id} className="h-full" style={{ width: `${100 / diagrams.length}%` }}>
                  <Diagram
                    labels={labels}
                    title={title}
                    description={alts[id] ?? ''}
                    className="size-full"
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </TiltPreview>
    </div>
  );
}
