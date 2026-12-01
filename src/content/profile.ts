import {
  siDocker,
  siGit,
  siJavascript,
  siJest,
  siNodedotjs,
  siPostgresql,
  siReact,
  siTypescript,
} from 'simple-icons';

/**
 * Locale-independent personal data. Only public contact channels live here: the phone
 * number and personal email from the CV are intentionally not published.
 */
export const profile = {
  name: { first: 'José Joaquín', last: 'Dias', full: 'José Joaquín Dias' },
  email: 'contacto@joaquindias.com',
  links: {
    github: { href: 'https://github.com/JJdias18', label: 'github.com/JJdias18' },
    linkedin: {
      href: 'https://www.linkedin.com/in/jos%C3%A9-dias-2279b5283/',
      label: 'linkedin.com/in/josé-dias',
    },
  },
  location: 'Costa Rica',
  timeZone: 'America/Costa_Rica',
  portrait: {
    src: '/images/portrait/portrait',
    /** Same canvas without the background: the person, used as the crown's occluder. */
    cutoutSrc: '/images/portrait/portrait-cutout',
    widths: [480, 960],
    width: 960,
    height: 1442,
  },
  /** Tool chips in the about section. */
  tools: [
    'JavaScript',
    'TypeScript',
    'React',
    'Node.js',
    'Express',
    'PostgreSQL',
    'SQL Server',
    'Jest',
    'Docker',
    'Git',
  ],
  /** Cards orbiting the portrait, with official Simple Icons logos (imported one by one). */
  crown: [
    { icon: siReact, label: 'React' },
    { icon: siTypescript, label: 'TypeScript' },
    { icon: siJavascript, label: 'JavaScript' },
    { icon: siNodedotjs, label: 'Node.js' },
    { icon: siPostgresql, label: 'PostgreSQL' },
    { icon: siJest, label: 'Jest' },
    { icon: siDocker, label: 'Docker' },
    { icon: siGit, label: 'Git' },
  ],
} as const;
