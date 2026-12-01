/**
 * Renders the social preview image (Open Graph / Twitter card) from the live hero.
 *
 *   npm run og-image -- [--base-url http://localhost:4173]
 *
 * The site must be running (`npm run preview`). Header and HUD are hidden so the card shows
 * the name over the perspective grid. Output: public/og-image.png, 1200×630.
 */
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const OUTPUT = join(import.meta.dirname, '..', 'public', 'og-image.png');
const WIDTH = 1200;
const HEIGHT = 630;

async function main() {
  const { values } = parseArgs({ options: { 'base-url': { type: 'string' } } });
  const baseUrl = values['base-url'] ?? 'http://localhost:4173';

  const browser = await chromium.launch();
  try {
    // Reduced motion: the grid is drawn static and no animation is caught mid-frame.
    const page = await browser.newPage({
      viewport: { width: WIDTH, height: HEIGHT },
      reducedMotion: 'reduce',
    });
    await page.goto(baseUrl, { waitUntil: 'load' });
    await page.addStyleTag({
      content: 'header, [data-testid="hud"] { display: none !important; }',
    });
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ type: 'png' });
    await sharp(png).png({ compressionLevel: 9, palette: true }).toFile(OUTPUT);
    console.log(`Wrote ${OUTPUT}`);
  } finally {
    await browser.close();
  }
}

await main();
