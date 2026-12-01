# 0002 · Token-based theming with data attributes

- Status: Accepted
- Date: 2026-11-30

## Context

The design has a dark "crimson" identity and the resume needs a light, printable look. Colours,
type and effects must stay consistent across dozens of components, and a future theme should not
require touching them.

## Decision

Two layers of tokens in `src/styles/theme.css`:

1. Raw values per theme, set as `--theme-*` variables under `[data-theme='crimson']` and
   `[data-theme='paper']`, and type settings under `[data-type='archivo']`, on `<html>`.
2. Semantic tokens (`bg`, `surface`, `text`, `muted`, `accent`, `neon`…) mapped to Tailwind
   utilities with `@theme inline`, so components only ever use classes such as `bg-surface`.

An ESLint rule forbids colour literals (hex, `rgb()`, `hsl()`) anywhere in `src/**`.

## Consequences

- A new theme is one CSS block; the paper theme for `/resume` proved it without component changes.
- The resume switches `data-theme` in a layout effect (before paint) and restores it on leave.
- `@theme inline` does not emit `var(--radius-*)` and similar variables, so components must use
  utilities rather than raw variables.
- Token names must not collide with Tailwind namespaces: a colour named `hud` once turned
  `text-hud` into a colour instead of a size, hence `--color-hud-bg`.
