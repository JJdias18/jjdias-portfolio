/** Turnstile's documented always-pass test sitekey, for local development only. */
const TURNSTILE_TEST_SITE_KEY = '1x00000000000000000000AA';

/**
 * Public site configuration. VITE_* values are inlined at build time; production builds read
 * them from the Workers Builds environment (see README).
 */
export const siteConfig = {
  /** Production origin, used for canonical URLs. */
  siteUrl: 'https://joaquindias.com',
  turnstileSiteKey:
    import.meta.env.VITE_TURNSTILE_SITE_KEY ?? (import.meta.env.DEV ? TURNSTILE_TEST_SITE_KEY : ''),
  contactEndpoint: '/api/contact',
} as const;
