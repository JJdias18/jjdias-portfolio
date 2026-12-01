import { buildProjects } from '../projects';
import type { SiteContent } from '@/types/content';

export const es: SiteContent = {
  locale: 'es',
  meta: {
    title: 'José Joaquín Dias · Desarrollador de software',
    description:
      'José Joaquín Dias, estudiante de Ingeniería Informática y desarrollador de software de Costa Rica. Aplicaciones web full-stack respaldadas por pruebas automatizadas.',
  },
  nav: {
    work: 'Proyectos',
    about: 'Sobre mí',
    resume: 'Currículum',
    contact: 'Contacto',
    language: 'Idioma',
    skipToContent: 'Saltar al contenido',
    opensInNewTab: '(se abre en otra pestaña)',
  },
  sections: {
    intro: { label: 'Inicio', hud: 'Inicio', dividerHint: '' },
    work: { label: 'Proyectos destacados', hud: 'Proyectos', dividerHint: 'Sigue ↘' },
    about: { label: 'Sobre mí', hud: 'Sobre mí', dividerHint: '↙ Quién soy' },
    contact: { label: 'Contacto', hud: 'Contacto', dividerHint: 'Escríbeme ↘' },
  },
  hero: {
    status: 'Disponible para práctica · ene 2027',
    subtitle: 'desarrollador de software · costa rica',
    bio: 'Estudiante de Ingeniería Informática en ULACIT. Construyo aplicaciones web full-stack con React, Node.js y PostgreSQL, respaldadas por pruebas automatizadas. Busco una práctica en desarrollo de software a partir de enero de 2027.',
    viewProjects: 'Ver proyectos',
  },
  work: {
    title: 'Proyectos',
    intro:
      'Proyectos académicos y personales: aplicaciones web, bases de datos y las pruebas que las respaldan. Abre cualquiera para ver el caso completo.',
    typeLabel: 'Tipo',
    stackLabel: 'Stack',
    viewCase: 'Ver caso',
    liveSite: 'Ver sitio',
    repository: 'Repositorio',
    hudHint: 'Mueve el cursor sobre la vista previa',
    figure: 'Fig.',
    slideLabel: 'Ver imagen {current} de {total}',
    diagrams: {
      purchasing: 'Compras',
      production: 'Producción',
      sales: 'Ventas',
      traceability: 'Trazabilidad de lotes · materia prima → cliente',
      partitioned: 'Particionada',
      previousYears: 'Años anteriores · por semestre',
      currentYear: 'Año en curso · por mes',
      fallback: 'Default',
      archived: 'Periodo cerrado archivado con DETACH PARTITION',
      pruning: 'Una consulta de julio solo lee esta partición',
      sessionA: 'Sesión A',
      sessionB: 'Sesión B',
      locksRow: 'Bloquea la fila de existencias',
      waits: 'Espera el bloqueo',
      commits: 'Resta 40 L y confirma',
      rechecks: 'Vuelve a revisar el stock',
      rejected: 'Rechazada: stock insuficiente',
    },
  },
  about: {
    heading:
      'Hola, soy José Joaquín. Estudiante de ingeniería de Costa Rica que construye aplicaciones web y se asegura de que estén probadas.',
    buildLabel: 'Construyo',
    buildWords: ['Apps web full-stack', 'APIs REST', 'Bases de datos', 'Pruebas automatizadas'],
    bio: [
      'Estudio Ingeniería Informática en ULACIT, con un promedio de 95/100 e inglés C1. Me importa el ',
      { mark: 'software que se puede verificar' },
      ': casos de prueba trazados a los requisitos, migraciones versionadas y revisión de código. Fuera de clases enseñé ciberseguridad a personas de 12 a 35 años en el ',
      { mark: 'Trabajo Comunal Universitario de ULACIT' },
      '.',
    ],
    timelineLabel: 'Experiencia y educación',
    timeline: [
      {
        period: '2024–',
        org: 'ULACIT',
        role: 'Bachillerato en Ingeniería Informática (graduación prevista en 2027)',
      },
      {
        period: '2026',
        org: 'ULACIT, Trabajo Comunal (TCU)',
        role: 'Instructor de ciberseguridad',
      },
      { period: '2025', org: 'Cisco Networking Academy', role: 'Networking Basics' },
    ],
    disciplinesLabel: 'Disciplinas',
    disciplines: [
      'Desarrollo front-end',
      'Apps web full-stack',
      'APIs y bases de datos',
      'Calidad de software y pruebas',
      'Ágil / Scrum',
    ],
    toolsLabel: 'Herramientas',
    portraitLabel: 'José Joaquín Dias / Retrato',
    portraitAlt: 'Retrato de José Joaquín Dias.',
  },
  contact: {
    heading: '¿Tienes un puesto o un proyecto en mente?',
    text: 'Envíame un mensaje y te respondo.',
    form: {
      name: 'Nombre',
      namePlaceholder: 'Tu nombre',
      email: 'Correo',
      emailPlaceholder: 'tu@empresa.com',
      message: 'Mensaje',
      messagePlaceholder: 'Cuéntame sobre el puesto o el proyecto',
      submit: 'Enviar mensaje',
      sending: 'Enviando…',
      honeypot: 'Deja este campo vacío',
      errors: {
        name: 'Escribe tu nombre (hasta 100 caracteres).',
        email: 'Escribe un correo válido.',
        message: 'Escribe un mensaje de 10 a 5000 caracteres.',
      },
      status: {
        success: '¡Gracias! Tu mensaje se envió. Te respondo pronto.',
        validation: 'Algunos campos necesitan atención.',
        turnstile: 'Completa la verificación de seguridad e inténtalo de nuevo.',
        rate_limited: 'Demasiados mensajes desde tu conexión. Inténtalo de nuevo en una hora.',
        server: 'Algo falló de mi lado. Inténtalo de nuevo o escríbeme directamente al correo.',
        network: 'No se pudo enviar el mensaje. Revisa tu conexión e inténtalo de nuevo.',
      },
    },
  },
  footer: { credits: 'Hecho con React, alojado en Cloudflare' },
  hud: { location: 'Costa Rica · UTC−6' },
  projectPage: {
    back: 'Todos los proyectos',
    period: 'Periodo',
    role: 'Mi rol',
    highlights: 'Lo más importante',
    gallery: 'Pantallas',
    previous: 'Proyecto anterior',
    next: 'Proyecto siguiente',
  },
  notFound: {
    title: 'Página no encontrada',
    heading: 'Aquí no hay nada.',
    text: 'La página que buscas no existe o cambió de dirección.',
    home: 'Volver al inicio',
  },
  resume: {
    title: 'Currículum',
    description: 'Currículum de José Joaquín Dias, desarrollador de software de Costa Rica.',
    back: 'Volver al sitio',
    print: 'Imprimir o guardar como PDF',
    headline: 'Desarrollador de software · Estudiante de Ingeniería Informática',
    summary:
      'Estudiante bilingüe de Ingeniería Informática en ULACIT (inglés C1; promedio 95/100), disponible para una práctica a partir de enero de 2027. Construye aplicaciones web full-stack con React, Node.js y PostgreSQL, respaldadas por pruebas automatizadas.',
    labels: {
      profile: 'Perfil',
      education: 'Educación',
      projects: 'Proyectos',
      skills: 'Habilidades técnicas',
      community: 'Trabajo comunal',
      certifications: 'Certificaciones',
    },
    education: [
      {
        title: 'Bachillerato en Ingeniería Informática',
        org: 'ULACIT',
        place: 'San José, Costa Rica',
        period: 'may 2024 – 2027 (previsto)',
        details: [
          'Promedio: 95/100.',
          // Course names as listed in the CV; official Spanish names still to be confirmed.
          'Cursos relevantes: Software Quality Assurance Testing, Database Tuning, Software Design and Architecture, Web Application and Services Development, Data Structures and Algorithms, Software Requirements Engineering, Cloud Computing Architecture, Information Security and Data Protection.',
        ],
      },
    ],
    skills: [
      {
        label: 'Programación',
        items: 'JavaScript (ES6+), TypeScript, SQL, Python (básico), Java (básico)',
      },
      { label: 'Front end', items: 'React, Vite, React Router, Tailwind CSS, HTML5, CSS3' },
      { label: 'Back end', items: 'Node.js, Express, APIs REST, autenticación con JWT' },
      {
        label: 'Bases de datos',
        items:
          'PostgreSQL, PL/pgSQL, SQL Server (T-SQL), Supabase; diseño de esquemas, particionamiento, triggers, procedimientos almacenados, vistas materializadas',
      },
      {
        label: 'Pruebas y QA',
        items:
          'Jest, Vitest, Supertest, React Testing Library, Playwright, Postman, diseño y trazabilidad de casos de prueba, ISO/IEC 25010',
      },
      {
        label: 'Herramientas',
        items: 'Git, GitHub, GitHub Actions, Docker Compose, ESLint, Prettier',
      },
      {
        label: 'Metodologías',
        items: 'Scrum, Kanban, historias de usuario, Definición de Terminado',
      },
    ],
    community: [
      {
        title: 'Instructor de ciberseguridad',
        org: 'Trabajo Comunal Universitario (TCU), ULACIT',
        place: 'Remoto',
        period: 'oct – nov 2026',
        details: [
          'Impartí cursos de ciberseguridad durante 7 semanas (152 horas) a participantes de 12 a 35 años, junto con otro estudiante.',
          'Creamos exámenes, laboratorios y presentaciones sobre tipos de ataques, activos, riesgo (probabilidad e impacto), enlaces de phishing, malware y ataques man-in-the-middle.',
        ],
      },
    ],
    certifications: [
      { name: 'Networking Basics', org: 'Cisco Networking Academy', date: 'ago 2025' },
    ],
  },
  projects: buildProjects({
    'brujula-vocacional': {
      title: 'Brújula Vocacional',
      type: 'Equipo · Académico · Caso de QA',
      period: 'jul – ago 2026',
      summary:
        'Plataforma de orientación vocacional basada en el modelo RIASEC, construida como caso de calidad de software bajo ISO/IEC 25010. Lideré la arquitectura y la implementación en un equipo de cinco personas: un cliente en React y una API REST en Express sobre PostgreSQL, con 214 pruebas automatizadas (93 % de cobertura de líneas en el cliente y 90 % en el servidor) trazadas a 64 casos de prueba documentados.',
      role: 'Responsable de la arquitectura y la implementación del código en un equipo académico de cinco personas.',
      highlights: [
        'Monorepo de tres capas con un cliente en React 18 y una API REST en Express sobre PostgreSQL, que entrega 7 historias de usuario: autenticación JWT por roles, autoguardado del cuestionario, cálculo RIASEC, búsqueda y comparación de carreras, reportes en PDF y un módulo de administración.',
        'Escribí 214 pruebas automatizadas con Jest, Supertest y React Testing Library, con 93 % de cobertura de líneas en el cliente y 90 % en el servidor, trazadas a 64 casos de prueba documentados.',
        'Diseñé la base de datos con migraciones SQL versionadas, búsqueda insensible a tildes y borrado lógico que conserva las respuestas históricas.',
        'Apliqué estándares de código con ESLint (Airbnb), Prettier y pull requests; PostgreSQL corriendo en Docker Compose.',
      ],
      caption: 'Brújula Vocacional / aplicación web',
      alts: {
        questionnaire:
          'Cuestionario en la pregunta 21 de 30, con una escala de respuesta del 1 al 5 y una barra de progreso por tipo de interés.',
        results:
          'Página de resultado con una barra por cada tipo de interés RIASEC, el puntaje de cada uno y el código Holland ICR.',
        careers: 'Catálogo de carreras con buscador y filtros por área académica.',
      },
    },
    brewery: {
      title: 'Sistema de gestión para cervecería',
      type: 'Equipo · Académico · Afinamiento de BD',
      period: 'may – ago 2026',
      summary:
        'Afinamiento de la base de datos del sistema de gestión de una cervecería, en un equipo de seis personas: esquema rediseñado a tercera forma normal con trazabilidad de lotes, particionamiento por rango de fechas de las tablas históricas y triggers en PL/pgSQL que mantienen el inventario consistente con ventas concurrentes.',
      role: 'Participé en todas las fases, desde el diagnóstico hasta la implementación, en un equipo académico de seis personas.',
      highlights: [
        'Rediseño del esquema relacional a tercera forma normal y módulos de ventas y compras, con trazabilidad de lotes desde la materia prima hasta el cliente.',
        'Particionamiento por rango de fechas de cuatro tablas históricas y archivo de los periodos cerrados con DETACH PARTITION.',
        'Triggers en PL/pgSQL que actualizan el inventario en cada venta o compra, con bloqueo a nivel de fila para evitar sobreventa en transacciones concurrentes.',
        'Vistas materializadas para los reportes de costos, inventario y ventas, refrescadas de forma concurrente sin bloquear lecturas.',
      ],
      caption: 'Cervecería / diagramas de base de datos',
      alts: {
        'brewery-schema':
          'Modelo relacional de la cervecería: módulos de ventas y compras ligados a los lotes de producción.',
        'brewery-partitions':
          'Tablas históricas particionadas por rango de fechas, con los periodos cerrados separados para archivo.',
        'brewery-inventory-trigger':
          'Flujo del trigger de inventario: una venta bloquea la fila de existencias, verifica la disponibilidad y la actualiza en la misma transacción.',
      },
    },
    upark: {
      title: 'UPark',
      type: 'Equipo · Académico · Ágil',
      period: '2026',
      summary:
        'Gestión de parqueos para ULACIT: reemplaza la bitácora en papel de los guardas con disponibilidad en vivo por parqueo y zona, una tarjeta virtual con QR para estudiantes y personal, y enlaces de invitación para que las visitas reserven espacio. Lo construyó un equipo de cuatro personas en el curso de metodologías ágiles; mi parte fue el envío de correos con Resend, incluido un botón para reenviar el acceso, y las pruebas de ese flujo.',
      role: 'Implementé el envío de correos con Resend (caso de uso CU-38), agregué un botón para reenviar el acceso cuando el envío falla y probé ese flujo de punta a punta.',
      highlights: [
        'El equipo entregó los 26 casos de uso "Must": disponibilidad pública con mapa del campus, áreas por rol para miembros, guardas y administración, tarjeta virtual QR e invitaciones para visitas.',
        'Mi parte: envío de correos con Resend (CU-38) y un botón para reenviar el enlace de acceso desde el panel de administración cuando el envío falla, probado de punta a punta.',
      ],
      caption: 'UPark / aplicación web',
      alts: {
        availability:
          'Página pública con los espacios libres de cada parqueo sobre un mapa del campus de ULACIT.',
        guards:
          'Lista de guardas en el panel de administración, cada uno con un botón "Reenviar acceso".',
        lots: 'Lista de parqueos en el panel de administración, con sus zonas y capacidad.',
      },
    },
    'joaquindias-com': {
      title: 'joaquindias.com',
      type: 'Personal · Full stack',
      period: '2026',
      summary:
        'Este portafolio: un sitio bilingüe con un sistema de temas basado en tokens, una API de contacto serverless y pruebas end-to-end en CI.',
      role: 'Lo construí de punta a punta, desde el sistema de diseño hasta la API y el pipeline de CI.',
      highlights: [
        'Tokens de diseño y temas como variables CSS conectadas a Tailwind v4, con una regla de lint que prohíbe colores literales.',
        'Contenido separado de la presentación, tipado por idioma y compartido por el sitio y el currículum imprimible.',
        'Cloudflare Workers con archivos estáticos y una API de contacto sobre D1.',
      ],
      caption: 'joaquindias.com / portafolio',
      alts: {
        home: 'Inicio de joaquindias.com: el nombre en grande sobre una cuadrícula neón en perspectiva.',
        work: 'Sección de proyectos con el índice y la vista previa del primer proyecto.',
        about: 'Sección sobre mí con el retrato y un anillo de tarjetas de tecnologías alrededor.',
      },
    },
  }),
};
