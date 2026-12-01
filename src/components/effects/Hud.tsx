import { useEffect, useRef } from 'react';
import { SECTIONS } from '@/config/sections';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useLocale } from '@/i18n/useLocale';
import { formatSessionClock, padIndex } from '@/lib/format';

const SECTION_IDS = SECTIONS.map((section) => section.id);

/**
 * Sticky bar at the bottom of every page: a session clock, the active section with a neon scroll
 * progress bar, and the location. The clock and the bar are written through refs, so neither
 * re-renders React; only a section change does. Purely decorative, hidden from assistive
 * technology (the clock would otherwise be announced every second).
 */
export function Hud() {
  const { content } = useLocale();
  const active = useActiveSection(SECTION_IDS);
  const clockRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  useScrollProgress(barRef);

  useEffect(() => {
    const clock = clockRef.current;
    if (!clock) return;
    const start = Date.now();
    const tick = () => {
      clock.textContent = formatSessionClock(Date.now() - start);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearInterval(id);
    };
  }, []);

  const index = SECTIONS.findIndex((section) => section.id === active);
  const section = SECTIONS[index];
  const label = section
    ? `${padIndex(index)} / ${padIndex(SECTIONS.length - 1)} · ${content.sections[section.id].hud}`
    : '';

  return (
    <div
      aria-hidden="true"
      data-testid="hud"
      className="sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-line bg-hud-bg px-6 py-2.5 font-mono text-hud tracking-hud text-muted uppercase backdrop-blur-sm"
    >
      <span>
        <span className="text-accent">●</span> <span ref={clockRef} />
      </span>
      <span className="flex flex-[0_1_420px] items-center gap-3">
        <span data-testid="hud-section" className="whitespace-nowrap text-text">
          {label}
        </span>
        <span className="relative h-0.5 min-w-15 flex-1 overflow-hidden bg-line">
          <span ref={barRef} className="fx-hud-bar absolute inset-0 bg-neon shadow-neon-soft" />
        </span>
      </span>
      <span className="hidden sm:inline">{content.hud.location}</span>
    </div>
  );
}
