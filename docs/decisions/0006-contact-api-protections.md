# 0006 · Layered protections for the contact API

- Status: Accepted
- Date: 2026-11-30

## Context

A public form attracts spam and abuse. The protections should not burden real visitors, must not
store personal data that is not needed, and must keep working if one layer fails.

## Decision

`POST /api/contact` runs these checks in order, cheapest first:

1. Method and body size (16 KB limit, `413`), JSON parsing and the shared Zod schema (`400` with
   the invalid fields).
2. Honeypot field: if filled, answer `201` as if it worked and store nothing.
3. Rate limit: 5 messages per hour per sender, counted in D1 by a salted SHA-256 hash of the IP
   (`IP_HASH_SALT` secret); the raw IP is never stored. Over the limit: `429` with `Retry-After`.
4. Turnstile siteverify with the secret key; any error rejects the request (fails closed, `403`).
5. Insert into D1 and answer `201`.
6. Email the owner through the `send_email` binding (added 2026-12-01, see below).

The same Zod schema (`shared/schemas/contact.ts`, `zod/mini`) validates in the browser and in the
Worker. Responses are JSON with `no-store` and `nosniff`.

## Consequences

- Bots that fill every field never learn they were caught; people only see the Turnstile widget.
- Rate limiting needs no extra service, at the cost of one indexed query per message.
- Turnstile tokens are single use, so the client re-creates the widget after every attempt.
- D1 stays the source of truth: the rate limit counts its rows and it keeps every message even if
  an email is lost.

## Update 2026-12-01 · email notification

Stored messages are also emailed to the owner (Cloudflare Email Sending, structured `send()`),
plain text only, with the visitor as Reply-To and control characters stripped from the name.
The send runs in `ctx.waitUntil` after the insert, so the visitor never waits for it and a failure
only produces a log line (never the message content). The recipient is the secret
`CONTACT_NOTIFY_TO`, so no personal address is committed; the binding only allows the sender
`notifications@joaquindias.com`. Email Sending is in beta: if it changes, the notifier is one
injected function (`worker/lib/notify.ts`) and can be swapped without touching the handler.
