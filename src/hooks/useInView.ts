import { useEffect, useState, type RefObject } from 'react';

interface InViewOptions {
  /** Stop observing after the first time the element enters the viewport. */
  once?: boolean;
  rootMargin?: string;
}

/**
 * Whether an element is in the viewport, via IntersectionObserver. State changes only when the
 * element enters or leaves, so it is safe to use for pausing animations.
 */
export function useInView<T extends Element>(
  ref: RefObject<T | null>,
  { once = false, rootMargin = '0px' }: InViewOptions = {},
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (once) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
          }
          return;
        }
        setInView(entry.isIntersecting);
      },
      { rootMargin },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [ref, once, rootMargin]);

  return inView;
}
