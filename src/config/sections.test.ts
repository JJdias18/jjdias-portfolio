import { describe, expect, it } from 'vitest';
import { SECTIONS } from './sections';

describe('SECTIONS', () => {
  it('starts with the intro', () => {
    expect(SECTIONS[0]?.id).toBe('intro');
  });

  it('uses each section id once', () => {
    const ids = SECTIONS.map((section) => section.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
