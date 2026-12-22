import type { HomeContent } from "../../../domain/entity/home.entity";
import { CLIENT_LOGOS, LABS, SOCIAL_LINKS, BLOG_URL, CONTACT_EMAIL } from "./shared";

/** Spanish (default) storyboard content — the original authored copy. */
export const homeEs: HomeContent = {
  copy: {
    hero: {
      headline: { pre: "El viaje de ", accent: "crear", post: "" },
      lead: "Diseñamos y construimos productos digitales con UX al centro. Sube a bordo. El despegue empieza con un scroll.",
      cta: "Iniciar el viaje",
      logosLabel: "Confían en nosotros",
    },
    planetFront: {
      headline: { pre: "El mundo cambia ", accent: "sin parar.", post: "" },
    },
    planetBehind: {
      headline: { pre: "La tecnología de punta solo la tienen ", accent: "los grandes.", post: "" },
    },
    belt: {
      headline: { pre: "Nosotros la ponemos en ", accent: "tu órbita.", post: "" },
    },
    clarity: {
      headline: { pre: "Empezamos con ", accent: "claridad", post: "" },
      body: "Antes de diseñar, entendemos qué quieres lograr, sea lanzar un producto o crecer tu negocio. Sin ese objetivo claro, no diseñamos.",
    },
    problem: {
      headline: { pre: "El problema ", accent: "guía", post: " el diseño" },
      body: "Cada pantalla y cada animación sirve a la solución. Si no resuelve el problema real, no va.",
    },
    services: {
      headline: { pre: "Lo que ", accent: "hacemos", post: "" },
      climaxLead: "El diseño hace más que verse bien.",
      climaxHeadline: { pre: "Convierte una chispa en ", accent: "una hoguera.", post: "" },
    },
    labs: {
      headline: { pre: "El laboratorio va ", accent: "a bordo", post: "" },
      lead: "El laboratorio de productos del estudio. Creamos para negocios pequeños y personas comunes las herramientas que hoy pagan las grandes empresas.",
      previous: "Producto anterior",
      next: "Producto siguiente",
    },
    projects: {
      headline: { pre: "Mundos que ya pusimos ", accent: "en órbita", post: "" },
    },
    numbers: {
      headline: { pre: "6+ proyectos para clientes y 3+ productos propios, en ", accent: "5 países", post: " y 3 idiomas" },
    },
    clients: {
      headline: { pre: "Así fue ", accent: "volar", post: " con nosotros" },
    },
    team: {
      headline: { pre: "Conoce a la ", accent: "tripulación", post: "" },
      lead: "Somos tres. Trabajamos en español, portugués e inglés desde 2022.",
    },
    contact: {
      headline: { pre: "Aterrizamos donde ", accent: "empieza", post: " tu proyecto" },
      nameLabel: "Nombre",
      budgetLabel: "Presupuesto en USD",
      optional: "(opcional)",
      messageLabel: "¿Qué quieres construir?",
      send: "Escribir el correo",
      sendHint: "Se abre tu app de correo con el mensaje listo para enviar.",
      openedHint: "Revisa tu app de correo y pulsa enviar. Si no se abrió, escríbenos a la dirección de abajo.",
      mailSubject: "Nuevo proyecto",
      contactLabel: "Contacto",
      privacy: "Política de privacidad",
    },
  },

  nav: [
    { label: "Estudio", target: 1 },
    { label: "Productos", target: 7 },
    { label: "Blog", href: BLOG_URL },
    { label: "Contacto", target: 12, keepOnMobile: true },
  ],

  dotLabels: [
    "Inicio",
    "El mundo cambia",
    "Tecnología de punta",
    "Tu órbita",
    "Claridad",
    "El problema",
    "Servicios",
    "Labs",
    "Proyectos",
    "Cifras",
    "Clientes",
    "Equipo",
    "Contacto",
  ],

  services: [
    { name: "Diseño de producto UX/UI", description: "Investigación, flujos e interfaces. Nuestro servicio insignia." },
    { name: "Software a medida", description: "Apps web y mobile, de la idea al deploy." },
    { name: "Staff Augmentation", description: "Ingenieros senior nearshore, en tu zona horaria." },
    { name: "Productos licenciables", description: "Dash, Bohemian Gym y Omeleth, listos para usar." },
    { name: "Estrategia de producto", description: "Definimos qué construir y por qué." },
    { name: "IA aplicada · EXA", description: "Agentes y automatizaciones conversacionales que ejecutan." },
  ],

  labs: [
    { ...LABS.bohemian, description: "La app que reemplaza tu cuaderno de entrenamiento, también sin internet. Después llega Bohemian Gym, con la marca de tu gimnasio.", action: "Descargar en Google Play" },
    { ...LABS.payments, description: "Un motor de cobros y licencias. Junta Stripe, Mercado Pago y PayPal en un solo registro.", action: "Solo para las apps de Accentio" },
    { ...LABS.maneki, description: "Placas con NFC y QR para negocios locales. Tu cliente acerca el teléfono y llega a tus reseñas en Google.", action: "En desarrollo, pregúntanos" },
    { ...LABS.kanpachi, description: "Una LAN privada para jugar con amigos por internet. Abre una sala, pasa el código y a jugar. Sin cuentas.", action: "Descargar gratis" },
    { ...LABS.dash, description: "Un centro de mando para tu empresa. Métricas, proyectos, contratos y clientes en un solo lugar.", action: "En desarrollo, pregúntanos" },
  ],

  projects: [
    {
      name: "500H",
      description: "Plataformas educativas: Camino del Dragón y Arisa. Aprender chino en LatAm, en español.",
      result: "1ª en LatAm",
    },
    {
      name: "Ease",
      description: "Lean UX y un sistema de diseño coherente. Su equipo trabaja más rápido.",
      result: "−30% entre tareas",
    },
    {
      name: "Quick Command",
      description: "Elimina la configuración manual de equipos a distancia.",
      result: "−70% de configuración",
    },
    {
      name: "GK One",
      description: "Soluciones de pago accesibles, con foco en facilidad y seguridad.",
      result: "Pagos para todos",
    },
  ],

  testimonial: {
    quote:
      "Trabajar con Accentio Studios fue entrar en un torrente de creatividad productiva. Excelente disposición para el trabajo en equipo, altas capacidades técnicas y un toque fresco para lo inesperado, alcanzando logros mucho más allá de lo esperado.",
    author: "Octavio Rodríguez",
    role: "CEO & Founder · ConectAldea",
    avatar: "/clients_photos/octavio.jpg",
  },

  team: [
    {
      name: "Alvaro Gabriel Gomez",
      role: "Co-Founder, Dev, UX, CEO",
      bio: "Flutter, web full-stack y diseño UX/UI.",
      photo: "/team/alvaro.png",
    },
    {
      name: "Angela Potenza",
      role: "Co-Founder, CMO, UX Designer",
      bio: "Inbound marketing, marketing relacional y diseño UX.",
      photo: "/team/angela.png",
    },
    {
      name: "Victor Lovera",
      role: "Full-stack Developer",
      bio: "Mobile y web, sobre todo frontend: Vue, React, Flutter y Laravel.",
      photo: "/team/victor.png",
    },
  ],

  clientLogos: CLIENT_LOGOS,

  budgetOptions: ["15K–50K", "50K–150K", "150K+"],

  footerColumns: [
    {
      title: "Navegar",
      links: [
        { label: "Estudio", target: 1 },
        { label: "Productos", target: 7 },
        { label: "Servicios", target: 6 },
        { label: "Blog", href: BLOG_URL },
      ],
    },
    { title: "Redes", links: SOCIAL_LINKS },
  ],

  contact: {
    email: CONTACT_EMAIL,
    note: "Tomemos un café. Operamos desde LATAM y trabajamos con equipos de todo el mundo.",
  },

  copyright: `© ${new Date().getFullYear()} Accentio Studios`,
};
