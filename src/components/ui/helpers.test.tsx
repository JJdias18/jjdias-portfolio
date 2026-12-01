import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AccentTail } from './AccentTail';
import { ResponsiveImage } from './ResponsiveImage';
import { RichTextView } from './RichTextView';

describe('AccentTail', () => {
  it('wraps the final punctuation mark', () => {
    const { container } = render(<AccentTail>Selected work.</AccentTail>);
    expect(container.querySelector('span')).toHaveTextContent('.');
    expect(container).toHaveTextContent('Selected work.');
  });

  it('leaves text without trailing punctuation untouched', () => {
    const { container } = render(<AccentTail>Hello</AccentTail>);
    expect(container.querySelector('span')).toBeNull();
  });
});

describe('RichTextView', () => {
  it('renders marked fragments as <mark>', () => {
    render(
      <p>
        <RichTextView value={['I care about ', { mark: 'quality' }, '.']} />
      </p>,
    );
    expect(screen.getByText('quality').tagName).toBe('MARK');
    expect(screen.getByText(/I care about/)).toHaveTextContent('I care about quality.');
  });
});

describe('ResponsiveImage', () => {
  it('builds a width-based srcset and lazy-loads by default', () => {
    render(
      <ResponsiveImage
        src="/images/projects/demo/home"
        widths={[720, 1440]}
        width={1440}
        height={900}
        alt="Demo"
        sizes="100vw"
      />,
    );
    const image = screen.getByAltText('Demo');
    expect(image).toHaveAttribute(
      'srcset',
      '/images/projects/demo/home-720.webp 720w, /images/projects/demo/home-1440.webp 1440w',
    );
    expect(image).toHaveAttribute('src', '/images/projects/demo/home-1440.webp');
    expect(image).toHaveAttribute('loading', 'lazy');
    expect(image).toHaveAttribute('width', '1440');
  });
});
