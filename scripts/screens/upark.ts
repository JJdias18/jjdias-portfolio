/**
 * UPark (team project, Metodologías Ágiles de Desarrollo, ULACIT).
 * Run the app locally against a seeded database first, with SUPERADMIN_CORREO and
 * SUPERADMIN_PASSWORD matching UPARK_ADMIN_EMAIL / UPARK_ADMIN_PASSWORD below.
 * Guard accounts are fictional and created through the admin UI.
 */
import type { Page } from '@playwright/test';
import type { ScreenTarget } from './types.ts';

const ADMIN_EMAIL = process.env.UPARK_ADMIN_EMAIL ?? 'admin@upark.local';
const ADMIN_PASSWORD = process.env.UPARK_ADMIN_PASSWORD ?? 'Demo12345!';

const DEMO_GUARDS = [
  { name: 'Carlos Jiménez Rojas', email: 'carlos.jimenez@example.com', id: '109870654' },
  { name: 'María Fernanda Solís', email: 'mfernanda.solis@example.com', id: '205430987' },
  { name: 'Andrés Vargas Mora', email: 'andres.vargas@example.com', id: '304560321' },
];

async function signIn(page: Page, baseUrl: string) {
  await page.goto(new URL('/login', baseUrl).toString());
  await page.getByLabel('Correo').fill(ADMIN_EMAIL);
  await page.getByLabel('Contraseña').fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: /iniciar sesión|entrar/i }).click();
  await page.waitForURL((url) => !url.pathname.startsWith('/login'));
}

async function createGuards(page: Page, baseUrl: string) {
  for (const guard of DEMO_GUARDS) {
    await page.goto(new URL('/admin/guardas', baseUrl).toString());
    if (await page.getByText(guard.email).count()) continue;
    await page.getByLabel('Correo').fill(guard.email);
    await page.getByLabel(/Nombre completo/).fill(guard.name);
    await page.getByLabel('Número').fill(guard.id);
    await page
      .getByRole('button', { name: /crear|agregar|guardar/i })
      .first()
      .click();
    await page.waitForLoadState('networkidle');
  }
}

const target: ScreenTarget = {
  slug: 'upark',
  baseUrl: 'http://localhost:3000',
  viewport: { width: 1440, height: 900 },
  widths: [720, 1440],
  // Next.js dev-mode indicator.
  hide: ['nextjs-portal'],
  async setup({ page, baseUrl }) {
    await signIn(page, baseUrl);
    await createGuards(page, baseUrl);
  },
  screens: [
    { id: 'availability', path: '/' },
    { id: 'guards', path: '/admin/guardas' },
    { id: 'lots', path: '/admin/parqueos' },
  ],
};

export default target;
