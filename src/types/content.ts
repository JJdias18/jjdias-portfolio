/**
 * Content model. Everything the site and the /resume page render comes from objects of
 * these types, defined once per locale in src/content/. A locale that misses a field is a
 * compile error, so translations cannot silently drift apart.
 */

export const LOCALES = ['en', 'es'] as const;
export type Locale = (typeof LOCALES)[number];

/** Plain text with highlighted fragments, e.g. ['I care about ', { mark: 'quality' }, '.']. */
export type RichText = readonly (string | { readonly mark: string })[];

// ── Projects ──────────────────────────────────────────────────────────────

export type ProjectSlug = 'brujula-vocacional' | 'brewery' | 'upark' | 'joaquindias-com';

/** A screenshot exported at several widths: `${src}-${width}.webp`. */
export interface ScreenAsset {
  id: string;
  /** Path without width or extension, e.g. /images/projects/upark/home */
  src: string;
  widths: readonly number[];
  /** Intrinsic size of the largest export, used for aspect ratio and layout stability. */
  width: number;
  height: number;
}

export type DiagramId = 'brewery-schema' | 'brewery-partitions' | 'brewery-inventory-trigger';

export type ProjectPreview =
  | { kind: 'browser'; url: string; screens: readonly ScreenAsset[] }
  | { kind: 'carousel'; screens: readonly ScreenAsset[] }
  | { kind: 'diagram'; diagrams: readonly DiagramId[] };

/** Locale-independent project data. */
export interface ProjectData {
  slug: ProjectSlug;
  stack: readonly string[];
  links: { repo?: string; live?: string };
  preview: ProjectPreview;
}

/** Translatable project copy. */
export interface ProjectCopy {
  title: string;
  /** Short mono tag shown next to TYPE, e.g. "TEAM · ACADEMIC · QA CASE". */
  type: string;
  period: string;
  summary: string;
  /** What the owner did, stated plainly. */
  role: string;
  highlights: readonly string[];
  caption: string;
  /** Alt text for each screen or diagram, keyed by its id. */
  alts: Readonly<Record<string, string>>;
}

export type Project = ProjectData & ProjectCopy;

// ── Page copy ─────────────────────────────────────────────────────────────

export type SectionId = 'intro' | 'work' | 'about' | 'contact';

export interface SectionCopy {
  /** Small decoding label, e.g. "SELECTED WORK". */
  label: string;
  /** Short name used by the HUD, e.g. "WORK". */
  hud: string;
  /** Corner hint of the divider that leads into the section, e.g. "SCROLL ↘". */
  dividerHint: string;
}

/** Words inside the database diagrams. Table and column names stay as in the schema. */
export interface DiagramCopy {
  purchasing: string;
  production: string;
  sales: string;
  traceability: string;
  partitioned: string;
  previousYears: string;
  currentYear: string;
  fallback: string;
  archived: string;
  pruning: string;
  sessionA: string;
  sessionB: string;
  locksRow: string;
  waits: string;
  commits: string;
  rechecks: string;
  rejected: string;
}

export interface TimelineItem {
  period: string;
  org: string;
  role: string;
}

export interface SiteContent {
  locale: Locale;
  meta: { title: string; description: string };
  nav: {
    work: string;
    about: string;
    resume: string;
    contact: string;
    language: string;
    skipToContent: string;
    opensInNewTab: string;
  };
  sections: Record<SectionId, SectionCopy>;
  hero: {
    status: string;
    subtitle: string;
    bio: string;
    viewProjects: string;
  };
  work: {
    title: string;
    intro: string;
    typeLabel: string;
    stackLabel: string;
    viewCase: string;
    liveSite: string;
    repository: string;
    hudHint: string;
    figure: string;
    /** Accessible name of a slide indicator; placeholders {current} and {total}. */
    slideLabel: string;
    diagrams: DiagramCopy;
  };
  about: {
    heading: string;
    buildLabel: string;
    buildWords: readonly string[];
    bio: RichText;
    timelineLabel: string;
    timeline: readonly TimelineItem[];
    disciplinesLabel: string;
    disciplines: readonly string[];
    toolsLabel: string;
    portraitLabel: string;
    portraitAlt: string;
  };
  contact: {
    heading: string;
    text: string;
    form: {
      name: string;
      namePlaceholder: string;
      email: string;
      emailPlaceholder: string;
      message: string;
      messagePlaceholder: string;
      submit: string;
      sending: string;
      /** Label of the honeypot field; only bots ever see it. */
      honeypot: string;
      errors: { name: string; email: string; message: string };
      status: {
        success: string;
        validation: string;
        turnstile: string;
        rate_limited: string;
        server: string;
        network: string;
      };
    };
  };
  footer: { credits: string };
  hud: { location: string };
  projectPage: ProjectPageCopy;
  notFound: NotFoundCopy;
  resume: ResumeCopy;
  projects: readonly Project[];
}

export interface ProjectPageCopy {
  back: string;
  period: string;
  role: string;
  highlights: string;
  gallery: string;
  previous: string;
  next: string;
}

export interface NotFoundCopy {
  title: string;
  heading: string;
  text: string;
  home: string;
}

export interface ResumeEntry {
  title: string;
  org: string;
  place: string;
  period: string;
  details: readonly string[];
}

export interface ResumeCopy {
  title: string;
  description: string;
  back: string;
  print: string;
  headline: string;
  summary: string;
  labels: {
    profile: string;
    education: string;
    projects: string;
    skills: string;
    community: string;
    certifications: string;
  };
  education: readonly ResumeEntry[];
  skills: readonly { label: string; items: string }[];
  community: readonly ResumeEntry[];
  certifications: readonly { name: string; org: string; date: string }[];
}
