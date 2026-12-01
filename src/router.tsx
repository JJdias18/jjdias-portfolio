import { createBrowserRouter, type RouteObject } from 'react-router';
import { RootLayout } from './components/layout/RootLayout';
import { SiteLayout } from './components/layout/SiteLayout';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

const pages: RouteObject[] = [
  {
    path: '/',
    Component: SiteLayout,
    children: [
      { index: true, Component: HomePage },
      {
        path: 'project/:slug',
        // Route-level code splitting: case pages load on demand.
        lazy: async () => ({ Component: (await import('./pages/ProjectPage')).ProjectPage }),
      },
      { path: '*', Component: NotFoundPage },
    ],
  },
  {
    // Outside SiteLayout: no navbar, footer or HUD around the printable resume.
    path: '/resume',
    lazy: async () => ({ Component: (await import('./pages/ResumePage')).ResumePage }),
  },
];

// Development-only tools. Vite replaces import.meta.env.DEV with `false` in production
// builds, so this block and the lazy chunk it references are removed from the bundle.
if (import.meta.env.DEV) {
  pages.push({
    path: '/dev/styleguide',
    lazy: async () => {
      const { StyleguidePage } = await import('./pages/dev/StyleguidePage');
      return { Component: StyleguidePage };
    },
  });
}

export const routes: RouteObject[] = [{ Component: RootLayout, children: pages }];

export function createAppRouter() {
  return createBrowserRouter(routes);
}
