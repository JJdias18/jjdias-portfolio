# Deployment guide

How to put the site live on **joaquindias.com** with Cloudflare Workers Builds. Deployment is a
manual, one-time setup; after it, every push to `main` deploys automatically.

Everything below runs against your own Cloudflare account. Dashboard labels change from time to
time; the steps follow the Cloudflare docs as of December 2026 (links in each step).

## Overview

| Piece                      | Where it lives                                   | Set in                           |
| -------------------------- | ------------------------------------------------ | -------------------------------- |
| Worker `jjdias-portfolio`  | Workers & Pages                                  | `wrangler.jsonc` (`name`)        |
| D1 database                | `joaquindias-contact`, binding `DB`              | `wrangler.jsonc` (`database_id`) |
| Turnstile sitekey (public) | Build variable `VITE_TURNSTILE_SITE_KEY`         | Workers Builds settings          |
| Turnstile secret key       | Worker secret `TURNSTILE_SECRET_KEY`             | `wrangler secret put`            |
| IP hash salt               | Worker secret `IP_HASH_SALT`                     | `wrangler secret put`            |
| Notification recipient     | Worker secret `CONTACT_NOTIFY_TO`                | `wrangler secret put`            |
| Notification sender        | `notifications@joaquindias.com`, binding `EMAIL` | `wrangler.jsonc` (`send_email`)  |
| Domain                     | Custom Domain `joaquindias.com`, `www` → apex    | Dashboard                        |
| Email                      | `contact@joaquindias.com` → personal inbox       | Email Routing                    |

Prerequisite: `joaquindias.com` is an active zone in your Cloudflare account (its nameservers point
to Cloudflare).

## 1. Log in with Wrangler

```bash
npx wrangler login
```

## 2. Create the D1 database and apply the migrations

```bash
npx wrangler d1 create joaquindias-contact
```

Answer **No** when Wrangler offers to add the database to the configuration (it would add a
second binding instead of updating `DB`) and **No** to connecting local development to the remote
database (local dev and tests must not write to production). Copy the `database_id` it prints into
`wrangler.jsonc`, replacing the placeholder
`00000000-0000-0000-0000-000000000000`, and merge that change through a pull request (the id is not
a secret). Then create the tables in the remote database:

```bash
npm run db:migrate:remote   # wrangler d1 migrations apply joaquindias-contact --remote
```

Wrangler asks for confirmation and takes a backup after applying.
Docs: [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/).

## 3. Create the Turnstile widget

Dashboard → **Turnstile** → **Add widget**:

- Hostname: `joaquindias.com` (add `www.joaquindias.com` only if you serve the site there too).
- Widget mode: **Managed**.

