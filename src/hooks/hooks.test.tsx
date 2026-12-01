import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { useRef } from 'react';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useActiveSection } from './useActiveSection';
import { useCycle } from './useCycle';
import { useInView } from './useInView';
import { REDUCED_MOTION_QUERY, useMediaQuery } from './useMediaQuery';
import { usePointerTilt } from './usePointerTilt';
import { scrollFraction } from './useScrollProgress';
import { setIntersecting, setMediaQuery } from '@/test/browserMocks';

describe('useMediaQuery', () => {
  it('follows changes of the media query', () => {
    const { result } = renderHook(() => useMediaQuery(REDUCED_MOTION_QUERY));
    expect(result.current).toBe(false);
    setMediaQuery(REDUCED_MOTION_QUERY, true);
    expect(result.current).toBe(true);
  });
});

function InViewProbe({ once = false }: { once?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once });
  return <div ref={ref} data-testid="probe" data-in-view={inView} />;
}

describe('useInView', () => {
  it('reports entering and leaving the viewport', () => {
    render(<InViewProbe />);
    const probe = screen.getByTestId('probe');
    expect(probe).toHaveAttribute('data-in-view', 'false');
    setIntersecting(probe, true);
    expect(probe).toHaveAttribute('data-in-view', 'true');
    setIntersecting(probe, false);
    expect(probe).toHaveAttribute('data-in-view', 'false');
  });

  it('stays true after the first entry with `once`', () => {
    render(<InViewProbe once />);
    const probe = screen.getByTestId('probe');
    setIntersecting(probe, true);
    setIntersecting(probe, false);
    expect(probe).toHaveAttribute('data-in-view', 'true');
  });
});

function TiltProbe({ enabled }: { enabled: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  usePointerTilt(ref, { enabled });
  return <div ref={ref} data-testid="tilt" />;
}

describe('usePointerTilt', () => {
  beforeEach(() => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0);
      return 1;
    });
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 100,
    } as DOMRect);
  });

  it('writes the tilt as CSS variables without re-rendering', () => {
    render(<TiltProbe enabled />);
    const element = screen.getByTestId('tilt');
    // Pointer at the right edge, vertical centre: full Y rotation, no X rotation.
    fireEvent.pointerMove(element, { clientX: 200, clientY: 50, pointerType: 'mouse' });
    expect(element.style.getPropertyValue('--tilt-ry')).toBe('16.00deg');
    expect(element.style.getPropertyValue('--tilt-rx')).toMatch(/^-?0\.00deg$/);
    expect(element.style.getPropertyValue('--tilt-scale')).toBe('1.03');

    fireEvent.pointerLeave(element);
    expect(element.style.getPropertyValue('--tilt-ry')).toBe('0deg');
    expect(element.style.getPropertyValue('--tilt-scale')).toBe('1');
  });

  it('ignores touch input', () => {
    render(<TiltProbe enabled />);
    const element = screen.getByTestId('tilt');
    fireEvent.pointerMove(element, { clientX: 200, clientY: 50, pointerType: 'touch' });
    expect(element.style.getPropertyValue('--tilt-ry')).toBe('');
  });

  it('does nothing when disabled', () => {
    render(<TiltProbe enabled={false} />);
    const element = screen.getByTestId('tilt');
    fireEvent.pointerMove(element, { clientX: 200, clientY: 50, pointerType: 'mouse' });
    expect(element.style.getPropertyValue('--tilt-ry')).toBe('');
  });
});

describe('useCycle', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('advances and wraps while running', () => {
    const { result } = renderHook(() => useCycle(3, 1000, true));
    expect(result.current[0]).toBe(0);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current[0]).toBe(1);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current[0]).toBe(0);
  });

  it('stays put when not running', () => {
    const { result } = renderHook(() => useCycle(3, 1000, false));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current[0]).toBe(0);
  });
});

function ActiveProbe() {
  const active = useActiveSection(['intro', 'about']);
  return <p data-testid="active">{active ?? 'none'}</p>;
}

function HomeWithSections() {
  return (
    <>
      <section id="intro" />
      <section id="about" />
      <Link to="/resume">Resume</Link>
    </>
  );
}

describe('useActiveSection', () => {
  function renderAt(path: string) {
    render(
      <MemoryRouter initialEntries={[path]}>
        <ActiveProbe />
        <Routes>
          <Route path="/" element={<HomeWithSections />} />
          <Route path="/resume" element={<p>Resume page</p>} />
        </Routes>
      </MemoryRouter>,
    );
  }

  function section(id: string) {
    const element = document.getElementById(id);
    if (!element) throw new Error(`missing #${id}`);
    return element;
  }

  it('reports the section crossing the middle of the viewport', () => {
    renderAt('/');
    expect(screen.getByTestId('active')).toHaveTextContent('none');
    setIntersecting(section('about'), true);
    expect(screen.getByTestId('active')).toHaveTextContent('about');
  });

  it('keeps the last section while the middle of the viewport is between sections', () => {
    renderAt('/');
    setIntersecting(section('about'), true);
    setIntersecting(section('about'), false);
    expect(screen.getByTestId('active')).toHaveTextContent('about');
  });

  it('returns null after navigating to a page without those sections', () => {
    renderAt('/');
    setIntersecting(section('about'), true);
    fireEvent.click(screen.getByRole('link', { name: 'Resume' }));
    expect(screen.getByText('Resume page')).toBeInTheDocument();
    expect(screen.getByTestId('active')).toHaveTextContent('none');
  });
});

describe('scrollFraction', () => {
  it('is the scrolled share of the scrollable height, clamped to 0–1', () => {
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(3000);
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(1000);
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(500);
    expect(scrollFraction()).toBe(0.25);
  });
});
