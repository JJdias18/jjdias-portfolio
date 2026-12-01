# 0001 · Cloudflare Workers + Static Assets

- Status: Accepted
- Date: 2026-11-30

## Context

The site is a React single-page app plus one small API (the contact form). It needs clean URLs
(`/project/brewery`, `/resume`) that work on a direct visit, a database for messages, bot
protection, and free hosting with a custom domain. Cloudflare offers two ways to host it: Pages
(static site + Pages Functions) and Workers with Static Assets, which Cloudflare now recommends for
new full-stack projects.

## Decision

Deploy one Worker with Static Assets, built with `@cloudflare/vite-plugin`:

- `assets.not_found_handling: "single-page-application"` returns `index.html` for unknown paths,
  so the client router handles every page route.
- `assets.run_worker_first: ["/api/*"]` sends only API requests to the Worker code; every other
  request is served from the asset store without invoking it.
- D1 stores messages; the Turnstile secret and the IP salt are Worker secrets.

## Consequences

- One deployable unit: the app and the API share a domain (no CORS) and a version.
- The Vite plugin runs the Worker in workerd during `npm run dev` and `npm run preview`, so local
  behaviour matches production, including the SPA fallback.
- The SPA fallback answers unknown URLs with status 200. The 404 page therefore sets `noindex` and
  removes the canonical URL so it is not indexed as a soft 404.
- Social crawlers do not run JavaScript, so every URL shares the home page's Open Graph card.
  Per-page cards would need HTML rewriting in the Worker; not worth it for this site.
- Hosting is tied to Cloudflare. The front end is a plain Vite build and could move elsewhere; the
  Worker would need porting.
