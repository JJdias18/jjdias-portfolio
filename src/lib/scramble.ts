const POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>';

/**
 * Frame of the decoding effect. Characters resolve left to right as `progress` goes from 0 to 1;
 * unresolved ones are random symbols. Spaces are kept so word shapes stay readable.
 */
export function scrambleText(text: string, progress: number, random: () => number = Math.random) {
  const length = text.length;
  return Array.from(text)
    .map((char, index) => {
      if (char === ' ') return char;
      // The first 20% is fully scrambled; then each character resolves in turn.
      const resolveAt = 0.2 + 0.8 * (index / length);
      return progress >= resolveAt ? char : (POOL[Math.floor(random() * POOL.length)] ?? char);
    })
    .join('');
}
