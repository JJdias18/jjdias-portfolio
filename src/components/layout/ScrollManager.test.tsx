import { act, render } from '@testing-library/react';
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ScrollManager } from './ScrollManager';
import { REDUCED_MOTION_QUERY } from '@/hooks/useMediaQuery';
import { setMediaQuery } from '@/test/browserMocks';

function Page({ title }: { title: string }) {
  return (
    <main id="main" tabIndex={-1}>
      <h1>{title}</h1>
      <section id="work">Work</section>
    </main>
  );
}

function setup(initialPath = '/') {
  const router = createMemoryRouter(
    [
      {
        element: (
          <>
            <ScrollManager />
            <Outlet />
          </>
        ),
        children: [
          { path: '/', element: <Page title="Home" /> },
          { path: '/other', element: <Page title="Other" /> },
        ],
      },
    ],
    { initialEntries: [initialPath] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

let scrollTo: ReturnType<typeof vi.fn>;
let scrollIntoView: ReturnType<typeof vi.fn>;

beforeEach(() => {
  scrollTo = vi.fn();
  scrollIntoView = vi.fn();
  window.scrollTo = scrollTo as unknown as typeof window.scrollTo;
  Element.prototype.scrollIntoView = scrollIntoView as unknown as Element['scrollIntoView'];
});

describe('ScrollManager', () => {
  it('starts a new page at the top and moves focus to its main element', async () => {
    const router = setup();
    scrollTo.mockClear();
    await act(() => router.navigate('/other'));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
    expect(document.activeElement).toBe(document.getElementById('main'));
  });

  it('scrolls smoothly to an anchor', async () => {
    const router = setup();
    await act(() => router.navigate('/#work'));
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });
  });

  it('jumps to an anchor instantly with reduced motion', async () => {
    setMediaQuery(REDUCED_MOTION_QUERY, true);
    const router = setup();
    await act(() => router.navigate('/#work'));
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant' });
  });

  it('restores the previous position on back navigation', async () => {
    const router = setup();
    Object.defineProperty(window, 'scrollY', { value: 640, configurable: true });
    window.dispatchEvent(new Event('scroll'));
    await act(() => router.navigate('/other'));
    scrollTo.mockClear();
    await act(() => router.navigate(-1));
    expect(scrollTo).toHaveBeenCalledWith({ top: 640, behavior: 'instant' });
  });
});
