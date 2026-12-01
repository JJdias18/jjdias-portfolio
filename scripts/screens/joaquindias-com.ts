/**
 * This portfolio. Start it with `npm run dev` (or `npm run preview`) first.
 * Captured with reduced motion so effects are in their static state.
 */
import type { ScreenTarget } from './types.ts';

const target: ScreenTarget = {
  slug: 'joaquindias-com',
  baseUrl: 'http://localhost:5173',
  viewport: { width: 1440, height: 900 },
  widths: [720, 1440],
  colorScheme: 'dark',
  screens: [
    { id: 'home', path: '/' },
    { id: 'work', path: '/#work' },
    { id: 'about', path: '/#about' },
  ],
};

export default target;
