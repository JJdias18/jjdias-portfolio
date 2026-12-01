import { expect, test } from '@playwright/test';
import { stubTurnstile } from './support/stubs.ts';

const EXPECTED_HEADERS = {
  'content-security-policy': /default-src 'self'.*frame-ancestors 'none'/,
  'strict-transport-security': /max-age=31536000/,
  'x-content-type-options': /^nosniff$/,
  'x-frame-options': /^DENY$/,
  'referrer-policy': /^strict-origin-when-cross-origin$/,
  'permissions-policy': /camera=\(\)/,
};

test.describe('security headers', () => {
  // A page, a client route served by the SPA fallback, and a static file.
  for (const path of ['/', '/project/brewery', '/favicon.svg']) {
    test(`are sent with ${path}`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const headers = response.headers();
      for (const [name, value] of Object.entries(EXPECTED_HEADERS)) {
        expect(headers[name], name).toMatch(value);
      }
    });
  }

  test('the Content Security Policy blocks nothing the site needs', async ({ page }) => {
    await page.addInitScript(() => {
      const violations: string[] = [];
      Object.assign(window, { cspViolations: violations });
      document.addEventListener('securitypolicyviolation', (event) => {
        violations.push(`${event.violatedDirective} ${event.blockedURI}`);
      });
    });
    await stubTurnstile(page);
    const readViolations = () =>
      page.evaluate(() => (window as unknown as { cspViolations: string[] }).cspViolations);

    // Home with every section rendered, including the contact form and its Turnstile script.
    await page.goto('/#contact');
    await expect(page.locator('#contact form')).toBeVisible();
    await page.mouse.wheel(0, -20_000);
    expect(await readViolations()).toEqual([]);

    // Client-side navigation keeps the same document, so violations keep accumulating.
    await page.getByRole('link', { name: 'View case: Brewery Management System' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('navigation').getByRole('link', { name: 'Resume' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
    expect(await readViolations()).toEqual([]);
  });
});
