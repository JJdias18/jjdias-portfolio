import type { Project, ProjectCopy, ProjectData, ProjectSlug, ScreenAsset } from '@/types/content';

/** Screens are captured with `npm run screens -- <slug>` (see scripts/screens/). */
function screen(slug: ProjectSlug, id: string): ScreenAsset {
  return {
    id,
    src: `/images/projects/${slug}/${id}`,
    widths: [720, 1440],
    width: 1440,
    height: 900,
  };
}

/** Display order of the projects on the home page. */
export const PROJECTS: readonly ProjectData[] = [
  {
    slug: 'brujula-vocacional',
    stack: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Jest'],
    links: { repo: 'https://github.com/JJdias18/AseguramientoDeLaCalidad-OrientaTec-' },
    preview: {
      kind: 'browser',
      url: 'localhost:5173/mi-huella',
      screens: [
        screen('brujula-vocacional', 'questionnaire'),
        screen('brujula-vocacional', 'results'),
        screen('brujula-vocacional', 'careers'),
      ],
    },
  },
  {
    slug: 'brewery',
    stack: ['PostgreSQL', 'PL/pgSQL', 'Supabase'],
    links: {},
    preview: {
      kind: 'diagram',
      diagrams: ['brewery-schema', 'brewery-partitions', 'brewery-inventory-trigger'],
    },
  },
  {
    slug: 'upark',
    stack: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL', 'Tailwind'],
    links: {},
    preview: {
      kind: 'browser',
      url: 'localhost:3000',
      screens: [
        screen('upark', 'availability'),
        screen('upark', 'guards'),
        screen('upark', 'lots'),
      ],
    },
  },
  {
    slug: 'joaquindias-com',
    stack: ['React', 'TypeScript', 'Cloudflare Workers', 'D1'],
    links: {
      repo: 'https://github.com/JJdias18/jjdias-portfolio',
      live: 'https://joaquindias.com',
    },
    preview: {
      kind: 'browser',
      url: 'joaquindias.com',
      screens: [
        screen('joaquindias-com', 'home'),
        screen('joaquindias-com', 'work'),
        screen('joaquindias-com', 'about'),
      ],
    },
  },
];

/** Merges locale-independent data with the copy of one locale, keeping display order. */
export function buildProjects(copy: Readonly<Record<ProjectSlug, ProjectCopy>>): Project[] {
  return PROJECTS.map((data) => ({ ...data, ...copy[data.slug] }));
}
