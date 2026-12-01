import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { routes } from './router';
import { renderWithProviders } from '@/test/render';

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  renderWithProviders(<RouterProvider router={router} />, { withRouter: false });
  return router;
}

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  document.documentElement.dataset.theme = 'crimson';
});

describe('routes', () => {
  it('renders the home page at /', async () => {
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      /josé joaquín\s*dias/i,
    );
    expect(document.title).toBe('José Joaquín Dias · Software developer');
  });

  it('serves the styleguide in development', async () => {
    renderAt('/dev/styleguide');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('joaquindias.com');
    expect(screen.getByText('Palette · crimson')).toBeInTheDocument();
  });

  it('renders a 404 page for unknown paths', async () => {
    renderAt('/does-not-exist');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Nothing here.');
    expect(screen.getByRole('link', { name: /back to the home page/i })).toHaveAttribute(
      'href',
      '/',
    );
  });
});

describe('project page', () => {
  it('renders the case study of a project', async () => {
    renderAt('/project/brujula-vocacional');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Brújula Vocacional',
    );
    expect(screen.getByText(/214 automated tests/i, { selector: 'li span' })).toBeInTheDocument();
    expect(screen.getAllByRole('figure')).toHaveLength(3);
    expect(document.title).toBe('Brújula Vocacional · José Joaquín Dias');
  });

  it('shows the diagrams for the database project', async () => {
    renderAt('/project/brewery');
    await screen.findByRole('heading', { level: 1 });
    expect(screen.getAllByRole('img', { name: /brewery management system/i })).toHaveLength(3);
  });

  it('links to the previous and next projects, wrapping around', async () => {
    renderAt('/project/brujula-vocacional');
    const nav = await screen.findByRole('navigation', { name: /previous project/i });
    const links = within(nav).getAllByRole('link');
    expect(links[0]).toHaveAttribute('href', '/project/joaquindias-com');
    expect(links[1]).toHaveAttribute('href', '/project/brewery');
  });

  it('falls back to the 404 page for an unknown slug', async () => {
    renderAt('/project/unknown');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Nothing here.');
  });
});

describe('resume page', () => {
  it('is generated from the site content, without the site chrome', async () => {
    renderAt('/resume');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('José Joaquín Dias');
    expect(
      screen.getByRole('heading', { level: 3, name: /brújula vocacional/i }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('hud')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Skip to content' })).toBeNull();
  });

  it('publishes only public contact details', async () => {
    renderAt('/resume');
    await screen.findByRole('heading', { level: 1 });
    expect(document.body).toHaveTextContent('contacto@joaquindias.com');
    expect(document.body).not.toHaveTextContent(/\+506|7108|outlook/i);
  });

  it('switches to the paper theme while open', async () => {
    const router = renderAt('/resume');
    await screen.findByRole('heading', { level: 1 });
    expect(document.documentElement.dataset.theme).toBe('paper');
    await router.navigate('/');
    await screen.findByRole('heading', { level: 1, name: /josé joaquín\s*dias\./i });
    expect(document.documentElement.dataset.theme).toBe('crimson');
  });

  it('prints from the toolbar', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    renderAt('/resume');
    await userEvent.click(await screen.findByRole('button', { name: /print or save as pdf/i }));
    expect(print).toHaveBeenCalledOnce();
  });
});
