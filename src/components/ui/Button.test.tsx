import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('renders a button with type="button" by default', () => {
    render(<Button>Send message</Button>);
    const button = screen.getByRole('button', { name: 'Send message' });
    expect(button).toHaveAttribute('type', 'button');
  });

  it('allows overriding the button type', () => {
    render(<Button type="submit">Send message</Button>);
    expect(screen.getByRole('button', { name: 'Send message' })).toHaveAttribute('type', 'submit');
  });

  it('exposes the label only once to assistive technology', () => {
    render(<Button>View projects</Button>);
    // The rolling copy is aria-hidden, so the accessible name is not duplicated.
    expect(screen.getByRole('button')).toHaveAccessibleName('View projects');
  });

  it('hides the trailing glyph from the accessible name', () => {
    render(
      <Button href="https://github.com" trailing="↗">
        GitHub
      </Button>,
    );
    expect(screen.getByRole('link')).toHaveAccessibleName('GitHub');
  });

  it('renders an anchor when given href', () => {
    render(<Button href="#work">View projects</Button>);
    expect(screen.getByRole('link', { name: 'View projects' })).toHaveAttribute('href', '#work');
  });

  it('renders a router link when given to', () => {
    render(
      <MemoryRouter>
        <Button to="/project/example">View case</Button>
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'View case' })).toHaveAttribute(
      'href',
      '/project/example',
    );
  });

  it.each(['primary', 'secondary', 'ghost', 'accent'] as const)(
    'exposes the %s variant',
    (variant) => {
      render(<Button variant={variant}>Label</Button>);
      expect(screen.getByRole('button')).toHaveAttribute('data-variant', variant);
    },
  );

  it('defaults to the primary variant', () => {
    render(<Button>Label</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'primary');
  });

  it('calls onClick when pressed', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Label</Button>);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
