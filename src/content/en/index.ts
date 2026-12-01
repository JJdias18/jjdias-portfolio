import { buildProjects } from '../projects';
import type { SiteContent } from '@/types/content';

export const en: SiteContent = {
  locale: 'en',
  meta: {
    title: 'José Joaquín Dias · Software developer',
    description:
      'José Joaquín Dias, Informatics Engineering student and software developer from Costa Rica. Full-stack web apps backed by automated tests.',
  },
  nav: {
    work: 'Work',
    about: 'About',
    resume: 'Resume',
    contact: 'Contact',
    language: 'Language',
    skipToContent: 'Skip to content',
    opensInNewTab: '(opens in a new tab)',
  },
  sections: {
    intro: { label: 'Intro', hud: 'Intro', dividerHint: '' },
    work: { label: 'Selected work', hud: 'Work', dividerHint: 'Scroll ↘' },
    about: { label: 'About', hud: 'About', dividerHint: '↙ Who I am' },
    contact: { label: 'Contact', hud: 'Contact', dividerHint: 'Say hello ↘' },
  },
  hero: {
    status: 'Open to internships · Jan 2027',
    subtitle: 'software developer · costa rica',
    bio: 'Informatics Engineering student at ULACIT. I build full-stack web applications with React, Node.js and PostgreSQL, backed by automated testing. Looking for a software development internship from January 2027.',
    viewProjects: 'View projects',
  },
  work: {
    title: 'Selected work',
    intro:
      'Academic and personal projects: web apps, databases and the tests behind them. Open any of them for the full story.',
    typeLabel: 'Type',
    stackLabel: 'Stack',
    viewCase: 'View case',
    liveSite: 'Live site',
    repository: 'Repository',
    hudHint: 'Move the cursor over the preview',
    figure: 'Fig.',
    slideLabel: 'Show image {current} of {total}',
    diagrams: {
      purchasing: 'Purchasing',
      production: 'Production',
      sales: 'Sales',
      traceability: 'Batch traceability · raw material → customer',
      partitioned: 'Partitioned',
      previousYears: 'Previous years · by semester',
      currentYear: 'Current year · by month',
      fallback: 'Default',
      archived: 'Closed period archived with DETACH PARTITION',
      pruning: 'A query for July only scans this partition',
      sessionA: 'Session A',
      sessionB: 'Session B',
      locksRow: 'Locks the stock row',
      waits: 'Waits for the lock',
      commits: 'Subtracts 40 L and commits',
      rechecks: 'Re-checks the stock',
      rejected: 'Rejected: insufficient stock',
    },
  },
  about: {
    heading:
      "Hi, I'm José Joaquín. An engineering student from Costa Rica who builds web apps and makes sure they're tested.",
    buildLabel: 'I build',
    buildWords: ['Full-stack web apps', 'REST APIs', 'Databases', 'Automated tests'],
    bio: [
      'I study Informatics Engineering at ULACIT, with a 95/100 GPA and English at C1. I care about ',
      { mark: 'software that can be verified' },
      ': test cases traced to requirements, versioned migrations and code reviews. Outside class I taught cybersecurity to people aged 12 to 35 through ',
      { mark: "ULACIT's community service program" },
      '.',
    ],
    timelineLabel: 'Experience & education',
    timeline: [
      { period: '2024–', org: 'ULACIT', role: 'B.Sc. Informatics Engineering (expected 2027)' },
      { period: '2026', org: 'ULACIT Community Service (TCU)', role: 'Cybersecurity Instructor' },
      { period: '2025', org: 'Cisco Networking Academy', role: 'Networking Basics' },
    ],
    disciplinesLabel: 'Disciplines',
    disciplines: [
      'Front-end development',
      'Full-stack web apps',
      'APIs & databases',
      'Software quality & testing',
      'Agile / Scrum',
    ],
    toolsLabel: 'Tools',
    portraitLabel: 'José Joaquín Dias / Portrait',
    portraitAlt: 'Portrait of José Joaquín Dias.',
  },
  contact: {
    heading: 'Have a role or a project in mind?',
    text: 'Send me a message and I will get back to you.',
    form: {
      name: 'Name',
      namePlaceholder: 'Your name',
      email: 'Email',
      emailPlaceholder: 'you@company.com',
      message: 'Message',
      messagePlaceholder: 'Tell me about the role or project',
      submit: 'Send message',
      sending: 'Sending…',
      honeypot: 'Leave this field empty',
      errors: {
        name: 'Enter your name (up to 100 characters).',
        email: 'Enter a valid email address.',
        message: 'Write a message of 10 to 5000 characters.',
      },
      status: {
        success: 'Thanks! Your message was sent. I will get back to you soon.',
        validation: 'Some fields need attention.',
        turnstile: 'Please complete the security check and try again.',
        rate_limited: 'Too many messages from your connection. Please try again in an hour.',
        server: 'Something went wrong on my side. Please try again or email me directly.',
        network: 'The message could not be sent. Check your connection and try again.',
      },
    },
  },
  footer: { credits: 'Built with React, hosted on Cloudflare' },
  hud: { location: 'Costa Rica · UTC−6' },
  projectPage: {
    back: 'All projects',
    period: 'Period',
    role: 'My role',
    highlights: 'Highlights',
    gallery: 'Screens',
    previous: 'Previous project',
    next: 'Next project',
  },
  notFound: {
    title: 'Page not found',
    heading: 'Nothing here.',
    text: 'The page you are looking for does not exist or has moved.',
    home: 'Back to the home page',
  },
  resume: {
    title: 'Resume',
    description: 'Resume of José Joaquín Dias, software developer from Costa Rica.',
    back: 'Back to the site',
    print: 'Print or save as PDF',
    headline: 'Software developer · Informatics Engineering student',
    summary:
      'Bilingual Informatics Engineering student at ULACIT (English C1; GPA 95/100), available for an internship from January 2027. Builds full-stack web applications with React, Node.js and PostgreSQL, backed by automated testing.',
    labels: {
      profile: 'Profile',
      education: 'Education',
      projects: 'Projects',
      skills: 'Technical skills',
      community: 'Community service',
      certifications: 'Certifications',
    },
    education: [
      {
        title: "Bachelor's Degree in Informatics Engineering",
        org: 'ULACIT',
        place: 'San José, Costa Rica',
        period: 'May 2024 – 2027 (expected)',
        details: [
          'GPA: 95/100.',
          'Relevant coursework: Software Quality Assurance Testing, Database Tuning, Software Design and Architecture, Web Application and Services Development, Data Structures and Algorithms, Software Requirements Engineering, Cloud Computing Architecture, Information Security and Data Protection.',
        ],
      },
    ],
    skills: [
      {
        label: 'Programming',
        items: 'JavaScript (ES6+), TypeScript, SQL, Python (basic), Java (basic)',
      },
      { label: 'Front end', items: 'React, Vite, React Router, Tailwind CSS, HTML5, CSS3' },
      { label: 'Back end', items: 'Node.js, Express, REST APIs, JWT authentication' },
      {
        label: 'Databases',
        items:
          'PostgreSQL, PL/pgSQL, SQL Server (T-SQL), Supabase; schema design, partitioning, triggers, stored procedures, materialized views',
      },
      {
        label: 'Testing and QA',
        items:
          'Jest, Vitest, Supertest, React Testing Library, Playwright, Postman, test case design and traceability, ISO/IEC 25010',
      },
      { label: 'Tools', items: 'Git, GitHub, GitHub Actions, Docker Compose, ESLint, Prettier' },
      { label: 'Methodologies', items: 'Scrum, Kanban, user stories, Definition of Done' },
    ],
    community: [
      {
        title: 'Cybersecurity Instructor',
        org: 'ULACIT Community Service Program (TCU)',
        place: 'Remote',
        period: 'Oct – Nov 2026',
        details: [
          'Taught cybersecurity courses for 7 weeks (152 hours) to participants aged 12 to 35, with another student.',
          'Co-created exams, labs and presentations on attack types, assets, risk (likelihood and impact), phishing links, malware and man-in-the-middle attacks.',
        ],
      },
    ],
    certifications: [
      { name: 'Networking Basics', org: 'Cisco Networking Academy', date: 'Aug 2025' },
    ],
  },
  projects: buildProjects({
    'brujula-vocacional': {
      title: 'Brújula Vocacional',
      type: 'Team · Academic · QA case',
      period: 'Jul – Aug 2026',
      summary:
        'RIASEC-based vocational guidance platform, built as a software quality case under ISO/IEC 25010. I led the architecture and implementation in a five-person team: a React client and an Express REST API on PostgreSQL, with 214 automated tests (93% client / 90% server line coverage) traced to 64 documented test cases.',
      role: 'Responsible for the architecture and implementation of the codebase in a five-person academic team.',
      highlights: [
        'Three-tier monorepo with a React 18 client and an Express REST API on PostgreSQL, delivering 7 user stories: role-based JWT authentication, questionnaire autosave, RIASEC scoring, career search and comparison, PDF reports and an admin module.',
        'Wrote 214 automated tests with Jest, Supertest and React Testing Library, reaching 93% line coverage on the client and 90% on the server, traced to 64 documented test cases.',
        'Designed the database with versioned SQL migrations, accent-insensitive search and soft deletes that preserve historical answers.',
        'Enforced code standards with ESLint (Airbnb), Prettier and pull requests; ran PostgreSQL with Docker Compose.',
      ],
      caption: 'Brújula Vocacional / web app',
      alts: {
        questionnaire:
          'Questionnaire on question 21 of 30, with a 1 to 5 answer scale and a progress bar coloured by interest type.',
        results:
          'Result page with one bar per RIASEC interest type, the score of each one and the Holland code ICR.',
        careers: 'Career catalogue with a search box and filters by academic area.',
      },
    },
    brewery: {
      title: 'Brewery Management System',
      type: 'Team · Academic · Database tuning',
      period: 'May – Aug 2026',
      summary:
        "Database tuning of a brewery's management system, in a six-person team: a schema redesigned to third normal form with batch traceability, date-range partitioning of historical tables, and PL/pgSQL triggers that keep inventory consistent under concurrent sales.",
      role: 'Took part in every phase, from diagnosis to implementation, in a six-person academic team.',
      highlights: [
        'Redesigned the relational schema to third normal form and added sales and purchasing modules, enabling batch traceability from raw material to customer.',
        'Partitioned four historical tables by date range and archived closed periods with DETACH PARTITION.',
        'Wrote PL/pgSQL triggers that update inventory on each sale or purchase, using row-level locking to prevent overselling under concurrent transactions.',
        'Added materialized views for cost, inventory and sales reports, refreshed concurrently without blocking reads.',
      ],
      caption: 'Brewery / database diagrams',
      alts: {
        'brewery-schema':
          'Relational model of the brewery: sales and purchasing modules linked to production batches.',
        'brewery-partitions':
          'Historical tables partitioned by date range, with closed periods detached for archiving.',
        'brewery-inventory-trigger':
          'Flow of the inventory trigger: a sale locks the stock row, checks availability and updates it in the same transaction.',
      },
    },
    upark: {
      title: 'UPark',
      type: 'Team · Academic · Agile',
      period: '2026',
      summary:
        "Parking management for ULACIT: it replaces the guards' paper log with live availability per lot and zone, a virtual QR card for students and staff, and invitation links for visitors to reserve a spot. Built by a four-person team in an agile methodologies course; my part was email delivery with Resend, including a button to resend access links, and testing that flow.",
      role: 'Implemented email delivery with Resend (use case CU-38), added a button to resend access links when sending fails, and tested that flow end to end.',
      highlights: [
        'The team delivered the 26 "Must" use cases: public availability with a campus map, role-based areas for members, guards and administrators, a virtual QR card and visitor invitations.',
        'My part: email delivery through Resend (CU-38) and a button to resend the access link from the admin panel when sending fails, tested end to end.',
      ],
      caption: 'UPark / web app',
      alts: {
        availability:
          'Public page showing free parking spaces per lot on a map of the ULACIT campus.',
        guards: 'Admin list of guards, each with a "Resend access" button.',
        lots: 'Admin list of parking lots with their zones and capacity.',
      },
    },
    'joaquindias-com': {
      title: 'joaquindias.com',
      type: 'Personal · Full stack',
      period: '2026',
      summary:
        'This portfolio: a bilingual site with a token-based theme system, a serverless contact API and end-to-end tests running in CI.',
      role: 'Built end to end, from the design system to the API and the CI pipeline.',
      highlights: [
        'Design tokens and themes as CSS variables mapped to Tailwind v4, with a lint rule that forbids colour literals.',
        'Content separated from presentation, typed per locale, shared by the site and the printable resume.',
        'Cloudflare Workers with static assets and a D1-backed contact API.',
      ],
      caption: 'joaquindias.com / portfolio',
      alts: {
        home: 'Home page of joaquindias.com: oversized name over a neon perspective grid.',
        work: 'Selected work section with the project index and the first project preview.',
        about: 'About section with the portrait and a ring of technology cards around it.',
      },
    },
  }),
};
