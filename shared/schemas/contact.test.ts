import { describe, expect, it } from 'vitest';
import { contactFieldsSchema, contactRequestSchema } from './contact';

const fields = {
  name: '  Ada Lovelace ',
  email: 'ada@example.com',
  message: 'Hello, I would like to talk.',
};

describe('contactFieldsSchema', () => {
  it('accepts valid fields and trims them', () => {
    const result = contactFieldsSchema.parse(fields);
    expect(result.name).toBe('Ada Lovelace');
  });

  it.each([
    ['name', { ...fields, name: '   ' }],
    ['name', { ...fields, name: 'x'.repeat(101) }],
    ['email', { ...fields, email: 'ada@' }],
    ['message', { ...fields, message: 'too short' }],
    ['message', { ...fields, message: 'x'.repeat(5001) }],
  ])('rejects an invalid %s', (field, input) => {
    const result = contactFieldsSchema.safeParse(input);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path[0]).toBe(field);
  });
});

describe('contactRequestSchema', () => {
  it('requires a Turnstile token and defaults the honeypot and locale', () => {
    expect(contactRequestSchema.safeParse(fields).success).toBe(false);
    const result = contactRequestSchema.parse({ ...fields, turnstileToken: 'token' });
    expect(result.website).toBe('');
    expect(result.locale).toBe('en');
  });

  it('only accepts supported locales', () => {
    const result = contactRequestSchema.safeParse({
      ...fields,
      turnstileToken: 'token',
      locale: 'fr',
    });
    expect(result.success).toBe(false);
  });
});
