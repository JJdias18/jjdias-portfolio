import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

interface ChipProps {
  children: ReactNode;
  /** Dashed, muted style for placeholders such as "more tools". */
  muted?: boolean;
  className?: string;
}

/** Small mono tag used for tools and stack items. */
export function Chip({ children, muted = false, className }: ChipProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-chip border px-2.75 py-1.75 font-mono text-label tracking-index uppercase',
        muted ? 'border-dashed border-line text-muted' : 'border-line bg-surface font-semibold',
        className,
      )}
    >
      {children}
    </span>
  );
}
