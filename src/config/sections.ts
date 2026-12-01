import type { ComponentType } from 'react';
import { About } from '@/sections/About';
import { Contact } from '@/sections/Contact';
import { Hero } from '@/sections/Hero';
import { SelectedWork } from '@/sections/SelectedWork';
import type { SectionId } from '@/types/content';

export interface SectionProps {
  /** Anchor id, also used by the navbar and the HUD. */
  id: SectionId;
  /** Position on the page; the intro is 0. Drives labels like "01" and "00 → 01". */
  index: number;
}

export interface SectionConfig {
  id: SectionId;
  Component: ComponentType<SectionProps>;
}

/**
 * Home page composition. Reordering or removing a section is a change here only: numbering,
 * dividers and anchors are derived from this list.
 */
export const SECTIONS: readonly SectionConfig[] = [
  { id: 'intro', Component: Hero },
  { id: 'work', Component: SelectedWork },
  { id: 'about', Component: About },
  { id: 'contact', Component: Contact },
];
