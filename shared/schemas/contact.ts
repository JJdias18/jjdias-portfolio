import { z } from 'zod/mini';

/**
 * Contact form contract, shared by the browser (validation before sending) and the Worker
 * (authoritative validation). Error messages are not defined here: the client maps each
 * field to localized copy.
 *
 * Uses `zod/mini`, Zod's tree-shakable functional API, so the client bundle only includes the
 * validators this schema uses.
 */

export const CONTACT_LIMITS = {
  nameMax: 100,
  emailMax: 254,
  messageMin: 10,
  messageMax: 5000,
  turnstileTokenMax: 2048,
} as const;

/** Fields a person fills in. */
export const contactFieldsSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(1), z.maxLength(CONTACT_LIMITS.nameMax)),
  email: z.email().check(z.trim(), z.maxLength(CONTACT_LIMITS.emailMax)),
  message: z
    .string()
    .check(
      z.trim(),
      z.minLength(CONTACT_LIMITS.messageMin),
      z.maxLength(CONTACT_LIMITS.messageMax),
    ),
});

/** Full request body accepted by POST /api/contact. */
export const contactRequestSchema = z.extend(contactFieldsSchema, {
  /** Honeypot: hidden from people, so any value means a bot filled the form. */
  website: z._default(z.optional(z.string().check(z.maxLength(200))), ''),
  turnstileToken: z.string().check(z.minLength(1), z.maxLength(CONTACT_LIMITS.turnstileTokenMax)),
  locale: z._default(z.optional(z.enum(['en', 'es'])), 'en'),
});

export type ContactFields = z.infer<typeof contactFieldsSchema>;
export type ContactRequest = z.input<typeof contactRequestSchema>;
export type ContactField = keyof ContactFields;

/** Error codes returned by the API. */
export type ContactErrorCode = 'validation' | 'turnstile' | 'rate_limited' | 'server';

export interface ContactErrorResponse {
  ok: false;
  error: ContactErrorCode;
  /** Present for validation errors: the invalid fields. */
  fields?: ContactField[];
}

export interface ContactSuccessResponse {
  ok: true;
}

export type ContactResponse = ContactSuccessResponse | ContactErrorResponse;
