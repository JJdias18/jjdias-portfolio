import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { padIndex } from '@/lib/format';

interface SectionLabelProps {
  /** Section number, rendered zero-padded ("01"). */
  index: number;
  children: ReactNode;
  className?: string;
}

/** Boxed section number followed by a mono uppercase name: [01] SELECTED WORK. */
export function SectionLabel({ index, children, className }: SectionLabelProps) {
  return (
    <div className={cx('flex items-center gap-3', className)}>
      <span className="rounded-tag border border-line px-2 py-1 font-mono text-label-lg text-accent">
        {padIndex(index)}
      </span>
      <span className="type-label text-label-lg whitespace-pre text-text">{children}</span>
    </div>
  );
}
