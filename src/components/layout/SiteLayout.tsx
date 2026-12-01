import { Outlet } from 'react-router';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { Hud } from '@/components/effects/Hud';

/** Shared chrome for public pages. Each page renders its own <main id="main">. */
export function SiteLayout() {
  return (
    <>
      <SiteHeader />
      <Outlet />
      <SiteFooter />
      <Hud />
    </>
  );
}
