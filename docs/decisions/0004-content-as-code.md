# 0004 · Content as typed code, no i18n library or CMS

- Status: Accepted
- Date: 2026-11-30

## Context

All copy exists in English and Spanish and changes rarely. The same facts feed the home page, the
case pages and the printable resume. A CMS or a translation service would add a runtime dependency
and a second source of truth for a site with one author.

## Decision

- Copy lives in `src/content/en/index.ts` and `src/content/es/index.ts`, both typed as
  `SiteContent`; locale-independent data (links, portrait, projects, screenshots) lives in
  `profile.ts` and `projects.ts`.
- A small `LocaleProvider` exposes `{ locale, content, setLocale }`, sets `<html lang>` and saves
  the choice in `localStorage` (failing gracefully when storage is blocked).
- Rich text uses a tiny typed format (strings and `{ mark }` fragments) instead of HTML strings.

## Consequences

- The compiler catches a missing translation; tests check structural parity between locales, no
  empty strings, alt text for every screenshot and diagram, that every image file exists and that
  the sitemap lists every project.
- Content changes go through pull requests and CI like code.
- Both locales ship in the initial bundle (a few kB gzip); acceptable for two languages.
- The URL does not include the language, so search engines index the English version only.
