import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  it('renders the name as the main heading', () => {
    renderWithProviders(<HomePage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/josé joaquín\s*dias\./i);
  });

  it('renders the hero copy of the active locale', () => {
    renderWithProviders(<HomePage />, { locale: 'es' });
    expect(screen.getByText('desarrollador de software · costa rica')).toBeInTheDocument();
  });
});
