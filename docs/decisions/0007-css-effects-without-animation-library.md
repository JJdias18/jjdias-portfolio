# 0007 · Effects in CSS, without an animation library

- Status: Accepted
- Date: 2026-11-30

## Context

The design has a fixed list of effects: perspective grid, neon dividers, HUD, a one-off decode of
section labels, roll buttons, tilt previews, the "I build" slider and the stack crown around the
portrait. Motion must not hurt performance or accessibility. An animation library (Motion) was an
option.

## Decision

Implement every effect with CSS and small hooks, without an animation library:

- Only `transform` and `opacity` animate.
- Continuous animations live in `effects.css` and stop when an `IntersectionObserver` marks them
  `data-fx-paused` (off screen).
- Pointer- and time-driven effects (tilt, scroll progress, clock) write CSS variables or text
  through refs, batched with `requestAnimationFrame` where needed, so they never re-render React.
- `prefers-reduced-motion` makes every effect static; touch screens get no tilt, a static grid and
  a smaller crown.

## Consequences

- No animation runtime in the bundle; effects cost almost nothing when idle.
- Effects are testable through data attributes (`data-tilt`, `data-fx-paused`) in jsdom and
  Playwright.
- Orchestrated or physics-based animations would be harder; none are in scope, and new effects
  need the owner's approval anyway.
