import { useLocale } from '@/i18n/useLocale';
import { cx } from '@/lib/cx';
import { fillTemplate } from '@/lib/format';

interface SlideIndicatorsProps {
  count: number;
  active: number;
  onSelect: (index: number) => void;
}

/**
 * Bars under a preview showing which slide is visible. They are also buttons, so keyboard users
 * and anyone with reduced motion (where slides do not auto-advance) can see every image.
 */
export function SlideIndicators({ count, active, onSelect }: SlideIndicatorsProps) {
  const { content } = useLocale();
  if (count < 2) return null;

  return (
    <div className="absolute inset-x-0 bottom-9.5 z-10 flex justify-center gap-0.5">
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          aria-label={fillTemplate(content.work.slideLabel, { current: index + 1, total: count })}
          aria-current={index === active}
          onClick={() => {
            onSelect(index);
          }}
          className="p-1.5"
        >
          <span
            className={cx(
              'block h-0.75 w-5.5 rounded-mark',
              index === active ? 'bg-accent' : 'bg-line',
            )}
          />
        </button>
      ))}
    </div>
  );
}
