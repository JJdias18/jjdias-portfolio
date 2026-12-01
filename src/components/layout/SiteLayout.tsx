import { Outlet } from 'react-router';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { Hud } from '@/components/effects/Hud';

/**
 * Shared chrome for public pages. Each page renders its own <main id="main">; the grid keeps
 * the footer and the HUD at the bottom of the screen on short pages such as the 404. Its single
 * column is minmax(0, 1fr), so wide content (slide strips, long words) never widens the page.
 */
export function SiteLayout() {
  return (
    <div className="grid min-h-dvh grid-cols-1 grid-rows-[auto_1fr_auto_auto]">
      <SiteHeader />
      <Outlet />
      <SiteFooter />
      <Hud />
    </div>
  );
}
