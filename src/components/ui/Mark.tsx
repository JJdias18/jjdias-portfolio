import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

interface MarkProps {
  children: ReactNode;
  className?: string;
}

/** Highlights a key phrase with the primary colour. */
export function Mark({ children, className }: MarkProps) {
  return (
    <mark className={cx('rounded-mark bg-primary px-1 text-on-primary', className)}>
      {children}
    </mark>
  );
}
