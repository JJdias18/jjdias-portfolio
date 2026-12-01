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
