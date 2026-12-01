import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { LocaleProvider } from './i18n/LocaleProvider';
import { createAppRouter } from './router';
import './styles/index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <LocaleProvider>
      <RouterProvider router={createAppRouter()} />
    </LocaleProvider>
  </StrictMode>,
);
