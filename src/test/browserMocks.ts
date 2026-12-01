/**
 * Controllable stand-ins for browser APIs that jsdom does not implement: matchMedia and
 * IntersectionObserver. Installed globally in setup.ts and reset after every test.
 */
import { act } from '@testing-library/react';

// ── matchMedia ────────────────────────────────────────────────────────────

const mediaMatches = new Map<string, boolean>();
const mediaListeners = new Map<string, Set<() => void>>();

/** Makes a media query match (or not) and notifies subscribers. */
export function setMediaQuery(query: string, matches: boolean) {
  mediaMatches.set(query, matches);
  act(() => {
    mediaListeners.get(query)?.forEach((listener) => {
      listener();
    });
  });
}

function matchMedia(query: string): MediaQueryList {
  return {
    media: query,
    get matches() {
      return mediaMatches.get(query) ?? false;
    },
    onchange: null,
    addEventListener: (_type: string, listener: () => void) => {
      const set = mediaListeners.get(query) ?? new Set();
      set.add(listener);
      mediaListeners.set(query, set);
    },
    removeEventListener: (_type: string, listener: () => void) => {
      mediaListeners.get(query)?.delete(listener);
    },
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  } as unknown as MediaQueryList;
}

// ── IntersectionObserver ──────────────────────────────────────────────────

const observers = new Set<MockIntersectionObserver>();

class MockIntersectionObserver {
  readonly targets = new Set<Element>();
  private readonly callback: IntersectionObserverCallback;
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    observers.add(this);
  }
  observe(target: Element) {
    this.targets.add(target);
  }
  unobserve(target: Element) {
    this.targets.delete(target);
  }
  disconnect() {
    this.targets.clear();
    observers.delete(this);
  }
  takeRecords() {
    return [];
  }
  trigger(target: Element, isIntersecting: boolean) {
    const entry = { target, isIntersecting } as IntersectionObserverEntry;
    this.callback([entry], this as unknown as IntersectionObserver);
  }
}

/** Reports `target` as entering or leaving the viewport to every observer watching it. */
export function setIntersecting(target: Element, isIntersecting = true) {
  act(() => {
    for (const observer of [...observers]) {
      if (observer.targets.has(target)) observer.trigger(target, isIntersecting);
    }
  });
}

/** Reports every observed element as visible (or not). */
export function setAllIntersecting(isIntersecting = true) {
  act(() => {
    for (const observer of [...observers]) {
      for (const target of observer.targets) observer.trigger(target, isIntersecting);
    }
  });
}

export function installBrowserMocks() {
  window.matchMedia = matchMedia;
  window.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver;
}

export function resetBrowserMocks() {
  mediaMatches.clear();
  mediaListeners.clear();
  observers.clear();
}
