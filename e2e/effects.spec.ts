import { expect, test, type Locator } from '@playwright/test';

/** Reads the rotation the tilt hook writes on the pointer area. */
function tiltRotation(area: Locator): Promise<string> {
  return area.evaluate((element) => element.style.getPropertyValue('--tilt-ry'));
}

test.describe('tilt previews', () => {
  test('tilt towards the mouse', async ({ page }) => {
    await page.goto('/#work');
    const area = page.locator('[data-tilt]').first();
    await expect(area).toHaveAttribute('data-tilt', 'on');
    await area.scrollIntoViewIfNeeded();

    // Near the right edge the rotation approaches its 16° maximum.
    const box = await area.boundingBox();
    if (!box) throw new Error('Tilt area is not visible');
    await area.hover({ position: { x: box.width * 0.9, y: box.height / 2 } });
    await area.hover({ position: { x: box.width * 0.95, y: box.height / 2 } });
    await expect.poll(() => tiltRotation(area)).toMatch(/^1\d\.\d+deg$/);
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('stay flat', async ({ page }) => {
      await page.goto('/#work');
      const area = page.locator('[data-tilt]').first();
      await expect(area).toHaveAttribute('data-tilt', 'off');

      await area.hover({ position: { x: 10, y: 10 } });
      await page.mouse.move(20, 20);
      expect(await tiltRotation(area)).toBe('');
    });
  });
});

test.describe('neon dividers', () => {
  for (const width of [1440, 2000]) {
    test(`run from edge to edge inside their band at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const dividers = page.locator('[data-direction]');
      await expect(dividers).toHaveCount(3);

      for (const divider of await dividers.all()) {
        const gaps = await divider.evaluate((element) => {
          const band = element.getBoundingClientRect();
          const line = element.querySelector('.fx-divider-line')?.getBoundingClientRect();
          if (!line) throw new Error('Divider without a line');
          return {
            left: line.left - band.left,
            right: band.right - line.right,
            top: line.top - band.top,
            bottom: band.bottom - line.bottom,
          };
        });
        // Both ends touch the sides; neither leaves through the top or the bottom.
        expect(Math.abs(gaps.left)).toBeLessThan(1);
        expect(Math.abs(gaps.right)).toBeLessThan(1);
        expect(gaps.top).toBeGreaterThan(0);
        expect(gaps.bottom).toBeGreaterThan(0);
      }
    });
  }
});
