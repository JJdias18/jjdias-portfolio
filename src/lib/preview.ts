import type { ProjectPreview } from '@/types/content';

/**
 * Size tag shown under a project preview: the capture size for screenshots, "SVG" for
 * diagrams, and the URL when a browser preview has no screenshots yet.
 */
export function previewDims(preview: ProjectPreview): string {
  if (preview.kind === 'diagram') return 'SVG';
  const first = preview.screens[0];
  if (first) return `${first.width} × ${first.height}`;
  return preview.kind === 'browser' ? preview.url : '';
}
