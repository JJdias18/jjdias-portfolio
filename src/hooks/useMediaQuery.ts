import { useCallback, useSyncExternalStore } from 'react';

/** Subscribes to a CSS media query. Returns false where matchMedia is unavailable. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => {
        list.removeEventListener('change', onChange);
      };
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
/** Touch-first devices: no hover and a coarse pointer. */
export const TOUCH_QUERY = '(hover: none) and (pointer: coarse)';

/** True when the user asked the OS to minimise motion. */
export function useReducedMotion(): boolean {
  return useMediaQuery(REDUCED_MOTION_QUERY);
}

/** True on touch-first devices, where hover effects such as tilt make no sense. */
export function useIsTouch(): boolean {
  return useMediaQuery(TOUCH_QUERY);
}
