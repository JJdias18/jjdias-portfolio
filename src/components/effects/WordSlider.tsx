import { useEffect, useRef, useState } from 'react';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cx } from '@/lib/cx';

const STEP_MS = 2600;
const LINE_EM = 1.2;

interface WordSliderProps {
  words: readonly string[];
  className?: string;
}

/**
 * Three-line window over a vertical list of words that slides up every 2.6s. The list is
 * rendered three times; when the window reaches the third copy it jumps back one copy with the
 * transition off, which looks identical, so the loop never visibly rewinds. The middle line is
 * the active word. Screen readers get the plain list once. Static with reduced motion and paused
 * off screen.
 */
export function WordSlider({ words, className }: WordSliderProps) {
  const count = words.length;
  const list = [...words, ...words, ...words];
  const [position, setPosition] = useState(count);
  const [snapping, setSnapping] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!inView || reducedMotion || count < 2) return;
    const id = window.setInterval(() => {
      setSnapping(false);
      setPosition((current) => current + 1);
    }, STEP_MS);
    return () => {
      window.clearInterval(id);
    };
  }, [inView, reducedMotion, count]);

  const handleTransitionEnd = () => {
    if (position >= count * 2) {
      setSnapping(true);
      setPosition(position - count);
    }
  };

  return (
    <div className={className}>
      <p className="sr-only">{words.join(', ')}</p>
      <div
        ref={ref}
        aria-hidden="true"
        className="relative -ml-3 h-[3.6em] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_36%,black_64%,transparent)] px-3 type-display text-build"
      >
        <div
          data-snap={snapping}
          className="fx-words fx-animated"
          style={{ transform: `translateY(-${((position - 1) * LINE_EM).toFixed(1)}em)` }}
          onTransitionEnd={handleTransitionEnd}
        >
          {list.map((word, index) => (
            <div
              key={index}
              className={cx(
                'h-[1.2em] whitespace-nowrap',
                index === position ? 'text-accent' : 'text-text',
              )}
            >
              {word}
            </div>
          ))}
        </div>
        <span className="absolute top-[1.2em] left-0 size-2.5 border-t-2 border-l-2 border-accent" />
        <span className="absolute top-[2.4em] right-0 -mt-2.5 size-2.5 border-r-2 border-b-2 border-accent" />
      </div>
    </div>
  );
}
