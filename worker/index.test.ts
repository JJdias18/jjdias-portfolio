import { env, exports } from 'cloudflare:workers';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hashIp, isRateLimited, RATE_LIMIT } from './lib/rate-limit';
import { createTurnstileVerifier, type TurnstileVerifier } from './lib/turnstile';
import { handleContact } from './routes/contact';
import type { ContactRequest } from '../shared/schemas/contact';

const valid: ContactRequest = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  message: 'Hello! I would like to talk about an internship.',
  turnstileToken: 'XXXX.DUMMY.TOKEN.XXXX',
};

function contactRequest(body: unknown, ip = '203.0.113.7') {
  return new Request('https://joaquindias.com/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

const pass: TurnstileVerifier = () => Promise.resolve(true);
const fail: TurnstileVerifier = () => Promise.resolve(false);

async function storedMessages() {
  const { results } = await env.DB.prepare('SELECT * FROM contact_messages').all();
  return results;
}

beforeEach(async () => {
  await env.DB.exec('DELETE FROM contact_messages');
});

describe('routing', () => {
  it('reports health', async () => {
    const response = await exports.default.fetch('https://joaquindias.com/api/health');
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok' });
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });

  it('sends security headers with every API response', async () => {
    const response = await exports.default.fetch('https://joaquindias.com/api/health');
    expect(response.headers.get('Content-Security-Policy')).toBe(
      "default-src 'none'; frame-ancestors 'none'",
    );
    expect(response.headers.get('Strict-Transport-Security')).toContain('max-age=31536000');
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(response.headers.get('Referrer-Policy')).toBe('no-referrer');
  });

  it('returns JSON 404 for unknown API routes', async () => {
    const response = await exports.default.fetch('https://joaquindias.com/api/nope');
    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ ok: false, error: 'not_found' });
  });

  it('rejects unsupported methods', async () => {
    const response = await exports.default.fetch('https://joaquindias.com/api/contact');
    expect(response.status).toBe(405);
    expect(response.headers.get('Allow')).toBe('POST');
  });
});

describe('POST /api/contact', () => {
  it('stores a valid message and answers 201', async () => {
    const response = await handleContact(contactRequest(valid), env, { verifyTurnstile: pass });
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true });

    const rows = await storedMessages();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ name: 'Ada Lovelace', email: 'ada@example.com', locale: 'en' });
  });

  it('never stores the raw IP address', async () => {
    await handleContact(contactRequest(valid), env, { verifyTurnstile: pass });
    const [row] = await storedMessages();
    expect(JSON.stringify(row)).not.toContain('203.0.113.7');
    expect(row?.ip_hash).toBe(await hashIp('203.0.113.7', env.IP_HASH_SALT));
  });

  it('rejects invalid fields with the list of fields', async () => {
    const response = await handleContact(
      contactRequest({ ...valid, email: 'not-an-email', message: 'short' }),
      env,
      { verifyTurnstile: pass },
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      ok: false,
      error: 'validation',
      fields: ['email', 'message'],
    });
    expect(await storedMessages()).toHaveLength(0);
  });

  it('rejects malformed JSON and oversized bodies', async () => {
    const malformed = await handleContact(contactRequest('{nope'), env, { verifyTurnstile: pass });
    expect(malformed.status).toBe(400);

    const huge = await handleContact(
      contactRequest({ ...valid, message: 'x'.repeat(20_000) }),
      env,
      { verifyTurnstile: pass },
    );
    expect(huge.status).toBe(413);
  });

  it('accepts but discards honeypot submissions without checking Turnstile', async () => {
    const verify = vi.fn(pass);
    const response = await handleContact(
      contactRequest({ ...valid, website: 'https://spam.example' }),
      env,
      { verifyTurnstile: verify },
    );
    expect(response.status).toBe(201);
    expect(verify).not.toHaveBeenCalled();
    expect(await storedMessages()).toHaveLength(0);
  });

  it('rejects a failed Turnstile challenge', async () => {
    const response = await handleContact(contactRequest(valid), env, { verifyTurnstile: fail });
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: 'turnstile' });
    expect(await storedMessages()).toHaveLength(0);
  });

  it('passes the visitor IP to Turnstile', async () => {
    const verify = vi.fn(pass);
    await handleContact(contactRequest(valid), env, { verifyTurnstile: verify });
    expect(verify).toHaveBeenCalledWith(valid.turnstileToken, '203.0.113.7');
  });

  it(`rate limits after ${RATE_LIMIT.max} messages per hour from the same sender`, async () => {
    for (let i = 0; i < RATE_LIMIT.max; i += 1) {
      const ok = await handleContact(contactRequest(valid), env, { verifyTurnstile: pass });
      expect(ok.status).toBe(201);
    }
    const limited = await handleContact(contactRequest(valid), env, { verifyTurnstile: pass });
    expect(limited.status).toBe(429);
    expect(limited.headers.get('Retry-After')).toBe('3600');

    // Other senders are not affected.
    const other = await handleContact(contactRequest(valid, '198.51.100.9'), env, {
      verifyTurnstile: pass,
    });
    expect(other.status).toBe(201);
  });
});

describe('isRateLimited', () => {
  it('only counts messages inside the window', async () => {
    const ipHash = await hashIp('192.0.2.1', env.IP_HASH_SALT);
    for (let i = 0; i < RATE_LIMIT.max; i += 1) {
      await env.DB.prepare(
        `INSERT INTO contact_messages (name, email, message, ip_hash, created_at)
         VALUES ('a', 'a@example.com', 'old message', ?1, '2020-01-01T00:00:00.000Z')`,
      )
        .bind(ipHash)
        .run();
    }
    expect(await isRateLimited(env.DB, ipHash)).toBe(false);
  });
});

describe('createTurnstileVerifier', () => {
  it('posts the token, secret and IP to siteverify', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(Response.json({ success: true }));
    const verify = createTurnstileVerifier('secret-key');

    expect(await verify('token', '203.0.113.7')).toBe(true);
    const [url, init] = fetchSpy.mock.calls[0] ?? [];
    expect(url).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify');
    const body = init?.body as FormData;
    expect(body.get('secret')).toBe('secret-key');
    expect(body.get('response')).toBe('token');
    expect(body.get('remoteip')).toBe('203.0.113.7');
  });

  it('fails closed on network errors and unsuccessful answers', async () => {
    const verify = createTurnstileVerifier('secret-key');
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('offline'));
    expect(await verify('token', null)).toBe(false);
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(Response.json({ success: false }));
    expect(await verify('token', null)).toBe(false);
  });
});
