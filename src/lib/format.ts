/** Formats an index as a zero-padded label, e.g. 1 → "01". */
export function padIndex(value: number, width = 2): string {
  return String(value).padStart(width, '0');
}

/** Session clock for the HUD: "00:hh:mm:ss" from elapsed milliseconds. */
export function formatSessionClock(elapsedMs: number): string {
  const total = Math.max(0, Math.floor(elapsedMs / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const seconds = total % 60;
  return `00:${padIndex(hours)}:${padIndex(minutes)}:${padIndex(seconds)}`;
}

/** Fills `{name}` placeholders in a content template, e.g. "Image {current} of {total}". */
export function fillTemplate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
