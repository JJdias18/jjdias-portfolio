import { useEffect } from 'react';
import { siteConfig } from '@/config/site';

interface DocumentMeta {
  title: string;
  description?: string;
  /** Canonical path of the page (e.g. "/resume"), or null for pages that must not be indexed. */
  path: string | null;
}

/** Finds a <link>/<meta> in the head by selector, creating it with the given attributes. */
function ensureHeadElement(selector: string, tag: 'link' | 'meta', attrs: Record<string, string>) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
    document.head.append(element);
  }
  return element;
}

/**
 * Sets the document title, meta description and canonical URL for the current page. Pages
 * without a path (the 404 page, served with status 200 by the SPA fallback) get `noindex`
 * and no canonical URL, so search engines do not index them as soft 404s.
 */
export function useDocumentMeta({ title, description, path }: DocumentMeta): void {
  useEffect(() => {
    document.title = title;
    if (description) {
      document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    }

    if (path === null) {
      document.head.querySelector('link[rel="canonical"]')?.remove();
      ensureHeadElement('meta[name="robots"]', 'meta', { name: 'robots' }).setAttribute(
        'content',
        'noindex',
      );
    } else {
      document.head.querySelector('meta[name="robots"]')?.remove();
      ensureHeadElement('link[rel="canonical"]', 'link', { rel: 'canonical' }).setAttribute(
        'href',
        new URL(path, siteConfig.siteUrl).href,
      );
    }
  }, [title, description, path]);
}
