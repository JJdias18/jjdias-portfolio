import { cx } from '@/lib/cx';

/** Decorative bars under a preview showing which slide is visible. */
export function SlideIndicators({ count, active }: { count: number; active: number }) {
  if (count < 2) return null;
  return (
    <div aria-hidden="true" className="absolute inset-x-0 bottom-11 flex justify-center gap-2">
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={cx('h-0.75 w-5.5 rounded-mark', index === active ? 'bg-accent' : 'bg-line')}
        />
      ))}
    </div>
  );
}
