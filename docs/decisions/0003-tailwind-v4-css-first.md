# 0003 · Tailwind CSS v4, CSS-first configuration

- Status: Accepted
- Date: 2026-11-30

## Context

Styling needs a utility workflow for speed, but the design system (ADR 0002) must be the only
source of values. Tailwind v4 moves configuration from `tailwind.config.js` into CSS and ships a
first-party Vite plugin.

## Decision

Use Tailwind v4 through `@tailwindcss/vite`, configured only in CSS:

- `@theme inline` maps the semantic tokens to utilities.
- Default namespaces are reset (`--color-*: initial`, `--text-*: initial`, `--radius-*: initial`…)
  so only the design system's colours, sizes and radii exist; an off-system class generates no
  CSS instead of silently working.
- Custom roles (`type-display`, `type-heading`) are `@utility` blocks; all motion lives in
  `effects.css`.
- `prettier-plugin-tailwindcss` keeps class order stable.

## Consequences

- No JavaScript config to keep in sync with the CSS; tokens and utilities live side by side.
- Resetting namespaces means common utilities like `text-sm` do not exist; the scale is the
  project's own (`text-ui`, `text-lead`, `text-label`…). Intentional, but a learning curve.
- Arbitrary values (`grid-cols-[minmax(0,1fr)_20rem]`) remain available for layout, never for
  colours (blocked by the lint rule).
