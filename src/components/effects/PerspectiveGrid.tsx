import { useRef } from 'react';
import { useInView } from '@/hooks/useInView';
import { useIsTouch } from '@/hooks/useReducedMotion';

/**
 * Neon floor in perspective behind the hero. It must share a positioned container with the
 * first NeonDivider: its front edge sits on that divider's line, with the same -6° tilt, and the
 * lines drift away from it towards a horizon behind the name. Static with reduced motion and on
 * touch screens; paused off screen.
 */
export function PerspectiveGrid() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const isTouch = useIsTouch();

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-testid="perspective-grid"
      data-fx-paused={!inView}
      data-touch={isTouch}
      className="fx-grid fx-animated"
    >
      <div className="fx-grid-floor">
        <div className="fx-grid-lines" />
      </div>
    </div>
  );
}
