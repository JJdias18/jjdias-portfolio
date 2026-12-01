import { createEmailNotifier } from './lib/notify';
import { json, methodNotAllowed, notFound } from './lib/responses';
import { createTurnstileVerifier } from './lib/turnstile';
import { handleContact } from './routes/contact';

/**
 * API Worker. With `run_worker_first: ["/api/*"]` only API requests reach this code; static
 * assets and client-side routes are served by Workers Static Assets without invoking it.
 */
export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/health') {
      if (request.method !== 'GET') return methodNotAllowed(['GET']);
      return json({ status: 'ok' });
    }

    if (pathname === '/api/contact') {
      return handleContact(request, env, {
        verifyTurnstile: createTurnstileVerifier(env.TURNSTILE_SECRET_KEY),
        notify: createEmailNotifier(env.EMAIL, env.CONTACT_NOTIFY_TO),
        waitUntil: (task) => {
          ctx.waitUntil(task);
        },
      });
    }

    if (pathname.startsWith('/api/')) return notFound();

    // Not expected with run_worker_first, but keeps the Worker correct on its own.
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
