import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getContent } from '.';
import { siteConfig } from '@/config/site';
import { profile } from './profile';
import { PROJECTS } from './projects';
import { LOCALES, type SiteContent } from '@/types/content';

// Vitest runs from the project root.
const PUBLIC_DIR = join(process.cwd(), 'public');

/** Collects every string in a content object with its path, e.g. "about.timeline.0.org". */
function collectStrings(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((item, i) => collectStrings(item, `${path}.${i}`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) =>
      collectStrings(item, path ? `${path}.${key}` : key),
    );
  }
  return [];
}

/** Shape of a content object: same keys and array lengths, ignoring the text itself. */
function shapeOf(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shapeOf);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shapeOf(item)]));
  }
  return typeof value;
}

const contents: SiteContent[] = LOCALES.map(getContent);

describe('content', () => {
  it('has the same structure in every locale', () => {
    const [reference, ...others] = contents.map((content) => shapeOf({ ...content, locale: '' }));
    for (const other of others) {
      expect(other).toEqual(reference);
    }
  });

  it.each(LOCALES)('has no empty strings in %s (except divider hints)', (locale) => {
    const empty = collectStrings(getContent(locale))
      .filter(([path, text]) => text.trim() === '' && !path.endsWith('dividerHint'))
      .map(([path]) => path);
    expect(empty).toEqual([]);
  });

  it('lists projects in the configured order in every locale', () => {
    const order = PROJECTS.map((project) => project.slug);
    for (const content of contents) {
      expect(content.projects.map((project) => project.slug)).toEqual(order);
    }
  });

  it.each(LOCALES)('provides alt text for every screen and diagram in %s', (locale) => {
    for (const project of getContent(locale).projects) {
      const ids =
        project.preview.kind === 'diagram'
          ? project.preview.diagrams
          : project.preview.screens.map((screen) => screen.id);
      for (const id of ids) {
        expect(project.alts[id], `${locale}/${project.slug}/${id}`).toBeTruthy();
      }
    }
  });

  it('has an image file for every screenshot width', () => {
    const missing = PROJECTS.flatMap((project) =>
      project.preview.kind === 'diagram'
        ? []
        : project.preview.screens.flatMap((screen) =>
            screen.widths
              .map((width) => `${screen.src}-${width}.webp`)
              .filter((file) => !existsSync(`${PUBLIC_DIR}${file}`)),
          ),
    );
    expect(missing).toEqual([]);
  });
});

describe('sitemap', () => {
  it('lists every public page and project on the production domain', () => {
    const sitemap = readFileSync(join(PUBLIC_DIR, 'sitemap.xml'), 'utf8');
    const urls = [...sitemap.matchAll(/<loc>(.+?)<\/loc>/g)].map((match) => match[1]);
    const expected = ['/', '/resume', ...PROJECTS.map((project) => `/project/${project.slug}`)];
    expect(urls).toEqual(expected.map((path) => new URL(path, siteConfig.siteUrl).href));
  });
});

describe('structured data', () => {
  interface JsonLdNode {
    '@type': string;
    name?: string;
    url?: string;
    image?: string;
    sameAs?: string[];
    author?: { '@id': string };
    '@id'?: string;
  }

  const html = readFileSync(join(process.cwd(), 'index.html'), 'utf8');
  const block = /<script type="application\/ld\+json">([\s\S]+?)<\/script>/.exec(html)?.[1];
  const graph = (JSON.parse(block ?? '{}') as { '@graph'?: JsonLdNode[] })['@graph'] ?? [];
  const person = graph.find((node) => node['@type'] === 'Person');
  const website = graph.find((node) => node['@type'] === 'WebSite');

  it('describes the owner with the public profile links', () => {
    expect(person?.name).toBe(profile.name.full);
    expect(person?.url).toBe(new URL('/', siteConfig.siteUrl).href);
    expect(person?.sameAs).toEqual(Object.values(profile.links).map((link) => link.href));
  });

  it('points to an image that exists', () => {
    const path = new URL(person?.image ?? '', siteConfig.siteUrl).pathname;
    expect(existsSync(join(PUBLIC_DIR, path))).toBe(true);
  });

  it('credits the website to the same person', () => {
    expect(website?.author?.['@id']).toBe(person?.['@id']);
  });
});
