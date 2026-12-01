import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Mark } from '@/components/ui/Mark';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { StatusPill } from '@/components/ui/StatusPill';
import { cx } from '@/lib/cx';

/**
 * Development-only reference of the design system (palette, type, components).
 * Registered only when import.meta.env.DEV is true, so it never ships to production.
 */

const SWATCHES = [
  { token: 'bg', use: 'Page background' },
  { token: 'surface', use: 'Cards, previews' },
  { token: 'raise', use: 'Bars, tags' },
  { token: 'line', use: 'Borders, dividers' },
  { token: 'text', use: 'Titles, body' },
  { token: 'muted', use: 'Secondary text' },
  { token: 'primary', use: 'Buttons, highlights' },
  { token: 'neon', use: 'Neon lines, glows' },
  { token: 'accent', use: 'Small red text' },
  { token: 'secondary', use: 'Dim line under neon' },
] as const;

// Utility classes, not var(--radius-*): `@theme inline` inlines theme values into the
// utilities instead of emitting them as CSS variables.
const RADII = [
  { token: 'control', className: 'rounded-control', use: 'Buttons, inputs' },
  { token: 'card', className: 'rounded-card', use: 'Cards, form' },
  { token: 'frame', className: 'rounded-frame', use: 'Preview frames' },
  { token: 'chip', className: 'rounded-chip', use: 'Chips' },
] as const;

type SwatchToken = (typeof SWATCHES)[number]['token'];

/** Reads the resolved colour of every palette token from the active theme. */
function readPalette(): Record<SwatchToken, string> {
  const styles = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    SWATCHES.map(({ token }) => [token, styles.getPropertyValue(`--theme-${token}`).trim()]),
  ) as Record<SwatchToken, string>;
}

function Section({
  index,
  title,
  children,
}: {
  index: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-6 border-t border-line pt-10">
      <SectionLabel index={index}>{title}</SectionLabel>
      {children}
    </section>
  );
}

export function StyleguidePage() {
  const [palette] = useState(readPalette);

  return (
    <main className="mx-auto flex max-w-page flex-col gap-14 px-6 py-16">
      <header className="flex flex-col gap-4">
        <span className="type-label text-label text-accent">Visual direction · dev only</span>
        <h1 className="type-display text-display-project">
          joaquindias.com<span className="text-accent">.</span>
        </h1>
        <p className="max-w-xl text-muted">
          Near-black canvas, one deep red, white kept for the dim companion lines. Every value on
          this page comes from the tokens in <code className="font-mono">src/styles/theme.css</code>
          .
        </p>
      </header>

      <Section index={1} title="Palette · crimson">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {SWATCHES.map(({ token, use }) => (
            <li key={token} className="flex flex-col gap-2">
              <span
                className="h-22 rounded-control border border-line"
                style={{ backgroundColor: `var(--theme-${token})` }}
              />
              <span className="font-mono text-label text-text">{token}</span>
              <span className="font-mono text-label text-muted uppercase">{palette[token]}</span>
              <span className="text-label text-muted">{use}</span>
            </li>
          ))}
        </ul>
        <p className="max-w-3xl font-mono text-label text-muted">
          Primary is too dark for small text on black, so it fills buttons, highlights and glows;
          small red text uses accent (6.5:1). White only appears as the dim neon line.
        </p>
      </Section>

      <Section index={2} title="Typography · archivo">
        <div className="flex flex-col gap-6">
          <div>
            <p className="mb-2 type-label text-label text-muted">Display · Archivo 800 · 125%</p>
            <p className="type-display text-display-section">
              Selected work<span className="text-accent">.</span>
            </p>
          </div>
          <div>
            <p className="mb-2 type-label text-label text-muted">Heading · Archivo 600</p>
            <p className="type-heading text-heading">
              Have a role or a project in mind<span className="text-accent">?</span>
            </p>
          </div>
          <div>
            <p className="mb-2 type-label text-label text-muted">Body · Archivo 400 · 17/1.7</p>
            <p className="max-w-xl text-body text-muted">
              A developer from Costa Rica who builds software with an operations mindset. Good
              systems are what keep a team moving.
            </p>
          </div>
          <div>
            <p className="mb-2 type-label text-label text-muted">Label · IBM Plex Mono</p>
            <p className="type-label text-label-lg">01 / 04 · Work</p>
            <p className="mt-2 font-mono text-lead text-accent">software developer · costa rica</p>
          </div>
        </div>
      </Section>

      <Section index={3} title="Components">
        <div className="flex flex-wrap items-center gap-3">
          <Button>View projects</Button>
          <Button variant="secondary" trailing="→">
            View case
          </Button>
          <Button variant="ghost" trailing="↗">
            Live site
          </Button>
          <Button variant="accent" size="sm" className="font-mono tracking-hud">
            CONTACT
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <SectionLabel index={1}>Selected work</SectionLabel>
          <StatusPill>Open to opportunities</StatusPill>
        </div>
        <div className="flex flex-wrap gap-2">
          {['Python', 'JavaScript', 'TypeScript', 'React', 'Tailwind'].map((tool) => (
            <Chip key={tool}>{tool}</Chip>
          ))}
          <Chip muted>More tools</Chip>
        </div>
        <p className="text-body text-text">
          Highlight key ideas: <Mark>build systems as software</Mark>.
        </p>
        <p className="font-mono text-label text-muted">
          Buttons: sentence case, 10px radius, label rolls up on hover and keyboard focus.
        </p>
      </Section>

      <Section index={4} title="Radii & surfaces">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {RADII.map(({ token, className, use }) => (
            <li key={token} className="flex flex-col gap-2">
              <span className={cx('h-20 border border-line bg-surface bg-dots', className)} />
              <span className="font-mono text-label text-text">{token}</span>
              <span className="text-label text-muted">{use}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section index={5} title="Effects">
        <p className="text-muted">
          Neon divider, perspective grid, HUD, tilt previews, 3D carousel, word slider, stack crown
          and decoding labels are added in the effects phase.
        </p>
      </Section>
    </main>
  );
}
