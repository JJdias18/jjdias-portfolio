/**
 * Performance budget for the production build (run after `npm run build`).
 *
 *   npm run size
 *
 * Measures, gzipped, what the home page loads before anything else (the scripts and styles
 * referenced by dist/client/index.html) and the largest lazy chunk, and fails if any of them
 * goes over its budget. Budgets leave some headroom over the current sizes on purpose: the
 * goal is to catch a heavy dependency slipping into the initial bundle, not to chase bytes.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const CLIENT_DIR = join(import.meta.dirname, '..', 'dist', 'client');
const KB = 1024;

const BUDGETS = {
  initialJs: 150 * KB,
  initialCss: 12 * KB,
  lazyChunk: 25 * KB,
};

const gzipSize = (file: string) => gzipSync(readFileSync(join(CLIENT_DIR, file))).length;
const format = (bytes: number) => `${(bytes / KB).toFixed(1)} kB`;

const html = readFileSync(join(CLIENT_DIR, 'index.html'), 'utf8');
const referenced = (pattern: RegExp) =>
  [...html.matchAll(pattern)].map((match) => (match[1] ?? '').replace(/^\//, ''));

const initialScripts = referenced(/<(?:script|link)[^>]+(?:src|href)="([^"]+\.js)"/g);
const initialStyles = referenced(/<link[^>]+href="([^"]+\.css)"/g);
const lazyChunks = readdirSync(join(CLIENT_DIR, 'assets'))
  .filter((file) => file.endsWith('.js'))
  .map((file) => `assets/${file}`)
  .filter((file) => !initialScripts.includes(file));

const largestLazy = lazyChunks
  .map((file) => ({ file, size: gzipSize(file) }))
  .sort((a, b) => b.size - a.size)[0];

const results = [
  {
    name: 'Initial JS',
    size: initialScripts.reduce((total, file) => total + gzipSize(file), 0),
    budget: BUDGETS.initialJs,
  },
  {
    name: 'Initial CSS',
    size: initialStyles.reduce((total, file) => total + gzipSize(file), 0),
    budget: BUDGETS.initialCss,
  },
  {
    name: `Largest lazy chunk (${largestLazy?.file ?? 'none'})`,
    size: largestLazy?.size ?? 0,
    budget: BUDGETS.lazyChunk,
  },
];

let failed = false;
for (const { name, size, budget } of results) {
  const ok = size <= budget;
  failed ||= !ok;
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}: ${format(size)} gzip (budget ${format(budget)})`);
}
if (failed) process.exit(1);
