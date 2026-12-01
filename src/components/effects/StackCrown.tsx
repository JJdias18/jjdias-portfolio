import type { CSSProperties } from 'react';
import type { SimpleIcon } from 'simple-icons';
import { padIndex } from '@/lib/format';

export interface CrownItem {
  icon: SimpleIcon;
  label: string;
}

interface StackCrownProps {
  items: readonly CrownItem[];
  label: string;
}

/**
 * Ring of technology cards orbiting the portrait at head height. It must be rendered inside the
 * same preserve-3d context as the portrait cutout: cards in front of the person cover the photo,
 * cards behind are hidden by the cutout but still visible against the wall. Each card
 * counter-rotates so it always faces the viewer. One turn every ~22s (CSS), static with reduced
 * motion, smaller on touch screens (see effects.css).
 */
export function StackCrown({ items, label }: StackCrownProps) {
  return (
    <div className="fx-crown">
      <ul aria-label={label} className="fx-crown-ring">
        {items.map((item, index) => (
          <li
            key={item.icon.slug}
            className="fx-crown-slot"
            style={{ '--slot-angle': `${(index * 360) / items.length}deg` } as CSSProperties}
          >
            <div className="fx-crown-card flex flex-col justify-between rounded-tag border border-line bg-raise p-1.5 shadow-card">
              <span aria-hidden="true" className="font-mono text-micro text-muted">
                FIG.{padIndex(index + 1)}
              </span>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="mx-auto size-6 fill-accent">
                <path d={item.icon.path} />
              </svg>
              <span className="truncate text-center font-mono text-micro text-text">
                {item.label}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
