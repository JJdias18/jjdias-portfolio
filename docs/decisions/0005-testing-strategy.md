# 0005 · Testing strategy

- Status: Accepted
- Date: 2026-12-01

## Context

The site mixes UI logic (routing, scroll restoration, locale, form validation), a Worker API with a
database, and behaviour that only a real browser shows (layout overflow, effects, focus, colour
contrast). Tests must run fast locally and in CI without network access.

## Decision

A layered suite, each layer testing what it is best at:

| Layer          | Tool                                 | Scope                                                      |
| -------------- | ------------------------------------ | ---------------------------------------------------------- |
| Unit/component | Vitest + Testing Library in jsdom    | Hooks, components, routes, content rules                   |
| Worker         | Vitest + `@cloudflare/vitest-plugin` | `/api/*` in workerd with a local D1 and applied migrations |
| End to end     | Playwright on `vite preview`         | Flows across pages, layout at 1440 px and 390 px, effects  |
| Accessibility  | `@axe-core/playwright`               | WCAG 2.2 A/AA on every page type, in English and Spanish   |
| Budget         | `scripts/check-bundle-size.ts`       | Initial JS/CSS and lazy chunk sizes                        |

Vitest runs two projects (`app`, `worker`) from one config. Browser-only APIs (`matchMedia`,
`IntersectionObserver`) have test doubles in `src/test/browserMocks.ts`. The Turnstile verifier is
injected into the contact handler, so Worker tests need no network; E2E tests stub the Turnstile
script and the contact endpoint.

## Consequences

- Most feedback comes from the fast jsdom layer; the E2E suite stays small and focused.
- E2E tests run against the production build with the Worker in workerd, so they also cover the
  SPA fallback and `/api/health`. They already caught a real bug: a long title widening the page
  on 390 px screens.
- Every commit is verified on its own before pushing (typecheck, lint and tests per commit).
- axe cannot measure rotated elements correctly; the decorative neon dividers are excluded from
  the axe run with a documented reason instead of being redesigned.
