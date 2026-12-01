import { createBrowserRouter, type RouteObject } from 'react-router';
import { SiteLayout } from './components/layout/SiteLayout';
import { HomePage } from './pages/HomePage';

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: SiteLayout,
    children: [{ index: true, Component: HomePage }],
  },
];

// Development-only tools. Vite replaces import.meta.env.DEV with `false` in production
// builds, so this block and the lazy chunk it references are removed from the bundle.
if (import.meta.env.DEV) {
  routes.push({
    path: '/dev/styleguide',
    lazy: async () => {
      const { StyleguidePage } = await import('./pages/dev/StyleguidePage');
      return { Component: StyleguidePage };
    },
  });
}

export function createAppRouter() {
  return createBrowserRouter(routes);
}
