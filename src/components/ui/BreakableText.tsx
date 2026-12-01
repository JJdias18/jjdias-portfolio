import { Fragment } from 'react';

interface BreakableTextProps {
  children: string;
}

/**
 * Lets long single-word titles such as domain names wrap before each inner dot
 * ("joaquindias" / ".com") instead of overflowing narrow screens. Adds <wbr> elements only,
 * so the text read by assistive technology is unchanged.
 */
export function BreakableText({ children }: BreakableTextProps) {
  const parts = children.split(/(?=\.\w)/);
  return parts.map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}
