import type { BrowserContext, Page } from '@playwright/test';

export interface ScreenSpec {
  /** File name prefix and ScreenAsset id. */
  id: string;
  /** Path relative to the base URL. */
  path: string;
  /** Runs after navigation and before the screenshot (wait for data, scroll, open a menu). */
  prepare?: (page: Page) => Promise<void>;
}

export interface ScreenTarget {
  /** Folder under public/images/projects and the project slug in the content files. */
  slug: string;
  baseUrl: string;
  viewport: { width: number; height: number };
  /** Export widths in pixels; the largest should match the viewport width. */
  widths: readonly number[];
  colorScheme?: 'light' | 'dark';
  /** CSS selectors hidden before every screenshot (dev overlays, cookie banners…). */
  hide?: readonly string[];
  /** Runs once before the screens, e.g. to create a demo account and sign in. */
  setup?: (args: { page: Page; context: BrowserContext; baseUrl: string }) => Promise<void>;
  screens: readonly ScreenSpec[];
}
