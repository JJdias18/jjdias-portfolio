import { useEffect, useLayoutEffect, useRef } from 'react';
import { NavigationType, useLocation, useNavigationType } from 'react-router';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/** Scroll position per history entry, kept in memory for back/forward navigation. */
const positions = new Map<string, number>();

/**
 * Scroll and focus behaviour for client-side navigation:
 * - links to an anchor (`/#work`, `#project-upark`) scroll smoothly to it (instantly with
 *   reduced motion);
 * - a new page starts at the top, instantly, and moves focus to its <main> so screen readers
 *   announce the new content;
 * - back/forward restores the previous position of that history entry.
 */
export function ScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const reducedMotion = useReducedMotion();
  const previousPath = useRef<string | null>(null);
  // History entry that scroll events belong to. It only moves to the new entry after the
  // navigation has scrolled, so the async scroll events of that jump (and of the DOM swap)
  // are recorded for the new page instead of overwriting the old page's position.
  const entryKey = useRef(location.key);

  useEffect(() => {
    // This component owns scroll restoration; the browser's would fight it.
    window.history.scrollRestoration = 'manual';
    const onScroll = () => {
      positions.set(entryKey.current, window.scrollY);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useLayoutEffect(() => {
    const isFirstRender = previousPath.current === null;
    const pathChanged = previousPath.current !== location.pathname;
    previousPath.current = location.pathname;
    entryKey.current = location.key;

    if (navigationType === NavigationType.Pop && !isFirstRender) {
      window.scrollTo({ top: positions.get(location.key) ?? 0, behavior: 'instant' });
      return;
    }

    if (location.hash) {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) {
        target.scrollIntoView({ behavior: isFirstRender || reducedMotion ? 'instant' : 'smooth' });
        return;
      }
    }

    if (pathChanged && !isFirstRender) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.getElementById('main')?.focus({ preventScroll: true });
    }
  }, [location, navigationType, reducedMotion]);

  return null;
}
