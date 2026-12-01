import { useRef } from 'react';
import { useInView } from '@/hooks/useInView';
import { cx } from '@/lib/cx';
import { padIndex } from '@/lib/format';

export type DividerDirection = 'down' | 'up';

interface NeonDividerProps {
  /** Index of the section above and below, e.g. 0 → 1. */
  from: number;
  to: number;
  /** Name of the section it leads to, e.g. "Selected work". */
  label: string;
  /** Corner hint, e.g. "Scroll ↘". */
  hint: string;
  /** "down" tilts the line -6° (rises to the right), "up" tilts it +6°. Alternate per section. */
  direction: DividerDirection;
  className?: string;
}

/**
 * Decorative band between sections: a red neon line at ±6° (shallower on wide screens, so it
 * always runs from edge to edge) with a light pulse running along it
 * every 3.4s, a dim white companion line 16px away, and HUD labels in opposite corners saying
 * where you come from and where you go. The pulse pauses off screen and is hidden with
 * reduced motion.
 */
export function NeonDivider({ from, to, label, hint, direction, className }: NeonDividerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const isDown = direction === 'down';
  const corner = 'absolute font-mono text-hud tracking-divider text-muted uppercase';

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-direction={direction}
      data-fx-paused={!inView}
      className={cx('fx-divider fx-animated relative h-50 overflow-hidden', className)}
    >
      {/* Both lines share one rotated frame, so they stay exactly parallel. The frame's tilt and
          length come from effects.css, so the line always runs from edge to edge. */}
      <div className="fx-divider-line">
        <div className="absolute inset-0 bg-neon opacity-90 shadow-neon" />
        <span className="fx-neon-pulse" />
        <div
          className={cx(
            'absolute inset-x-0 h-px bg-secondary opacity-50 shadow-dim',
            isDown ? 'top-4' : '-top-4',
          )}
        />
      </div>

      <span className={cx(corner, 'top-7', isDown ? 'left-6' : 'right-6')}>
        {padIndex(from)} → {padIndex(to)} / {label}
      </span>
      <span className={cx(corner, 'bottom-7', isDown ? 'right-6' : 'left-6')}>{hint}</span>
    </div>
  );
}
