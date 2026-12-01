# joaquindias.com

[![CI](https://github.com/JJdias18/jjdias-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/JJdias18/jjdias-portfolio/actions/workflows/ci.yml)

Personal portfolio of **José Joaquín Dias**, software developer from Costa Rica: a bilingual (EN/ES)
single-page app with a token-based design system, case pages for selected projects, a printable
resume and a serverless contact API, deployed on Cloudflare Workers.

**Live site: [joaquindias.com](https://joaquindias.com)**

![Home page: the name "José Joaquín Dias" over a red perspective grid](./public/og-image.png)

## Features

- **Bilingual content** (English by default, Spanish with an EN/ES switch that is remembered).
- **Selected work** with case pages, real screenshots and SVG database diagrams.
- **Printable resume** at `/resume`, generated from the same content, two Letter pages in both
  languages.
- **Contact form** backed by a Worker API: shared Zod validation, Cloudflare Turnstile, a honeypot,
  rate limiting by hashed IP, storage in D1 and an email notification for every message.
- **Effects with rules**: transform/opacity only, paused off screen, static with
  `prefers-reduced-motion`, simplified on touch screens.
- **Accessible**: skip link, landmarks, visible focus, labelled form errors, axe checks in CI.
- **Secure by default**: strict Content Security Policy and security headers, no secrets in the
  repository, parameterised SQL, no raw IPs stored.

## Tech stack

| Area      | Tools                                                                                        |
| --------- | -------------------------------------------------------------------------------------------- |
| Front end | Vite 8, React 19, TypeScript 6 (strict), React Router 8 (data router, lazy routes)           |
| Styling   | Tailwind CSS v4 (CSS-first `@theme`), design tokens as CSS variables, self-hosted fonts      |
| Back end  | Cloudflare Workers + Static Assets, D1 (SQLite), Turnstile, Zod 4 (`zod/mini`) shared        |
| Testing   | Vitest + Testing Library (app), `@cloudflare/vitest-plugin` (Worker), Playwright + axe (E2E) |
| Quality   | ESLint (type-checked typescript-eslint), Prettier, bundle size budget, Lighthouse            |
| CI/CD     | GitHub Actions (checks + E2E), Dependabot, Cloudflare Workers Builds (deploy from `main`)    |

## Architecture

One Worker serves everything. Requests to `/api/*` run the Worker code first; every other path is
answered by Static Assets, which falls back to `index.html` so the React router handles client-side
routes such as `/project/brewery` or `/resume`.

```mermaid
flowchart LR
    visitor([Visitor's browser])

    subgraph cf [Cloudflare]
        direction LR
        edge{{"joaquindias.com"}}
        assets["Static Assets<br/>SPA build, images, fonts<br/>(SPA fallback to index.html)"]
        worker["Worker<br/>GET /api/health<br/>POST /api/contact"]
        d1[("D1<br/>contact_messages")]
        siteverify["Turnstile<br/>siteverify"]
        mail["Email Sending<br/>notification"]
    end

    visitor -->|"pages and files"| edge
    edge -->|"any path except /api/*"| assets
    edge -->|"/api/* (run_worker_first)"| worker
    worker -->|"verify token"| siteverify
    worker -->|"rate limit + insert"| d1
    worker -.->|"after insert, in background"| mail
```

Inside the app, content and presentation are separate:

```mermaid
flowchart TB
    content["src/content/{en,es}<br/>typed SiteContent"] --> provider["LocaleProvider<br/>(EN/ES, saved choice)"]
    projects["src/content/projects.ts<br/>locale-independent data"] --> content
    sections["src/config/sections.ts<br/>section order"] --> home["HomePage"]
    provider --> home & casepage["ProjectPage (lazy)"] & resume["ResumePage (lazy)"]
    tokens["src/styles/theme.css<br/>tokens per data-theme"] --> ui["components/ui, effects, layout"]
    ui --> home & casepage & resume
    schema["shared/schemas/contact.ts<br/>Zod"] --> form["ContactForm"] & api["worker/routes/contact.ts"]
```

The contact request goes through these checks, in order: body size → JSON and schema → honeypot
(answers 201 but stores nothing) → rate limit (5 per hour per salted SHA-256 hash of the IP, counted
in D1) → Turnstile siteverify (fails closed) → insert → email notification in the background
(`ctx.waitUntil`; a failed email is logged and never fails the request).

## Getting started

Requirements: Node.js 22.12+ (CI and production use Node 24, see [`.nvmrc`](./.nvmrc)) and npm 11.

```bash
npm install
cp .dev.vars.example .dev.vars   # local Worker secrets (Turnstile test key, IP salt)
npm run db:migrate:local         # create the local D1 database
npm run dev                      # http://localhost:5173, app and Worker together
```

The dev server runs the Worker inside the Workers runtime (workerd) through
`@cloudflare/vite-plugin`, so `/api/*` works locally. In development the form uses Cloudflare's
always-pass Turnstile test keys; see [`.env.example`](./.env.example) and
[`.dev.vars.example`](./.dev.vars.example).

## Scripts

| Script                     | What it does                                                                   |
| -------------------------- | ------------------------------------------------------------------------------ |
| `npm run dev`              | Vite dev server with the Worker running in workerd                             |
| `npm run build`            | Type-check and build the client and the Worker into `dist/`                    |
| `npm run preview`          | Build and serve the production output locally (Worker included)                |
| `npm run typecheck`        | TypeScript in build mode across app, tests, Worker and tooling                 |
| `npm run lint`             | ESLint (`lint:fix` to auto-fix)                                                |
| `npm run format`           | Prettier (`format:check` to verify only)                                       |
| `npm run test`             | Unit, component and Worker tests (`test:watch`, `test:coverage`)               |
| `npm run test:e2e`         | Playwright end-to-end and accessibility tests against `vite preview`           |
| `npm run size`             | Check the bundle size budget (after a build)                                   |
| `npm run check`            | Everything the CI checks job runs                                              |
| `npm run db:migrate:local` | Apply D1 migrations to the local database (`db:migrate:remote` for production) |
| `npm run cf-typegen`       | Regenerate `worker/worker-configuration.d.ts` from `wrangler.jsonc`            |
| `npm run screens`          | Capture project screenshots as responsive WebP (`scripts/screens/`)            |
| `npm run og-image`         | Render `public/og-image.png` from the running site                             |

## Testing

| Layer              | Tool                                        | What it covers                                                                                                         |
| ------------------ | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Unit and component | Vitest + Testing Library (jsdom)            | Hooks, UI primitives, sections, routes, content parity between EN and ES                                               |
| Worker             | Vitest + `@cloudflare/vitest-plugin`        | `/api/*` in workerd with a real local D1: validation, honeypot, rate limit, Turnstile, storage, email                  |
| End to end         | Playwright (desktop 1440 px, mobile 390 px) | Navigation and scroll restoration, language switch, HUD, tilt and reduced motion, contact form, no horizontal overflow |
| Accessibility      | `@axe-core/playwright`                      | WCAG 2.2 A/AA rules on home (EN and ES), case pages, resume and 404                                                    |
| Performance budget | `scripts/check-bundle-size.ts`              | Initial JS ≤ 150 kB, initial CSS ≤ 12 kB, any lazy chunk ≤ 25 kB (gzip)                                                |

```bash
npm run test         # app + Worker
npm run test:e2e     # builds, serves with vite preview and runs Playwright
```

E2E tests replace the Turnstile script with a stub and answer `/api/contact` from the test, so they
never depend on the network; the real endpoint is covered by the Worker tests.

## Performance and Lighthouse

Lighthouse 13.6 on the production build served locally (`vite preview`), 2026-12-01:

| Page                          | Performance | Accessibility | Best Practices |    SEO    |
| ----------------------------- | :---------: | :-----------: | :------------: | :-------: |
| `/` (mobile / desktop)        |  100 / 100  |   100 / 97    |   100 / 100    | 100 / 100 |
| `/project/brujula-vocacional` |  100 / 100  |   100 / 100   |   100 / 100    | 100 / 100 |
| `/resume`                     |  100 / 100  |   100 / 100   |   100 / 100    | 100 / 100 |

The 97 comes from a known axe limitation: it measures the −6° neon divider lines by their
axis-aligned box and reports the line colour as the background of the corner labels, which on
screen sit on the page background (7.6:1). The dividers are decorative and `aria-hidden`.

What keeps it fast: about 132 kB of gzipped initial JS (budget-checked in CI), case pages and the
resume as lazy chunks, the display font preloaded and limited to the latin subset with
`font-display: swap`, WebP screenshots with `srcset`/`sizes` and lazy loading, effects that only
animate `transform`/`opacity` and pause off screen, and the Turnstile script loaded only with the
form.

## Security

| Area             | Measure                                                                                                                                                                                                                                        |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pages and assets | [`public/_headers`](./public/_headers): strict CSP (`'self'` plus Turnstile and the Cloudflare Web Analytics beacon, no inline code), HSTS, `frame-ancestors 'none'` / `X-Frame-Options`, `nosniff`, Referrer-Policy, Permissions-Policy, COOP |
| API responses    | Set by the Worker (static `_headers` rules do not apply to it): `default-src 'none'` CSP, HSTS, `nosniff`, `no-referrer`, `no-store`                                                                                                           |
| Contact API      | Size limit, shared Zod schema, honeypot, rate limit by salted IP hash, Turnstile failing closed ([ADR 0006](./docs/decisions/0006-contact-api-protections.md))                                                                                 |
| Data             | Parameterised D1 queries only; IPs stored as salted SHA-256 hashes; no phone or personal email published                                                                                                                                       |
| Secrets          | Worker secrets in production, git-ignored `.dev.vars` locally; only examples are committed                                                                                                                                                     |
| Dependencies     | Dependabot weekly, `npm audit` clean                                                                                                                                                                                                           |

The E2E suite checks that the headers are served (including on SPA fallback routes) and that
browsing the site, contact form included, triggers no CSP violation. HSTS is sent without
`preload` on purpose: joining the browsers' preload list is hard to undo.

## Deployment

The site deploys with **Cloudflare Workers Builds**: every push to `main` runs `npm run build` and
`npx wrangler deploy`. The step-by-step guide (D1, secrets, Turnstile, custom domain, www redirect
and email routing) is in [`docs/deployment.md`](./docs/deployment.md).

## Technical decisions

Short summaries; each links to its Architecture Decision Record in
[`docs/decisions/`](./docs/decisions/).

- **Workers + Static Assets instead of Pages** ([ADR 0001](./docs/decisions/0001-workers-static-assets.md)):
  one deployable unit for the SPA and the API, with `run_worker_first` limited to `/api/*` so
  static files never pay for Worker code.
- **Token-based theming** ([ADR 0002](./docs/decisions/0002-token-based-theming.md)): raw
  `--theme-*` variables per `data-theme`, mapped to Tailwind utilities; a lint rule forbids colour
  literals in components. The resume's light "paper" theme is one extra block.
- **Tailwind CSS v4, CSS-first** ([ADR 0003](./docs/decisions/0003-tailwind-v4-css-first.md)):
  tokens live in CSS (`@theme inline`) with the default namespaces reset, so only the design
  system's values exist.
- **Content as code** ([ADR 0004](./docs/decisions/0004-content-as-code.md)): typed TypeScript
  modules per locale instead of an i18n library or a CMS; tests check parity, alt text and assets.
- **Testing strategy** ([ADR 0005](./docs/decisions/0005-testing-strategy.md)): fast jsdom tests for
  most logic, the Worker tested in workerd with D1, a small Playwright + axe suite for what only a
  real browser shows.
- **Contact API protections** ([ADR 0006](./docs/decisions/0006-contact-api-protections.md)): a
  layered, privacy-friendly defence (honeypot, hashed-IP rate limit, Turnstile failing closed).
- **Effects without an animation library** ([ADR 0007](./docs/decisions/0007-css-effects-without-animation-library.md)):
  CSS animations and CSS variables written from refs, so effects never re-render React.

## Project structure

```
src/
  components/ui|effects|layout|work|contact|diagrams   Components by role
  sections/                     Home page sections (Hero, Selected work, About, Contact)
  pages/                        Route-level pages (Home, Project, Resume, 404, dev styleguide)
  content/{en,es}/              All copy per language; profile.ts and projects.ts are shared data
  config/  hooks/  i18n/  lib/  types/   Composition, hooks, locale, utilities, types
  styles/                       Tokens (theme.css), effects, print and font styles
worker/                         Cloudflare Worker: routes, lib (responses, Turnstile, rate limit), tests
shared/                         Zod schema shared by the app and the Worker
migrations/                     D1 SQL migrations
e2e/                            Playwright tests
scripts/                        Screenshot, OG image and bundle budget scripts
docs/decisions/                 Architecture Decision Records
docs/deployment.md              Deployment guide
docs/design-reference/          Original design mockups (reference only, never built)
```

## Contributing

This is a personal project, but issues and suggestions are welcome.

- Branch from `main` using `feat/…`, `fix/…`, `docs/…` or `chore/…`.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/).
- Run `npm run check` (and `npm run test:e2e` for UI changes) before opening a pull request.

## License

Source code is released under the [MIT License](./LICENSE). The written content, portrait photo and
project screenshots are © José Joaquín Dias, all rights reserved.
