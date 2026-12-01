import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useDocumentMeta } from './useDocumentMeta';

const canonical = () => document.head.querySelector('link[rel="canonical"]');
const robots = () => document.head.querySelector('meta[name="robots"]');

afterEach(() => {
  canonical()?.remove();
  robots()?.remove();
});

describe('useDocumentMeta', () => {
  it('sets the title and the canonical URL on the production domain', () => {
    renderHook(() => {
      useDocumentMeta({ title: 'Resume · José Joaquín Dias', path: '/resume' });
    });
    expect(document.title).toBe('Resume · José Joaquín Dias');
    expect(canonical()).toHaveAttribute('href', 'https://joaquindias.com/resume');
    expect(robots()).toBeNull();
  });

  it('keeps pages without a path out of search results', () => {
    const { rerender } = renderHook<undefined, { path: string | null }>(
      ({ path }: { path: string | null }) => {
        useDocumentMeta({ title: 'Page', path });
      },
      { initialProps: { path: '/' } },
    );
    rerender({ path: null });
    expect(canonical()).toBeNull();
    expect(robots()).toHaveAttribute('content', 'noindex');

    // Navigating on to an indexable page removes the noindex again.
    rerender({ path: '/project/upark' });
    expect(robots()).toBeNull();
    expect(canonical()).toHaveAttribute('href', 'https://joaquindias.com/project/upark');
  });
});
