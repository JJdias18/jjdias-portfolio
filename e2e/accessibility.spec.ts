import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { stubTurnstile, useStoredLocale } from './support/stubs.ts';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'case page', path: '/project/brujula-vocacional' },
  { name: 'case page with diagrams', path: '/project/brewery' },
  { name: 'resume', path: '/resume' },
  { name: 'not found', path: '/does-not-exist' },
];

async function expectNoViolations(page: Page) {
  // Wait for lazy chunks and the one-off label animations to settle.
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForTimeout(1500);
  const results = await new AxeBuilder({ page })
    .withTags(WCAG_TAGS)
    // The neon dividers are decorative (aria-hidden). axe measures the -6° lines by their
    // axis-aligned box, which covers the corner labels, and reports the line colour as their
    // background; on screen the labels sit on the page background (muted on bg is 7.6:1).
    .exclude('[data-direction]')
    .analyze();
  expect(
    results.violations.map(({ id, help, nodes }) => ({
      id,
      help,
      targets: nodes.map((node) => node.target.join(' ')),
    })),
  ).toEqual([]);
}

test.beforeEach(async ({ page }) => {
  await stubTurnstile(page);
});

for (const { name, path } of PAGES) {
  test(`${name} has no WCAG violations`, async ({ page }) => {
    await page.goto(path);
    await expectNoViolations(page);
  });
}

test('home in Spanish has no WCAG violations', async ({ page }) => {
  await useStoredLocale(page, 'es');
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expectNoViolations(page);
});
