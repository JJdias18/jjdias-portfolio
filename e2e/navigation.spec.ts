import { expect, test } from '@playwright/test';

test.describe('navigation', () => {
  test('scrolls to a section from the header and updates the URL', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation').getByRole('link', { name: 'About' }).click();
    await expect(page).toHaveURL(/\/#about$/);
    await expect(page.locator('#about')).toBeInViewport();
  });

  test('opens a case page and restores the scroll position on back', async ({ page }) => {
    await page.goto('/#work');
    const caseLink = page.getByRole('link', { name: 'View case: Brewery Management System' });
    await caseLink.scrollIntoViewIfNeeded();
    const scrollBefore = await page.evaluate(() => window.scrollY);
    expect(scrollBefore).toBeGreaterThan(0);

    await caseLink.click();
    await expect(page).toHaveURL('/project/brewery');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brewery Management System');
    await expect(page).toHaveTitle('Brewery Management System · José Joaquín Dias');
    // A new page starts at the top with focus on the main landmark.
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator('#main')).toBeFocused();

    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('José Joaquín');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(scrollBefore - 50);
  });

  test('serves case pages on a direct visit (SPA fallback)', async ({ page }) => {
    const response = await page.goto('/project/upark');
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('UPark');
  });

  test('shows the not-found page for unknown paths', async ({ page }) => {
    await page.goto('/project/does-not-exist');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nothing here.');
    await page.getByRole('link', { name: /back to the home page/i }).click();
    await expect(page).toHaveURL('/');
  });

  test('opens the printable resume with its own theme', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation').getByRole('link', { name: 'Resume' }).click();
    await expect(page).toHaveURL('/resume');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('José Joaquín Dias');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper');
    await page.goBack();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'crimson');
  });

  test('answers API health checks from the Worker', async ({ request }) => {
    const response = await request.get('/api/health');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
  });
});

test.describe('language', () => {
  test('switches to Spanish and remembers the choice', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'ES Español' }).click();

    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(
      page.getByRole('navigation').getByRole('link', { name: 'Sobre mí' }),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'ES Español' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(
      page.getByRole('heading', { level: 2, name: /proyecto en mente/i }),
    ).toBeAttached();
  });
});

test.describe('HUD', () => {
  test('follows the section in view', async ({ page }) => {
    await page.goto('/');
    const hudSection = page.getByTestId('hud-section');
    await expect(hudSection).toContainText('Intro');

    await page.locator('#about').scrollIntoViewIfNeeded();
    await expect(hudSection).toContainText('About');

    await page.locator('#contact').scrollIntoViewIfNeeded();
    await expect(hudSection).toContainText('Contact');
  });
});

test.describe('layout @mobile', () => {
  for (const path of ['/', '/project/brewery', '/project/joaquindias-com']) {
    test(`never splits a word of a display title on ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const split = await page.evaluate(() => {
        const found: string[] = [];
        for (const title of document.querySelectorAll('.type-display')) {
          const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const text = node.textContent ?? '';
            for (const match of text.matchAll(/\S+/g)) {
              const range = document.createRange();
              range.setStart(node, match.index);
              range.setEnd(node, match.index + match[0].length);
              // A word whose glyphs sit on two lines has more than one client rect.
              if (range.getClientRects().length > 1) found.push(match[0]);
            }
          }
        }
        return found;
      });
      expect(split).toEqual([]);
    });
  }

  for (const path of ['/', '/project/brujula-vocacional', '/resume']) {
    test(`has no horizontal overflow on ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
