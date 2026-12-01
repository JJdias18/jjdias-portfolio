import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

interface BrowserFrameProps {
  url: string;
  children: ReactNode;
  className?: string;
}

/** Browser window chrome (three dots and a URL bar) around a screenshot. */
export function BrowserFrame({ url, children, className }: BrowserFrameProps) {
  return (
    <div
      className={cx(
        'flex flex-col overflow-hidden rounded-window border border-line bg-bg shadow-window',
        className,
      )}
    >
      <div className="flex h-8.5 flex-none items-center gap-1.75 border-b border-line bg-raise px-3.5">
        {[0, 1, 2].map((dot) => (
          <span key={dot} aria-hidden="true" className="size-2.25 rounded-full bg-line" />
        ))}
        <span className="mx-auto truncate rounded-tag bg-bg px-3.5 py-1 font-mono text-hud text-muted">
          {url}
        </span>
      </div>
      <div className="relative flex-1 overflow-hidden">{children}</div>
    </div>
  );
}
