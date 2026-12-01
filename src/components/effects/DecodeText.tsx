import { useEffect, useLayoutEffect, useRef } from 'react';
import { useInView } from '@/hooks/useInView';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { scrambleText } from '@/lib/scramble';

const DURATION_MS = 1000;
/** Random characters change every ~45ms rather than every frame, so the effect reads calmly. */
const TICK_MS = 45;

/**
 * Small label that resolves from random characters, left to right in about a second, the first
 * time it enters the viewport. Use only for section labels. The visible text is written
 * through a ref (no re-render per frame); assistive technology always reads the real text.
 */
export function DecodeText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const textRef = useRef(text);
  const runningRef = useRef(false);
  const inView = useInView(ref, { once: true });
  const reducedMotion = useReducedMotion();

  // Keep the visible text in sync (initial render, language switch) unless an animation owns it.
  useLayoutEffect(() => {
    textRef.current = text;
    if (ref.current && !runningRef.current) ref.current.textContent = text;
  }, [text]);

  useEffect(() => {
    const element = ref.current;
    if (!element || !inView || reducedMotion) return;

    runningRef.current = true;
    const start = performance.now();
    let lastTick = 0;
    let frame = requestAnimationFrame(function step(now) {
      const progress = (now - start) / DURATION_MS;
      if (progress >= 1) {
        runningRef.current = false;
        element.textContent = textRef.current;
        return;
      }
      if (now - lastTick >= TICK_MS) {
        lastTick = now;
        element.textContent = scrambleText(textRef.current, progress);
      }
      frame = requestAnimationFrame(step);
    });

    return () => {
      cancelAnimationFrame(frame);
      runningRef.current = false;
      element.textContent = textRef.current;
    };
  }, [inView, reducedMotion]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true" />
    </>
  );
}
