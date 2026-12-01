import { json, methodNotAllowed } from '../lib/responses';
import { hashIp, isRateLimited, RATE_LIMIT } from '../lib/rate-limit';
import type { ContactNotifier } from '../lib/notify';
import type { TurnstileVerifier } from '../lib/turnstile';
import {
  contactRequestSchema,
  type ContactErrorResponse,
  type ContactField,
  type ContactSuccessResponse,
} from '../../shared/schemas/contact';

/** Larger bodies are rejected before parsing. */
const MAX_BODY_BYTES = 16 * 1024;

export interface ContactDeps {
  verifyTurnstile: TurnstileVerifier;
  /** Tells the owner about a stored message. */
  notify: ContactNotifier;
  /** Keeps background work alive after the response (`ctx.waitUntil`). */
  waitUntil: (task: Promise<unknown>) => void;
}

function failure(error: ContactErrorResponse['error'], status: number, fields?: ContactField[]) {
  const body: ContactErrorResponse = { ok: false, error, ...(fields ? { fields } : {}) };
  return json(body, status);
}

/**
 * POST /api/contact. Order of checks, cheapest first:
 * 1. method, size and JSON shape (shared Zod schema);
 * 2. honeypot: a filled hidden field gets a fake success and nothing is stored;
 * 3. rate limit per sender (salted IP hash, counted in D1);
 * 4. Turnstile token, verified with Cloudflare;
 * 5. store the message;
 * 6. notify the owner in the background: the visitor never waits for the email, and a failed
 *    email does not fail the request because the message is already stored.
 */
export async function handleContact(
  request: Request,
  env: Env,
  { verifyTurnstile, notify, waitUntil }: ContactDeps,
): Promise<Response> {
  if (request.method !== 'POST') return methodNotAllowed(['POST']);

  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > MAX_BODY_BYTES) {
    return failure('validation', 413);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch {
    return failure('validation', 400);
  }

  const parsed = contactRequestSchema.safeParse(payload);
  if (!parsed.success) {
    const fields = [
      ...new Set(
        parsed.error.issues
          .map((issue) => issue.path[0])
          .filter((key): key is ContactField => ['name', 'email', 'message'].includes(String(key))),
      ),
    ];
    return failure('validation', 400, fields);
  }
  const data = parsed.data;

  const success: ContactSuccessResponse = { ok: true };
  if (data.website !== '') {
    // Bots get the same answer as people, so they cannot tell they were filtered.
    return json(success, 201);
  }

  const ip = request.headers.get('CF-Connecting-IP');
  const ipHash = await hashIp(ip ?? 'unknown', env.IP_HASH_SALT);
  if (await isRateLimited(env.DB, ipHash)) {
    return json({ ok: false, error: 'rate_limited' } satisfies ContactErrorResponse, 429, {
      'Retry-After': String(RATE_LIMIT.windowMinutes * 60),
    });
  }

  if (!(await verifyTurnstile(data.turnstileToken, ip))) {
    return failure('turnstile', 403);
  }

  try {
    await env.DB.prepare(
      `INSERT INTO contact_messages (name, email, message, locale, ip_hash, user_agent)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`,
    )
      .bind(
        data.name,
        data.email,
        data.message,
        data.locale,
        ipHash,
        request.headers.get('User-Agent')?.slice(0, 300) ?? null,
      )
      .run();
  } catch {
    return failure('server', 500);
  }

  waitUntil(
    notify({ name: data.name, email: data.email, message: data.message, locale: data.locale }),
  );

  return json(success, 201);
}
