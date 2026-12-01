import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { installBrowserMocks, resetBrowserMocks } from './browserMocks';

installBrowserMocks();

afterEach(() => {
  cleanup();
  resetBrowserMocks();
});
