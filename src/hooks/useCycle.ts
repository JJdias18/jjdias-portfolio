import { useEffect, useState } from 'react';

/**
 * Index that advances every `intervalMs` while `running`, wrapping at `count`. Re-renders once
 * per step (every few seconds), not per frame. The setter lets users pick a step directly.
 */
export function useCycle(count: number, intervalMs: number, running: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!running || count < 2) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, intervalMs);
    return () => {
      window.clearInterval(id);
    };
  }, [count, intervalMs, running]);

  return [index, setIndex] as const;
}
