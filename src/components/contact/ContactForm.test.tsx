import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactForm } from './ContactForm';
import { renderWithProviders } from '@/test/render';

/** Stub of the Turnstile client that solves the challenge immediately. */
function installTurnstile(token: string | null = 'test-token') {
  const turnstile: Turnstile = {
    render: vi.fn((_container: HTMLElement, options: TurnstileRenderOptions) => {
      if (token) options.callback?.(token);
      return `widget-${Math.random()}`;
    }),
    reset: vi.fn(),
    remove: vi.fn(),
  };
  window.turnstile = turnstile;
  return turnstile;
}

async function fillValidForm() {
  await userEvent.type(screen.getByLabelText('Name'), 'Ada Lovelace');
  await userEvent.type(screen.getByLabelText('Email'), 'ada@example.com');
  await userEvent.type(screen.getByLabelText('Message'), 'I would like to talk about a role.');
}

function mockFetch(body: unknown, status = 200) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(body, { status }));
}

beforeEach(() => {
  installTurnstile();
});

afterEach(() => {
  delete window.turnstile;
});

describe('ContactForm', () => {
  it('shows accessible field errors and does not send an invalid form', async () => {
    const fetchSpy = mockFetch({ ok: true });
    renderWithProviders(<ContactForm />);
    await userEvent.type(screen.getByLabelText('Email'), 'not-an-email');
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }));

    const email = screen.getByLabelText('Email');
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAccessibleDescription('Enter a valid email address.');
    expect(screen.getByLabelText('Name')).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Some fields need attention.');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('sends the message with the Turnstile token and locale', async () => {
    const fetchSpy = mockFetch({ ok: true }, 201);
    renderWithProviders(<ContactForm />, { locale: 'es' });
    await userEvent.type(screen.getByLabelText('Nombre'), 'Ada Lovelace');
    await userEvent.type(screen.getByLabelText('Correo'), 'ada@example.com');
    await userEvent.type(screen.getByLabelText('Mensaje'), 'Me gustaría hablar sobre un puesto.');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('¡Gracias!');
    });
    const [url, init] = fetchSpy.mock.calls[0] ?? [];
    expect(url).toBe('/api/contact');
    expect(JSON.parse(init?.body as string)).toMatchObject({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      turnstileToken: 'test-token',
      website: '',
      locale: 'es',
    });
    expect(screen.getByLabelText('Nombre')).toHaveValue('');
  });

  it('asks to complete the security check when there is no token', async () => {
    installTurnstile(null);
    const fetchSpy = mockFetch({ ok: true });
    renderWithProviders(<ContactForm />);
    await fillValidForm();
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect(screen.getByRole('status')).toHaveTextContent('complete the security check');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it.each([
    ['rate_limited', 429, 'Too many messages'],
    ['turnstile', 403, 'complete the security check'],
    ['server', 500, 'Something went wrong'],
  ])('explains a %s error from the API', async (error, status, text) => {
    mockFetch({ ok: false, error }, status);
    renderWithProviders(<ContactForm />);
    await fillValidForm();
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }));
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(text);
    });
  });

  it('reports network failures', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));
    renderWithProviders(<ContactForm />);
    await fillValidForm();
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }));
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('could not be sent');
    });
  });

  it('renders a fresh challenge after each attempt (tokens are single use)', async () => {
    const turnstile = installTurnstile();
    mockFetch({ ok: true }, 201);
    renderWithProviders(<ContactForm />);
    await fillValidForm();
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }));
    await waitFor(() => {
      expect(turnstile.render).toHaveBeenCalledTimes(2);
    });
    expect(turnstile.remove).toHaveBeenCalled();
  });

  it('hides the honeypot from people and assistive technology', () => {
    const { container } = renderWithProviders(<ContactForm />);
    const honeypot = container.querySelector('input[name="website"]');
    expect(honeypot).toHaveAttribute('tabindex', '-1');
    expect(honeypot?.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
