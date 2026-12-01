import { screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { routes } from './router';

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  renderWithProviders(<RouterProvider router={router} />, { withRouter: false });
}

describe('routes', () => {
  it('renders the home page at /', async () => {
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      /josé joaquín\s*dias/i,
    );
  });

  it('serves the styleguide in development', async () => {
    renderAt('/dev/styleguide');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('jjdias.com');
    expect(screen.getByText('Palette · crimson')).toBeInTheDocument();
  });
});
