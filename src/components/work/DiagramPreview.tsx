import { DIAGRAMS } from '@/components/diagrams/registry';
import { SlideIndicators } from './SlideIndicators';
import type { DiagramCopy, DiagramId } from '@/types/content';

interface DiagramPreviewProps {
  diagrams: readonly DiagramId[];
  alts: Readonly<Record<string, string>>;
  labels: DiagramCopy;
  title: string;
  active?: number;
}

/** Strip of SVG diagrams, framed like the browser preview but without the browser chrome. */
export function DiagramPreview({ diagrams, alts, labels, title, active = 0 }: DiagramPreviewProps) {
  return (
    <>
      <div className="absolute inset-x-[4%] top-8 bottom-18.5 overflow-hidden">
        <ul
          className="flex h-full"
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
      <SlideIndicators count={diagrams.length} active={active} />
    </>
  );
}
