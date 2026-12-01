import { describe, expect, it } from 'vitest';
import { previewDims } from './preview';
import type { ScreenAsset } from '@/types/content';

const screen: ScreenAsset = {
  id: 'home',
  src: '/images/projects/demo/home',
  widths: [720, 1440],
  width: 1440,
  height: 900,
};

describe('previewDims', () => {
  it('labels diagram previews as SVG', () => {
    expect(previewDims({ kind: 'diagram', diagrams: ['brewery-schema'] })).toBe('SVG');
  });

  it('uses the size of the first screenshot', () => {
    expect(previewDims({ kind: 'browser', url: 'example.com', screens: [screen] })).toBe(
      '1440 × 900',
    );
  });

  it('falls back to the URL when a browser preview has no screenshots', () => {
    expect(previewDims({ kind: 'browser', url: 'joaquindias.com', screens: [] })).toBe(
      'joaquindias.com',
    );
  });

  it('returns an empty label for a carousel without screens', () => {
    expect(previewDims({ kind: 'carousel', screens: [] })).toBe('');
  });
});
