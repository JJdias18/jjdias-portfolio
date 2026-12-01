# joaquindias.com

[![CI](https://github.com/JJdias18/jjdias-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/JJdias18/jjdias-portfolio/actions/workflows/ci.yml)

Personal portfolio of **José Joaquín Dias**, software developer from Costa Rica. It is a bilingual
(EN/ES) single-page app with a token-based design system, a serverless contact API and automated
tests in CI.

> 🚧 Work in progress. The site is being built in phases; this README grows with it.

## Tech stack

| Area      | Tools                                                                           |
| --------- | ------------------------------------------------------------------------------- |
| Front end | Vite 8, React 19, TypeScript 6 (strict), Tailwind CSS v4 (CSS-first `@theme`)   |
| Hosting   | Cloudflare Workers + Static Assets via `@cloudflare/vite-plugin` and Wrangler   |
| Quality   | ESLint (typescript-eslint, type-checked), Prettier, Vitest + Testing Library    |
| CI        | GitHub Actions: typecheck, lint, format, unit tests, build on every push and PR |

Planned: React Router, Motion, Cloudflare D1 + Turnstile for the contact form, Zod shared between
the app and the Worker, Playwright + axe for end-to-end and accessibility tests.

## Getting started

Requirements: Node.js 22.12+ (see [`.nvmrc`](./.nvmrc)) and npm.

```bash
npm install
npm run dev        # http://localhost:5173
```

## Scripts

| Script              | What it does                                                      |
| ------------------- | ----------------------------------------------------------------- |
| `npm run dev`       | Start the Vite dev server (runs inside the Workers runtime)       |
| `npm run build`     | Type-check and build the production bundle into `dist/`           |
| `npm run preview`   | Build and serve the production bundle locally                     |
| `npm run typecheck` | Run the TypeScript compiler in build mode (no emit)               |
| `npm run lint`      | Lint with ESLint (`lint:fix` to auto-fix)                         |
| `npm run format`    | Format with Prettier (`format:check` to verify only)              |
| `npm run test`      | Run unit and component tests once (`test:watch`, `test:coverage`) |
| `npm run check`     | Everything CI runs: typecheck, lint, format, tests and build      |

## Project structure

```
src/
  components/ui|effects|layout   Base components, visual effects, layout
  sections/                      Page sections (Hero, Work, About, Contact)
  pages/                         Route-level pages
  content/{en,es}/               All copy, per language (single source of truth)
  config/  hooks/  lib/  types/  Composition, reusable hooks, utilities, types
  styles/                        Design tokens and global styles
worker/                          Cloudflare Worker (/api/*)
shared/                          Code shared by the app and the Worker
migrations/                      D1 SQL migrations
e2e/                             Playwright tests
docs/decisions/                  Architecture Decision Records
docs/design-reference/           Original design mockup (reference only, not built)
```

## Contributing

This is a personal project, but issues and suggestions are welcome.

- Branch from `main` using `feat/…`, `fix/…`, `docs/…` or `chore/…`.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/).
- Run `npm run check` before opening a pull request.

## License

Source code is released under the [MIT License](./LICENSE). The written content, portrait photo and
project screenshots are © José Joaquín Dias, all rights reserved.
