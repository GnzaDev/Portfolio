import type { ProjectShot } from '../components/ProjectMockup';

// Portfolio Data - Cambia aquí tu información personal

export const personalInfo = {
  name: "GONZALO",
  title: "DESARROLLADOR DE SOFTWARE",
  subtitle: "Egresado de Ingeniería en Informática — INACAP",
  tagline: "Construyendo el futuro, una línea de código a la vez",
  email: "bustamantegonzalo208@gmail.com",
  github: "https://github.com/GnzaDev",
  githubUsername: "@GnzaDev",
  linkedin: "https://www.linkedin.com/in/gonzalo-bustamante-ramos/",
  location: "Chile"
};

export const about = {
  description: `Egresado de Ingeniería en Informática y de Analista Programador en INACAP.
Especializado en frontend con React, Next.js y TypeScript.
Expandiendo a full-stack y mobile con React Native y Expo.
Abierto a nuevas oportunidades y desafíos.`,
  status: "SIEMPRE APRENDIENDO"
};


export const skills = [
  {
    category: "Front-End",
    skills: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "HTML5", "CSS3", "GSAP", "Framer Motion"]
  },
  {
    category: "Back-End",
    skills: ["Node.js", "Firebase", "Supabase", "InsForge", "Drizzle ORM", "PostgreSQL", "APIs REST"]
  },
  {
    category: "Mobile",
    skills: ["React Native", "Expo"]
  },
  {
    category: "Herramientas",
    skills: ["Git/GitHub", "Vercel", "Cloudflare Workers", "Figma"]
  }
];


export const education = [
  {
    degree: "Ingeniería en Informática",
    institution: "Instituto Profesional INACAP",
    period: "2025 - 2026",
    description:
      "Egresado (continuidad de estudios). Formación profesional en desarrollo de software, arquitectura de sistemas, web y aplicaciones móviles."
  },
  {
    degree: "Analista Programador",
    institution: "Instituto Profesional INACAP",
    period: "2023 - 2024",
    description: "Egresado. Formación en programación, fundamentos de software y bases de datos."
  }
];


export const experience = [
  {
    position: "Soporte y atención al cliente",
    company: "Softpro.cl",
    period: "Julio 2026",
    responsibilities: [
      "Respuesta a consultas de clientes mediante WhatsApp.",
      "Soporte a clientes por WhatsApp sobre los servicios de la empresa."
    ]
  },
  {
    position: "Desarrollador web freelance",
    company: "Tinkay.cl",
    period: "Diciembre 2025 - Febrero 2026",
    responsibilities: [
      "Desarrollo desde cero del sitio web de un centro de estética, con catálogo de servicios y precios.",
      "Diseño de la interfaz con Next.js y Tailwind CSS, y desarrollo del backend y la base de datos con Supabase."
    ]
  },
  {
    position: "Desarrollador Frontend",
    company: "Proyectos personales y freelance",
    period: "2024 - Presente",
    responsibilities: [
      "Desarrollo de aplicaciones web con React y Next.js.",
      "Participación en proyectos académicos y personales usando React Native y Expo.",
      "Integración de aplicaciones con servicios como Firebase y Supabase.",
      "Desarrollo de proyectos propios en producción, de la idea al despliegue."
    ]
  }
];



interface Project {
  title: string;
  description: string;
  tech: string[];
  status: "PRODUCTION" | "ACADEMIC" | "HOBBY" | "PRIVATE";
  demo?: string;
  repo?: string;
  shot?: ProjectShot;
  featured?: boolean;
}