Keep the **sitekey** (public, used at build time) and the **secret key** (used by the Worker).
Local development keeps using Cloudflare's test keys from `.env.example` and `.dev.vars.example`.
Docs: [Turnstile widget management](https://developers.cloudflare.com/turnstile/get-started/widget-management/dashboard/).

## 4. Connect the repository with Workers Builds

Dashboard → **Workers & Pages** → **Create** → import the GitHub repository
`JJdias18/jjdias-portfolio`:

| Setting           | Value                                                                          |
| ----------------- | ------------------------------------------------------------------------------ |
| Worker name       | `jjdias-portfolio` (must match `name` in `wrangler.jsonc`, or the build fails) |
| Production branch | `main`                                                                         |
| Build command     | `npm run build`                                                                |
| Deploy command    | `npx wrangler deploy` (default)                                                |
| Build variable    | `VITE_TURNSTILE_SITE_KEY` = the sitekey from step 3                            |

Notes:

- The build image reads the Node.js version from [`.nvmrc`](../.nvmrc) (`24`).
- `VITE_*` values are inlined into the client bundle at build time, so the sitekey goes in
  **Settings → Build → Build variables and secrets**, not in the Worker's runtime variables.
  Without it, the production form shows no Turnstile widget and cannot be sent.
- `npm run build` writes `.wrangler/deploy/config.json`, which points `wrangler deploy` at the
  generated `dist/jjdias_portfolio/wrangler.json` (Worker bundle + `dist/client` assets).
- Branches other than `main` can get preview builds (non-production branch command); optional.

Docs: [Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/),
[build image](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/).

## 5. Add the Worker secrets

After the first successful deploy:

```bash
npx wrangler secret put TURNSTILE_SECRET_KEY   # paste the secret key from step 3
npx wrangler secret put IP_HASH_SALT           # paste the output of: openssl rand -hex 32
```

Secrets are never committed; the names are listed in `.dev.vars.example`. Keep the salt stable:
changing it only resets the rate-limit counters.

## 6. Custom domain and www redirect

1. Worker → **Settings** → **Domains & Routes** → **Add** → **Custom Domain** →
   `joaquindias.com`. Cloudflare creates the DNS record and the certificate.
2. Redirect `www` to the apex:
   - DNS → add a **proxied** `AAAA` record `www` → `100::` (a placeholder; the proxy answers).
   - **Rules** → **Redirect Rules** → template **Redirect from WWW to root**: request URL
     `https://www.*`, target `https://${1}`, status **301**, preserve query string. If the
     dashboard warns that `www` is not proxied although the record exists, deploy anyway.
   - **SSL/TLS** → **Edge Certificates** → turn on **Always Use HTTPS**. The redirect rule only
     matches `https://`, so this is what sends `http://` (apex and `www`) to HTTPS first.
3. `wrangler.jsonc` declares the custom domain (`routes`) and sets `workers_dev` and
   `preview_urls` to `false`, so every deploy keeps `joaquindias.com` as the only public address.
   Turning the `workers.dev` and preview URLs off in **Domains & Routes** only takes effect until
   the next deploy if the config says otherwise.

Docs: [Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/),
[redirect www to root](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/).

## 7. Email routing for contact@joaquindias.com

Dashboard → **Email Routing** for the zone: enable it (it adds the MX and TXT records), add and
verify your personal inbox as a destination address, then create a routing rule
`contact@joaquindias.com` → **Send to an email** → that destination.
Docs: [Email Routing addresses](https://developers.cloudflare.com/email-routing/setup/email-routing-addresses/).

Gmail may file forwarded mail as spam while the domain is new: add a filter
`to:contact@joaquindias.com` → **Never send it to Spam**. A message you send from the destination
inbox itself is hidden by Gmail (it already sits in Sent), so test from another account.
Step 7b publishes a DMARC record (`TXT _dmarc` → `v=DMARC1; p=reject;`) if none exists: mail that
claims to come from `@joaquindias.com` without passing SPF or DKIM is rejected. If you skip 7b,
publish one yourself, starting with `p=none`.

## 7b. Email notifications for new contact messages

Every stored message is also emailed to you, with the visitor as Reply-To. The Worker sends it
through the `EMAIL` binding (Cloudflare Email Sending, in beta; free on the Workers Free plan when
the recipient is a verified destination address).

1. Dashboard → **Compute** → **Email Service** → **Email Sending** → **Onboard Domain** →
   `joaquindias.com`, and let Cloudflare add the DNS records (MX/SPF/DKIM on `cf-bounce`, and
   `_dmarc` if missing). They usually propagate in 5–15 minutes.
2. Set the recipient, which must be a verified destination address from step 7:

   ```bash
   npx wrangler secret put CONTACT_NOTIFY_TO   # your personal inbox
   ```

Without the secret the Worker skips the email and logs a warning; if sending fails (for example,
the domain is not onboarded yet) it logs the error code. In both cases the message is still stored
in D1 and the visitor gets a success answer. Locally the binding is simulated: `npm run dev` logs
the email instead of sending it.
Docs: [Workers API](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/),
[send bindings](https://developers.cloudflare.com/email-service/configuration/send-bindings/),
[domains](https://developers.cloudflare.com/email-service/configuration/domains/).

## 8. Verify

```bash
curl https://joaquindias.com/api/health          # {"status":"ok"}
curl -I https://www.joaquindias.com/resume       # 301 → https://joaquindias.com/resume
```

Then, in a browser: open `/`, `/project/brewery` and `/resume` directly (SPA fallback), switch to
Spanish, and send a test message through the form; the notification email should arrive within a
minute. Check the security headers with
`curl -I https://joaquindias.com/` or [securityheaders.com](https://securityheaders.com/), and
the browser console for Content Security Policy errors (there should be none). Check it arrived:

```bash
npx wrangler d1 execute joaquindias-contact --remote \
  --command "SELECT id, name, email, created_at FROM contact_messages ORDER BY id DESC LIMIT 5"
```

## Day-to-day

- **Deploy**: merge to `main`; Workers Builds builds and deploys. CI (GitHub Actions) runs the
  checks and the E2E suite on the pull request first.
- **New migration**: `npx wrangler d1 migrations create joaquindias-contact <name>`, test locally
  with `npm run db:migrate:local`, merge, then run `npm run db:migrate:remote` before (or right
  after) the deploy that needs it.
- **Roll back**: Worker → **Deployments** → choose a previous version, or `npx wrangler rollback`.
- **Logs**: observability is enabled in `wrangler.jsonc`; see the Worker's **Logs** tab, or
  `npx wrangler tail` for live logs.

## Configuration reference

`wrangler.jsonc` (excerpt):

```jsonc
{
  "name": "jjdias-portfolio",
  "main": "./worker/index.ts",
  "compatibility_date": "2026-11-23",
  "routes": [{ "pattern": "joaquindias.com", "custom_domain": true }],
  "workers_dev": false, // no <name>.<subdomain>.workers.dev URL
  "preview_urls": false, // no per-version preview URLs
  "observability": { "enabled": true },
  "assets": {
    "binding": "ASSETS",
    "not_found_handling": "single-page-application", // client routes on direct visits
    "run_worker_first": ["/api/*"], // only the API runs Worker code
  },
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "joaquindias-contact",
      "database_id": "<from wrangler d1 create>",
      "migrations_dir": "migrations",
    },
  ],
  // Contact notifications; the recipient is the secret CONTACT_NOTIFY_TO.
  "send_email": [
    { "name": "EMAIL", "allowed_sender_addresses": ["notifications@joaquindias.com"] },
  ],
}
```

npm scripts used in deployment:

| Script                      | Command                                                             |
| --------------------------- | ------------------------------------------------------------------- |
| `npm run build`             | `tsc -b && vite build` (client + Worker into `dist/`)               |
| `npm run db:migrate:remote` | `wrangler d1 migrations apply joaquindias-contact --remote`         |
| `npm run db:migrate:local`  | Same, against the local database used by `npm run dev`              |
| `npm run cf-typegen`        | Regenerates `worker/worker-configuration.d.ts` after config changes |
