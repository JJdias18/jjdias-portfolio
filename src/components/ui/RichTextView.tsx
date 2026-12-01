import { Mark } from './Mark';
import type { RichText } from '@/types/content';

/** Renders content RichText: plain strings plus `{ mark }` fragments as highlights. */
export function RichTextView({ value }: { value: RichText }) {
  return (
    <>
      {value.map((part, index) =>
        typeof part === 'string' ? (
          part
        ) : (
          // Content is static, so the index is a stable key.
          <Mark key={index}>{part.mark}</Mark>
        ),
      )}
    </>
  );
}
