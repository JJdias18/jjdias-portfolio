import { describe, expect, it } from 'vitest';
import { padIndex } from './format';

describe('padIndex', () => {
  it('pads single digits to two characters', () => {
    expect(padIndex(1)).toBe('01');
  });

  it('keeps numbers that already fill the width', () => {
    expect(padIndex(12)).toBe('12');
  });

  it('supports a custom width', () => {
    expect(padIndex(7, 3)).toBe('007');
  });
});
