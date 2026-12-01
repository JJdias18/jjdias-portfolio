import { useEffect, type RefObject } from 'react';

/** Fraction of the page scrolled, from 0 at the top to 1 at the bottom. */
export function scrollFraction(): number {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}

/**
 * Writes the page scroll progress as --progress (0–1) on an element, at most once per frame.
 * Pair it with `transform: scaleX(var(--progress))` so the bar never triggers layout.
 */
export function useScrollProgress<T extends HTMLElement>(ref: RefObject<T | null>): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      element.style.setProperty('--progress', scrollFraction().toFixed(4));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ref]);
}