export const projects: Project[] = [
  {
    title: "DondeComerBAES",    description: "Mi primer proyecto personal lanzado para todos. Plataforma web para encontrar locales que aceptan la tarjeta BAES (beneficio de alimentación) en Chile. Incluye mapa interactivo, buscador, filtros y datos actualizados de comercios reales.",
    tech: ["React", "Next.js", "Supabase","Tailwind CSS"],
    status: "PRODUCTION",
    demo: "https://dondecomerbaes.cl/",
    shot: { name: "dondecomerbaes", layout: "iso" },
    repo: "https://github.com/GnzaDev/DondeComerBAES",
    featured: true
  },
  {
    title: "DimePiola",    description: "Plataforma de mensajes anónimos transformados por IA. Los usuarios reciben confesiones de su audiencia y generan imágenes espectaculares para Instagram y WhatsApp. Incluye filtro anti-hate con IA, 6 plantillas Pro, y acceso seguro con PIN.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Prisma", "Groq AI", "Framer Motion"],
    status: "PRODUCTION",
    demo: "https://dimepiola.com",
    shot: { name: "dimepiola", layout: "fan" }
  },
  {
    title: "Tinkay",    description: "Sitio web de un centro de estética y kinesiología en Rancagua, con catálogo de servicios y precios. Backend y base de datos en Supabase.",
    tech: ["Next.js", "Supabase", "Tailwind CSS"],
    status: "PRODUCTION",
    demo: "https://tinkay.cl",
    shot: { name: "tinkay", layout: "stack" }
  },
  {
    title: "RestioAPP",    description: "Sistema web moderno de carta digital y gestión de pedidos para restaurantes mediante códigos QR. Los clientes escanean, exploran el menú, personalizan productos y piden desde su móvil. El staff administra comandas, mesas y cocina en tiempo real desde un panel web. Proyecto académico — INACAP.",
    tech: ["Next.js", "Supabase", "Tailwind CSS", "TypeScript", "Cloudflare"],
    status: "ACADEMIC",
    demo: "https://restioapp.gnza.dev/",
    shot: { name: "restioapp", layout: "iso" }
  },
  {
    title: "GnzaSync",    description: "Herramienta profesional de traducción universal en tiempo real para PC, optimizada para transmisiones en vivo. Incorpora motor IA en Python, captura de sistema (Loopback), VAD, e IA local (Faster-Whisper) totalmente offline. Interfaz Glassmorphism moderna (React + Tauri) con overlay dinámico (PIP) y atajos globales.",
    tech: ["Python", "React", "Tauri", "Faster-Whisper"],
    status: "HOBBY",
    featured: true
  },
  {
    title: "Farmacia App",    description: "Aplicación web para encontrar farmacias disponibles en Chile, ver estadísticas y contactar farmacias de turno. Utiliza datos oficiales del Ministerio de Salud de Chile.",
    tech: ["React", "Tailwind CSS", "Vite"],
    status: "HOBBY",
    demo: "https://farmacias-app-chile.vercel.app/",
    shot: { name: "farmacias", layout: "tilt" },
    repo: "https://github.com/GnzaDev/Farmacias-APP-Chile"
  },
  {
    title: "StreamBot Discord",    description: "Bot para Discord que permite gestionar y anunciar transmisiones en vivo de Twitch y YouTube en servidores de Discord. Incluye comandos personalizados y notificaciones automáticas.",
    tech: ["Node.js", "Discord.js", "JavaScript"],
    status: "HOBBY",
    repo: "https://github.com/GnzaDev/StreamBotDiscord"
  },
  {
    title: "KeysBot",    description: "Plataforma SaaS para que dueños de tiendas de licencias digitales (Windows, Office) configuren y gestionen su propio bot de WhatsApp sin tocar código. Dashboard con React y webhooks. Proyecto hecho por hobby.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "InsForge"],
    status: "PRIVATE"
  }
];

const inProduction = projects.filter(project => project.status === "PRODUCTION").length;

export const stats = [
  { label: "PROYECTOS", value: `${inProduction} DE ${projects.length} EN PRODUCCIÓN` },
  { label: "STACK", value: "REACT/NEXT.JS" },
  { label: "UBICACIÓN", value: "CHILE" }
];

// Actualmente aprendiendo
export const learning = [
  "Node.js avanzado",
  "Mejorando arquitectura frontend",
  "Automatización con n8n",
  "APIs REST & Edge Functions",
  "React Native apps"
];

// Intereses y hobbies (opcional)
export const interests = [
  "Open Source",
  "UI/UX Design",
  "Automatización",
  "Nuevas tecnologías",
  "Gaming"
];

// Certificaciones otorgadas por INACAP
export const certifications = [
  "Arquitectura en la nube",
  "Desarrollador Full Stack",
  "Desarrollo básico de aplicaciones",
  "Diseño y gestión de bases de datos",
  "Diseño de sistemas ágiles",
  "Soporte computacional"
];

// Servicios que ofreces (opcional)
export const services = [
  {
    title: "Desarrollo Web",
    description: "Aplicaciones web modernas con React y Next.js",
    icon: "code"
  },
  {
    title: "Desarrollo Móvil",
    description: "Apps nativas con React Native y Expo",
    icon: "mobile"
  },
  {
    title: "Consultoría",
    description: "Asesoría técnica y arquitectura de software",
    icon: "consulting"
  }
];

// Testimonios (opcional - para cuando tengas)
export const testimonials = [
  // {
  //   name: "Cliente/Colega",
  //   role: "Cargo",
  //   company: "Empresa",
  //   text: "Testimonio sobre tu trabajo...",
  //   avatar: "/path/to/avatar.jpg"
  // }
];

// Redes sociales adicionales (opcional)
export const socialLinks = {
  github: "https://github.com/GnzaDev",
  linkedin: "https://www.linkedin.com/in/gonzalo-bustamante-ramos/",
  twitter: "",
  portfolio: "https://portfolio.gnza.dev",
  blog: ""
};

export const navLinks = [
  { href: '#about', label: 'SOBRE MÍ' },
  { href: '#skills', label: 'HABILIDADES' },
  { href: '#experience', label: 'EXPERIENCIA' },
  { href: '#projects', label: 'PROYECTOS' },
  { href: '#contact', label: 'CONTACTO' },
];
