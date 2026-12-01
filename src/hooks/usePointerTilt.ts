import { useEffect, type RefObject } from 'react';

interface TiltOptions {
  enabled: boolean;
  /** Maximum rotation around the Y axis (left/right), in degrees. */
  maxY?: number;
  /** Maximum rotation around the X axis (up/down), in degrees. */
  maxX?: number;
  /** Scale while the pointer is over the element. */
  scale?: number;
}

/**
 * Tilts an element towards a mouse pointer by writing CSS variables (--tilt-ry, --tilt-rx,
 * --tilt-scale) on it. Updates are batched with requestAnimationFrame and never touch React
 * state, so moving the mouse does not re-render anything. Touch and pen input are ignored.
 */
export function usePointerTilt<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { enabled, maxY = 16, maxX = 11, scale = 1.03 }: TiltOptions,
): void {
  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;

    let frame = 0;
    let x = 0;
    let y = 0;

    const apply = () => {
      frame = 0;
      // x and y are in [-0.5, 0.5]; doubled so the edges reach the maximum angle.
      element.style.setProperty('--tilt-ry', `${(x * 2 * maxY).toFixed(2)}deg`);
      element.style.setProperty('--tilt-rx', `${(-y * 2 * maxX).toFixed(2)}deg`);
      element.style.setProperty('--tilt-scale', String(scale));
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const rect = element.getBoundingClientRect();
      x = (event.clientX - rect.left) / rect.width - 0.5;
      y = (event.clientY - rect.top) / rect.height - 0.5;
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      element.style.setProperty('--tilt-ry', '0deg');
      element.style.setProperty('--tilt-rx', '0deg');
      element.style.setProperty('--tilt-scale', '1');
    };

    element.addEventListener('pointermove', onMove);
    element.addEventListener('pointerleave', reset);
    return () => {
      element.removeEventListener('pointermove', onMove);
      element.removeEventListener('pointerleave', reset);
      reset();
    };
  }, [ref, enabled, maxY, maxX, scale]);
}
