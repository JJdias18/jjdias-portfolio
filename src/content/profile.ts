/**
 * Locale-independent personal data. Only public contact channels live here: the phone
 * number and personal email from the CV are intentionally not published.
 */
export const profile = {
  name: { first: 'José Joaquín', last: 'Dias', full: 'José Joaquín Dias' },
  email: 'contacto@jjdias.com',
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
  /** Cards orbiting the portrait. `icon` is the Simple Icons slug. */
  crown: [
    { icon: 'react', label: 'React' },
    { icon: 'typescript', label: 'TypeScript' },
    { icon: 'javascript', label: 'JavaScript' },
    { icon: 'nodedotjs', label: 'Node.js' },
    { icon: 'postgresql', label: 'PostgreSQL' },
    { icon: 'jest', label: 'Jest' },
    { icon: 'docker', label: 'Docker' },
    { icon: 'git', label: 'Git' },
  ],
} as const;
