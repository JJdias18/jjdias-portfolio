import { describe, expect, it } from 'vitest';
import { cx } from './cx';

function stateClasses(isActive: boolean) {
  return cx('a', isActive && 'active', null, undefined, '', 'b');
}

describe('cx', () => {
  it('joins class names with spaces', () => {
    expect(cx('a', 'b', 'c')).toBe('a b c');
  });

  it('skips falsy values', () => {
    expect(stateClasses(false)).toBe('a b');
  });

  it('keeps conditional classes when the condition is true', () => {
    expect(stateClasses(true)).toBe('a active b');
  });
});
