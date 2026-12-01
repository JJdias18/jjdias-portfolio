import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';

/**
 * Id of the section that crosses the middle of the viewport, via IntersectionObserver with a
 * zero-height root band at 50%. While the band sits on a divider between sections, the last
 * active section is kept. Returns null on pages without these sections.
 */
export function useActiveSection(ids: readonly string[]): string | null {
  const { pathname } = useLocation();
  // Remember which page the value came from, so a stale id never leaks to another route.
  const [active, setActive] = useState<{ id: string; pathname: string } | null>(null);
  const key = ids.join(',');

  useEffect(() => {
    const elements = key
      .split(',')
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (hit) setActive({ id: hit.target.id, pathname });
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    for (const element of elements) observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [key, pathname]);

  return active?.pathname === pathname ? active.id : null;
}
