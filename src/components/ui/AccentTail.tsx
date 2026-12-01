const TRAILING_PUNCTUATION = /[.?!]$/;

/**
 * Renders text with its final punctuation mark in the accent colour, as in "Dias." or
 * "in mind?". Text without trailing punctuation is rendered unchanged.
 */
export function AccentTail({ children }: { children: string }) {
  if (!TRAILING_PUNCTUATION.test(children)) {
    return children;
  }
  return (
    <>
      {children.slice(0, -1)}
      <span className="text-accent">{children.slice(-1)}</span>
    </>
  );
}
