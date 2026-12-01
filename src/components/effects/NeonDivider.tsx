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
 * Decorative band between sections: a red neon line at ±6° with a dim white companion
 * line 16px away, and HUD labels in opposite corners saying where you come from and go.
 */
export function NeonDivider({ from, to, label, hint, direction, className }: NeonDividerProps) {
  const isDown = direction === 'down';
  const corner = 'absolute font-mono text-hud tracking-divider text-muted uppercase';

  return (
    <div
      aria-hidden="true"
      data-direction={direction}
      className={cx('relative h-50 overflow-hidden', className)}
    >
      {/* Both lines share one rotated frame, so they stay exactly parallel. */}
      <div
        className={cx(
          'absolute top-1/2 right-[-10%] left-[-10%] h-0.5',
          isDown ? '-rotate-6' : 'rotate-6',
        )}
      >
        <div className="absolute inset-0 bg-neon opacity-90 shadow-neon" />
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
