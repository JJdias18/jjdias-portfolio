/** JSON response for the API: never cached, never sniffed. */
export function json(body: unknown, status = 200, init: HeadersInit = {}): Response {
  const headers = new Headers(init);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('Cache-Control', 'no-store');
  headers.set('X-Content-Type-Options', 'nosniff');
  return new Response(JSON.stringify(body), { status, headers });
}

export function notFound(): Response {
  return json({ ok: false, error: 'not_found' }, 404);
}

export function methodNotAllowed(allowed: string[]): Response {
  return json({ ok: false, error: 'method_not_allowed' }, 405, { Allow: allowed.join(', ') });
}
