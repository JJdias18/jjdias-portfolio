import { expect, test, type Page } from '@playwright/test';
import { stubContactApi, stubTurnstile } from './support/stubs.ts';

async function fillForm(page: Page) {
  const form = page.locator('#contact form');
  await form.getByLabel('Name').fill('Ada Lovelace');
  await form.getByLabel('Email').fill('ada@example.com');
  await form.getByLabel('Message').fill('I would like to talk about a role on my team.');
  return form;
}

test.beforeEach(async ({ page }) => {
  await stubTurnstile(page);
});

test('shows field errors without calling the API', async ({ page }) => {
  const requests = await stubContactApi(page, { status: 201, body: { ok: true } });
  await page.goto('/#contact');
  const form = page.locator('#contact form');

  await form.getByLabel('Email').fill('not-an-email');
  await form.getByRole('button', { name: 'Send message' }).click();

  await expect(form.getByLabel('Name')).toBeFocused();
  await expect(form.getByLabel('Name')).toHaveAttribute('aria-invalid', 'true');
  await expect(form.getByLabel('Email')).toHaveAccessibleDescription(
    'Enter a valid email address.',
  );
  await expect(form.getByRole('status')).toHaveText('Some fields need attention.');
  expect(requests).toHaveLength(0);
});

test('sends the message with a Turnstile token and confirms it', async ({ page }) => {
  const requests = await stubContactApi(page, { status: 201, body: { ok: true } });
  await page.goto('/#contact');
  const form = await fillForm(page);

  await form.getByRole('button', { name: 'Send message' }).click();

  await expect(form.getByRole('status')).toHaveText(
    'Thanks! Your message was sent. I will get back to you soon.',
  );
  expect(requests).toHaveLength(1);
  expect(requests[0]?.postDataJSON()).toEqual({
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    message: 'I would like to talk about a role on my team.',
    website: '',
    turnstileToken: 'e2e-token-1',
    locale: 'en',
  });
  await expect(form.getByLabel('Name')).toHaveValue('');
});

test('explains a rate limit from the server', async ({ page }) => {
  await stubContactApi(page, { status: 429, body: { ok: false, error: 'rate_limited' } });
  await page.goto('/#contact');
  const form = await fillForm(page);

  await form.getByRole('button', { name: 'Send message' }).click();

  await expect(form.getByRole('status')).toHaveText(
    'Too many messages from your connection. Please try again in an hour.',
  );
  // The message is kept so the visitor does not lose it.
  await expect(form.getByLabel('Message')).not.toHaveValue('');
});
