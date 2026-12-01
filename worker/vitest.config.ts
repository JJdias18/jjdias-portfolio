import { fileURLToPath, URL } from 'node:url';
import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

const root = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));

/** Worker tests run inside workerd with the bindings from wrangler.jsonc and a local D1. */
export default defineConfig({
  plugins: [
    cloudflareTest(async () => ({
      wrangler: { configPath: root('wrangler.jsonc') },
      miniflare: {
        bindings: {
          // Applied to the local D1 by test/apply-migrations.ts before every test file.
          TEST_MIGRATIONS: await readD1Migrations(root('migrations')),
          // Turnstile's documented always-pass test secret; tests stub the verifier anyway.
          TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
          IP_HASH_SALT: 'test-salt',
        },
      },
    })),
  ],
  test: {
    name: 'worker',
    // Paths are relative to this folder (the project root for Vitest).
    include: ['**/*.test.ts'],
    setupFiles: ['./test/apply-migrations.ts'],
  },
});
