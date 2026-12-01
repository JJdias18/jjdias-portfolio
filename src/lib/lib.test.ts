import { describe, expect, it } from 'vitest';
import { fillTemplate, formatSessionClock } from './format';
import { scrambleText } from './scramble';

describe('formatSessionClock', () => {
  it('formats elapsed time as 00:hh:mm:ss', () => {
    expect(formatSessionClock(0)).toBe('00:00:00:00');
    expect(formatSessionClock(3_723_000)).toBe('00:01:02:03');
  });

  it('never shows negative time', () => {
    expect(formatSessionClock(-5000)).toBe('00:00:00:00');
  });
});

describe('fillTemplate', () => {
  it('replaces known placeholders and keeps unknown ones', () => {
    expect(fillTemplate('Image {current} of {total}', { current: 2, total: 3 })).toBe(
      'Image 2 of 3',
    );
    expect(fillTemplate('{missing}', {})).toBe('{missing}');
  });
});

describe('scrambleText', () => {
  const alwaysZero = () => 0;

  it('scrambles every character at the start, keeping spaces', () => {
    expect(scrambleText('AB CD', 0, alwaysZero)).toBe('AA AA');
  });

  it('resolves characters left to right', () => {
    const frame = scrambleText('ABCD', 0.65, alwaysZero);
    expect(frame.startsWith('ABC')).toBe(true);
    expect(frame.endsWith('A')).toBe(true);
  });

  it('shows the final text at the end', () => {
    expect(scrambleText('Selected work', 1)).toBe('Selected work');
  });
});
