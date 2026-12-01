/**
 * Brújula Vocacional (github.com/JJdias18/AseguramientoDeLaCalidad-OrientaTec-).
 * Run the client and API locally first; override the API with BRUJULA_API_URL.
 * Creates a fictional demo student, so no real data appears in the screenshots.
 */
import type { ScreenTarget } from './types.ts';

const API_URL = process.env.BRUJULA_API_URL ?? 'http://localhost:3000/api/v1';
const TOKEN_KEY = 'brujula_token';

/** Demo answers per RIASEC type, chosen to produce a clear investigative profile. */
const ANSWER_BY_TYPE: Record<string, number> = { R: 3, I: 5, A: 2, S: 3, E: 2, C: 4 };

interface Question {
  id: number;
  riasecType: string;
}

let token = '';
let attemptId = 0;
let pending: Question[] = [];

async function api<T>(path: string, init: { method?: string; body?: string } = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!response.ok) {
    throw new Error(`${init.method ?? 'GET'} ${path} → ${response.status}`);
  }
  return (await response.json()) as T;
}

async function answer(questions: Question[]) {
  for (const question of questions) {
    await api(`/attempts/${attemptId}/answers`, {
      method: 'PATCH',
      body: JSON.stringify({ questionId: question.id, value: ANSWER_BY_TYPE[question.riasecType] }),
    });
  }
}

const target: ScreenTarget = {
  slug: 'brujula-vocacional',
  baseUrl: 'http://localhost:5173',
  viewport: { width: 1440, height: 900 },
  widths: [720, 1440],
  async setup({ context }) {
    const email = `demo.${Date.now()}@example.com`;
    ({ token } = await api<{ token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName: 'Valeria Mora', email, password: 'Demo12345!' }),
    }));

    const started = await api<{ attempt: { id: number }; questions: Question[] }>('/attempts', {
      method: 'POST',
    });
    attemptId = started.attempt.id;
    // Leave the last third unanswered so the questionnaire shows progress.
    const cut = Math.floor((started.questions.length * 2) / 3);
    await answer(started.questions.slice(0, cut));
    pending = started.questions.slice(cut);

    await context.addInitScript(
      ([key, value]) => {
        window.localStorage.setItem(key, value);
      },
      [TOKEN_KEY, token] as const,
    );
  },
  screens: [
    {
      id: 'questionnaire',
      path: '/cuestionario',
      async prepare(page) {
        await page.getByRole('button', { name: /retomar cuestionario/i }).click();
        await page.waitForLoadState('networkidle');
      },
    },
    {
      id: 'results',
      path: '/mi-huella',
      async prepare(page) {
        await answer(pending);
        await api(`/attempts/${attemptId}/submit`, { method: 'POST' });
        await page.reload({ waitUntil: 'networkidle' });
      },
    },
    { id: 'careers', path: '/carreras' },
  ],
};

export default target;
