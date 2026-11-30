import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

interface StatusPillProps {
  children: ReactNode;
  className?: string;
}

/** Rounded status badge with a glowing neon dot, e.g. "OPEN TO OPPORTUNITIES". */
export function StatusPill({ children, className }: StatusPillProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-2.5 rounded-full border border-line bg-surface px-3 py-1.75 font-mono text-label tracking-hud text-muted uppercase',
        className,
      )}
    >
      <span aria-hidden="true" className="size-2 rounded-full bg-neon shadow-neon-dot" />
      {children}
    </span>
  );
}
