import { useRef, type ReactNode } from 'react';
import { usePointerTilt } from '@/hooks/usePointerTilt';
import { useIsTouch, useReducedMotion } from '@/hooks/useReducedMotion';

interface TiltPreviewProps {
  /** Content that tilts towards the cursor. */
  children: ReactNode;
  /** Content that stays flat on top (e.g. slide indicators). */
  overlay?: ReactNode;
}

/**
 * Pointer area covering the preview frame. Its children tilt in 3D towards the mouse (up to
 * ~16° on Y and ~11° on X, scale 1.03) and ease back on leave. Disabled on touch screens and
 * with reduced motion; `data-tilt` exposes the state for tests and styling.
 */
export function TiltPreview({ children, overlay }: TiltPreviewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const isTouch = useIsTouch();
  const enabled = !reducedMotion && !isTouch;
  usePointerTilt(ref, { enabled });

  return (
    <div ref={ref} data-tilt={enabled ? 'on' : 'off'} className="fx-tilt-area">
      <div className="fx-tilt">{children}</div>
      {overlay}
    </div>
  );
}
