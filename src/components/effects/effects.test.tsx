import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DecodeText } from './DecodeText';
import { Hud } from './Hud';
import { NeonDivider } from './NeonDivider';
import { PerspectiveGrid } from './PerspectiveGrid';
import { StackCrown } from './StackCrown';
import { TiltPreview } from './TiltPreview';
import { WordSlider } from './WordSlider';
import { BrowserPreview } from '@/components/work/BrowserPreview';
import { profile } from '@/content';
import { REDUCED_MOTION_QUERY, TOUCH_QUERY } from '@/hooks/useMediaQuery';
import { setAllIntersecting, setIntersecting, setMediaQuery } from '@/test/browserMocks';
import { renderWithProviders } from '@/test/render';
import type { ScreenAsset } from '@/types/content';

describe('TiltPreview', () => {
  it('tilts by default', () => {
    renderWithProviders(<TiltPreview>content</TiltPreview>);
    expect(screen.getByText('content').closest('[data-tilt]')).toHaveAttribute('data-tilt', 'on');
  });

  it('is off with reduced motion', () => {
    setMediaQuery(REDUCED_MOTION_QUERY, true);
    renderWithProviders(<TiltPreview>content</TiltPreview>);
    expect(screen.getByText('content').closest('[data-tilt]')).toHaveAttribute('data-tilt', 'off');
  });

  it('is off on touch screens', () => {
    setMediaQuery(TOUCH_QUERY, true);
    renderWithProviders(<TiltPreview>content</TiltPreview>);
    expect(screen.getByText('content').closest('[data-tilt]')).toHaveAttribute('data-tilt', 'off');
  });
});

describe('NeonDivider and PerspectiveGrid', () => {
  it('pause their animations while off screen', () => {
    const { container } = renderWithProviders(
      <NeonDivider from={0} to={1} label="Work" hint="Scroll" direction="down" />,
    );
    const divider = container.querySelector('[data-direction]');
    expect(divider).toHaveAttribute('data-fx-paused', 'true');
    setAllIntersecting(true);
    expect(divider).toHaveAttribute('data-fx-paused', 'false');
  });

  it('simplifies the grid on touch screens', () => {
    setMediaQuery(TOUCH_QUERY, true);
    renderWithProviders(<PerspectiveGrid />);
    expect(screen.getByTestId('perspective-grid')).toHaveAttribute('data-touch', 'true');
  });
});

describe('DecodeText', () => {
  let frames: FrameRequestCallback[] = [];
  let now = 0;

  beforeEach(() => {
    frames = [];
    now = 0;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
    vi.spyOn(performance, 'now').mockImplementation(() => now);
  });

  function runFrame(at: number) {
    now = at;
    const pending = frames;
    frames = [];
    act(() => {
      for (const callback of pending) callback(at);
    });
  }

  it('always exposes the real text to assistive technology', () => {
    const { container } = renderWithProviders(<DecodeText text="Selected work" />);
    expect(container.querySelector('.sr-only')).toHaveTextContent('Selected work');
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('scrambles once when it enters the viewport, then resolves', () => {
    const { container } = renderWithProviders(<DecodeText text="Selected work" />);
    const visual = container.querySelector('[aria-hidden="true"]');
    expect(visual).toHaveTextContent('Selected work');

    if (!visual) throw new Error('missing visual text');
    setIntersecting(visual, true);
    runFrame(100);
    expect(visual.textContent).not.toBe('Selected work');
    expect(visual.textContent).toHaveLength('Selected work'.length);

    runFrame(1100);
    expect(visual).toHaveTextContent('Selected work');
  });

  it('shows the final text immediately with reduced motion', () => {
    setMediaQuery(REDUCED_MOTION_QUERY, true);
    const { container } = renderWithProviders(<DecodeText text="Contact" />);
    const visual = container.querySelector('[aria-hidden="true"]');
    if (!visual) throw new Error('missing visual text');
    setIntersecting(visual, true);
    expect(frames).toHaveLength(0);
    expect(visual).toHaveTextContent('Contact');
  });
});

describe('WordSlider', () => {
  const words = ['Web apps', 'APIs', 'Databases', 'Tests'];

  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const activeWord = (container: HTMLElement) =>
    container.querySelector('.text-accent')?.textContent;

  it('gives screen readers the plain list once', () => {
    renderWithProviders(<WordSlider words={words} />);
    expect(screen.getByText('Web apps, APIs, Databases, Tests')).toHaveClass('sr-only');
  });

  it('advances every 2.6s while on screen', () => {
    const { container } = renderWithProviders(<WordSlider words={words} />);
    expect(activeWord(container)).toBe('Web apps');
    setAllIntersecting(true);
    act(() => {
      vi.advanceTimersByTime(2600);
    });
    expect(activeWord(container)).toBe('APIs');
  });

  it('stays still with reduced motion', () => {
    setMediaQuery(REDUCED_MOTION_QUERY, true);
    const { container } = renderWithProviders(<WordSlider words={words} />);
    setAllIntersecting(true);
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(activeWord(container)).toBe('Web apps');
  });
});

describe('BrowserPreview', () => {
  const screens: ScreenAsset[] = ['a', 'b', 'c'].map((id) => ({
    id,
    src: `/images/demo/${id}`,
    widths: [720, 1440],
    width: 1440,
    height: 900,
  }));
  const alts = { a: 'Screen A', b: 'Screen B', c: 'Screen C' };

  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const current = () =>
    screen
      .getAllByRole('button', { name: /show image/i })
      .findIndex((button) => button.getAttribute('aria-current') === 'true');

  it('cycles screenshots while on screen and lets users pick one', () => {
    renderWithProviders(<BrowserPreview url="demo.com" screens={screens} alts={alts} />);
    setAllIntersecting(true);
    act(() => {
      vi.advanceTimersByTime(2600);
    });
    expect(current()).toBe(1);

    fireEvent.click(screen.getByRole('button', { name: 'Show image 3 of 3' }));
    expect(current()).toBe(2);
  });

  it('does not auto-advance with reduced motion', () => {
    setMediaQuery(REDUCED_MOTION_QUERY, true);
    renderWithProviders(<BrowserPreview url="demo.com" screens={screens} alts={alts} />);
    setAllIntersecting(true);
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(current()).toBe(0);
  });
});

describe('StackCrown', () => {
  it('lists every technology by name', () => {
    renderWithProviders(<StackCrown items={profile.crown} label="Tools" />);
    const list = screen.getByRole('list', { name: 'Tools' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(profile.crown.length);
    expect(within(list).getByText('PostgreSQL')).toBeInTheDocument();
  });
});

describe('Hud', () => {
  it('shows the location and a session clock, hidden from assistive technology', () => {
    renderWithProviders(<Hud />);
    const hud = screen.getByTestId('hud');
    expect(hud).toHaveAttribute('aria-hidden', 'true');
    expect(hud).toHaveTextContent('Costa Rica · UTC−6');
    expect(hud).toHaveTextContent('00:00:00:00');
  });

  it('names the section crossing the middle of the viewport', () => {
    renderWithProviders(
      <>
        <section id="intro" />
        <section id="about" />
        <Hud />
      </>,
    );
    const about = document.getElementById('about');
    if (!about) throw new Error('missing section');
    setIntersecting(about, true);
    expect(screen.getByTestId('hud-section')).toHaveTextContent('02 / 03 · About');
  });
});
