import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Chip } from './Chip';
import { Mark } from './Mark';
import { SectionLabel } from './SectionLabel';
import { StatusPill } from './StatusPill';

describe('SectionLabel', () => {
  it('renders the zero-padded index and the label', () => {
    render(<SectionLabel index={1}>Selected work</SectionLabel>);
    expect(screen.getByText('01')).toBeInTheDocument();
    expect(screen.getByText('Selected work')).toBeInTheDocument();
  });

  it('keeps two-digit indexes as they are', () => {
    render(<SectionLabel index={12}>Contact</SectionLabel>);
    expect(screen.getByText('12')).toBeInTheDocument();
  });
});

describe('Chip', () => {
  it('renders its content', () => {
    render(<Chip>TypeScript</Chip>);
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
  });
});

describe('StatusPill', () => {
  it('renders the status text', () => {
    render(<StatusPill>Open to opportunities</StatusPill>);
    expect(screen.getByText('Open to opportunities')).toBeInTheDocument();
  });

  it('hides the decorative dot from assistive technology', () => {
    const { container } = render(<StatusPill>Open to opportunities</StatusPill>);
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });
});

describe('Mark', () => {
  it('uses the semantic mark element', () => {
    render(<Mark>build systems as software</Mark>);
    expect(screen.getByText('build systems as software').tagName).toBe('MARK');
  });
});
