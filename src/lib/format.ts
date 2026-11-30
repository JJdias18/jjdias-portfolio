/** Formats an index as a zero-padded label, e.g. 1 → "01". */
export function padIndex(value: number, width = 2): string {
  return String(value).padStart(width, '0');
}
