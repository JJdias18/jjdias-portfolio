import { Outlet } from 'react-router';
import { ScrollManager } from './ScrollManager';

/** Root of every route: shared navigation behaviour (scroll and focus), no visible chrome. */
export function RootLayout() {
  return (
    <>
      <ScrollManager />
      <Outlet />
    </>
  );
}
