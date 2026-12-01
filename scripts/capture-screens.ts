/**
 * Captures project screenshots with Playwright and exports them as responsive WebP files.
 *
 *   npm run screens -- <target> [--base-url http://localhost:5173]
 *
 * Each target lives in scripts/screens/<target>.ts and lists the pages to capture plus an
 * optional setup step (for example, creating a demo user). The project itself must already
 * be running locally. Output goes to public/images/projects/<slug>/<screen>-<width>.webp
 * and the matching ScreenAsset entries are printed for src/content/projects.ts.
 */
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import type { ScreenTarget } from './screens/types.ts';

const OUTPUT_ROOT = join(import.meta.dirname, '..', 'public', 'images', 'projects');
const WEBP_QUALITY = 80;

async function loadTarget(name: string): Promise<ScreenTarget> {
  const module = (await import(`./screens/${name}.ts`)) as { default: ScreenTarget };
  return module.default;
}

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { 'base-url': { type: 'string' } },
  });
  const [name] = positionals;
  if (!name) {
    throw new Error('Usage: npm run screens -- <target> [--base-url <url>]');
  }

  const target = await loadTarget(name);
  const baseUrl = values['base-url'] ?? target.baseUrl;
  const outputDir = join(OUTPUT_ROOT, target.slug);
  await mkdir(outputDir, { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: target.viewport,
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    colorScheme: target.colorScheme ?? 'light',
  });
  const page = await context.newPage();

  try {
    await target.setup?.({ page, context, baseUrl });

    const assets = [];
    for (const screen of target.screens) {
      await page.goto(new URL(screen.path, baseUrl).toString(), { waitUntil: 'networkidle' });
      await screen.prepare?.(page);
      // Lazy images only start loading once on screen: wait for every visible one.
      await page.waitForFunction(
        () =>
          Array.from(document.images)
            .filter((img) => {
              const rect = img.getBoundingClientRect();
              return (
                rect.bottom > 0 &&
                rect.top < window.innerHeight &&
                rect.right > 0 &&
                rect.left < window.innerWidth
              );
            })
            .every((img) => img.complete && img.naturalWidth > 0),
        undefined,
        { timeout: 15_000 },
      );
      if (target.hide?.length) {
        await page.addStyleTag({
          content: `${target.hide.join(', ')} { display: none !important; }`,
        });
      }
      const png = await page.screenshot({ type: 'png' });

      for (const width of target.widths) {
        const file = join(outputDir, `${screen.id}-${width}.webp`);
        await sharp(png).resize({ width }).webp({ quality: WEBP_QUALITY }).toFile(file);
      }

      const largest = Math.max(...target.widths);
      const height = Math.round((target.viewport.height * largest) / target.viewport.width);
      assets.push({
        id: screen.id,
        src: `/images/projects/${target.slug}/${screen.id}`,
        widths: target.widths,
        width: largest,
        height,
      });
      console.log(`✓ ${target.slug}/${screen.id}`);
    }

    console.log('\nScreenAsset entries:\n' + JSON.stringify(assets, null, 2));
  } finally {
    await browser.close();
  }
}

await main();
