import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomePage } from './HomePage';
import { SECTIONS } from '@/config/sections';
import { renderWithProviders } from '@/test/render';

describe('HomePage', () => {
  it('renders the name as the only level-1 heading', () => {
    renderWithProviders(<HomePage />);
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(/josé joaquín\s*dias\./i);
  });

  it('renders the sections in config order with their anchors', () => {
    const { container } = renderWithProviders(<HomePage />);
    const ids = [...container.querySelectorAll('main > section, main > div > section')].map(
      (section) => section.id,
    );
    expect(ids).toEqual(SECTIONS.map((section) => section.id));
  });

  it('puts a divider before every section after the intro, alternating direction', () => {
    const { container } = renderWithProviders(<HomePage />);
    const dividers = [...container.querySelectorAll('[data-direction]')];
    expect(dividers).toHaveLength(SECTIONS.length - 1);
    expect(dividers.map((d) => d.getAttribute('data-direction'))).toEqual(['down', 'up', 'down']);
    expect(dividers[0]).toHaveTextContent('00 → 01 / Selected work');
    expect(dividers[1]).toHaveTextContent('01 → 02 / About');
  });

  it('numbers the section labels from the config', () => {
    renderWithProviders(<HomePage />);
    const work = screen.getByRole('region', { name: /selected work/i });
    expect(within(work).getAllByText('01')[0]).toBeInTheDocument();
  });
});
