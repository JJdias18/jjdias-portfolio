import type { Page, Request } from '@playwright/test';

export const LOCALE_STORAGE_KEY = 'joaquindias.locale';

/**
 * Replaces the Turnstile script with a fake that solves the challenge immediately, so tests
 * never depend on Cloudflare's network. Each render hands out a new token.
 */
export async function stubTurnstile(page: Page): Promise<void> {
  await page.route('https://challenges.cloudflare.com/**', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `
        let count = 0;
        window.turnstile = {
          render(container, options) {
            const id = 'widget-' + ++count;
            setTimeout(() => options.callback('e2e-token-' + count), 0);
            return id;
          },
          remove() {},
          reset() {},
        };
      `,
    }),
  );
}

/** Answers POST /api/contact with a fixed response and records the requests it received. */
export async function stubContactApi(
  page: Page,
  response: { status: number; body: unknown },
): Promise<Request[]> {
  const requests: Request[] = [];
  await page.route('**/api/contact', async (route) => {
    requests.push(route.request());
    await route.fulfill({
      status: response.status,
      contentType: 'application/json',
      body: JSON.stringify(response.body),
    });
  });
  return requests;
}

/** Starts the visit with a saved language, as a returning visitor would have. */
export async function useStoredLocale(page: Page, locale: 'en' | 'es'): Promise<void> {
  await page.addInitScript(
    ([key, value]) => {
      window.localStorage.setItem(key, value);
    },
    [LOCALE_STORAGE_KEY, locale] as const,
  );
}
