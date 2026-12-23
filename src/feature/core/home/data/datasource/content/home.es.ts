import type { HomeContent } from "../../../domain/entity/home.entity";
import { CLIENT_LOGOS, LABS, RESEARCH, TEAM, SOCIAL_LINKS, BLOG_URL, CONTACT_EMAIL } from "./shared";

/** Spanish (default) storyboard content — the original authored copy. */
export const homeEs: HomeContent = {
  copy: {
    hero: {
      headline: { pre: "Somos un laboratorio de ", accent: "UX", post: "" },
      lead: "Diseñamos apps para personas comunes. Sube a bordo. El despegue empieza con un scroll.",
      cta: "Iniciar el viaje",
      logosLabel: "Nuestros aliados",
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
    journey: {
      headline: { pre: "De la ", accent: "pregunta", post: " al producto" },
      body: "Antes de diseñar una app, miramos cómo vive y trabaja la gente que la va a usar. Si no vemos para qué le sirve, no la hacemos.",
    },
    method: {
      headline: { pre: "Probamos hasta que se ", accent: "entienda", post: "" },
    },
    research: {
      headline: { pre: "Lo que ", accent: "investigamos", post: "" },
      lead: "Tres preguntas que nos hacemos en el laboratorio y lo que sabemos hasta ahora.",
      read: "Leer en el blog",
      climax: { pre: "Algunas preguntas se vuelven ", accent: "productos", post: "" },
    },
    labs: {
      headline: { pre: "El laboratorio va ", accent: "a bordo", post: "" },
      lead: "Estos son nuestros propios productos. Creamos para negocios pequeños y personas comunes las herramientas que hoy pagan las grandes empresas.",
      previous: "Producto anterior",
      next: "Producto siguiente",
    },
    projects: {
      headline: { pre: "Lo que ", accent: "comprobamos", post: " con nuestros aliados" },
      lead: "3+ productos propios y 6+ proyectos con aliados, en 5 países y 3 idiomas.",
      maintenance: "¿Ya tienes una app? Corregimos sus errores y la cuidamos.",
      maintenanceLink: { label: "Escríbenos", target: 12 },
    },
    team: {
      headline: { pre: "Conoce a la ", accent: "tripulación", post: "" },
      lead: "Somos tres. Trabajamos en español, portugués e inglés desde 2022.",
    },
    blog: {
      headline: { pre: "El cuaderno de ", accent: "bitácora", post: "" },
      lead: "En el blog escribimos lo que aprendemos en el camino.",
      visit: "Ver el blog",
    },
    contact: {
      headline: { pre: "Aterrizamos donde estás ", accent: "tú", post: "" },
      nameLabel: "Nombre",
      topicLabel: "Tema",
      optional: "(opcional)",
      messageLabel: "¿Qué nos quieres contar?",
      send: "Escribir el correo",
      sendHint: "Se abre tu app de correo con el mensaje listo para enviar.",
      openedHint: "Revisa tu app de correo y pulsa enviar. Si no se abrió, escríbenos a la dirección de abajo.",
      mailSubject: "Mensaje desde el sitio",
      contactLabel: "Contacto",
      privacy: "Política de privacidad",
    },
  },

  nav: [
    { label: "Investigación", target: 6 },
    { label: "Productos", target: 7 },
    { label: "Blog", href: BLOG_URL },
    { label: "Contacto", target: 12, keepOnMobile: true },
  ],

  dotLabels: [
    "Inicio",
    "El mundo cambia",
    "Tecnología de punta",
    "Tu órbita",
    "De la pregunta al producto",
    "Cómo probamos",
    "Lo que investigamos",
    "Labs",
    "Con nuestros aliados",
    "Testimonio",
    "Equipo",
    "Blog",
    "Contacto",
  ],

  method: [
    { name: "Pensar", description: "Escribimos una hipótesis: qué se le complica a la gente y qué lo resolvería." },
    { name: "Hacer", description: "Armamos la versión más pequeña que sirve para probarla. A veces basta con papel." },
    { name: "Comprobar", description: "La ponemos en manos de la gente. Lo que no se entiende vuelve al principio." },
  ],

  research: [
    {
      ...RESEARCH.firstTime,
      question: "¿Cómo diseñas para quien se conecta por primera vez?",
      finding: "Con apps ligeras, que sirvan sin conexión y se expliquen con íconos.",
    },
    {
      ...RESEARCH.smallBusiness,
      question: "¿Por qué cierran tantos negocios pequeños?",
      finding: "Una razón: compiten sin las herramientas de los grandes. En 2018, 6 de cada 10 microempresas de México no usaban computadora.",
    },
    {
      ...RESEARCH.emotion,
      question: "¿Por qué da gusto usar algunas apps?",
      finding: "Porque responden como esperas. Esa alegría se recuerda y te hace volver.",
    },
  ],

  labs: [
    { ...LABS.maneki, description: "Placas con NFC y QR para negocios locales. Tu cliente acerca el teléfono y llega a tus reseñas en Google.", action: "En desarrollo, pregúntanos" },
    { ...LABS.kanpachi, description: "Una LAN privada para jugar con amigos por internet. Abre una sala, pasa el código y a jugar. Sin cuentas.", action: "Descargar gratis" },
    { ...LABS.dash, description: "Un centro de mando para tu empresa. Métricas, proyectos, contratos y clientes en un solo lugar.", action: "En desarrollo, pregúntanos" },
    { ...LABS.payments, description: "Un motor de cobros y licencias. Junta Stripe, Mercado Pago y PayPal en un solo registro.", action: "Solo para las apps de Accentio" },
    { ...LABS.bohemian, description: "La app que reemplaza tu cuaderno de entrenamiento, también sin internet. Después llega Bohemian Gym, con la marca de tu gimnasio.", action: "Descargar en Google Play" },
  ],

  projects: [
    {
      question: "¿Se puede aprender chino desde el español?",
      name: "500H",
      description: "Camino del Dragón y Arisa, plataformas educativas para LatAm.",
      result: "1ª en LatAm",
    },
    {
      question: "¿Qué hace más rápido a un equipo?",
      name: "Ease",
      description: "Lean UX y un sistema de diseño coherente.",
      result: "−30% entre tareas",
    },
    {
      question: "¿Se puede configurar un equipo sin tocarlo?",
      name: "Quick Command",
      description: "Elimina la configuración manual de equipos a distancia.",
      result: "−70% de configuración",
    },
    {
      question: "¿Un pago puede ser fácil y seguro?",
      name: "GK One",
      description: "Soluciones de pago accesibles.",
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
    { ...TEAM.alvaro, role: "Co-Founder, Dev, UX, CEO", bio: "Flutter, web full-stack y diseño UX/UI." },
    { ...TEAM.angela, role: "Co-Founder, CMO, UX Designer", bio: "Inbound marketing, marketing relacional y diseño UX." },
    { ...TEAM.victor, role: "Full-stack Developer", bio: "Mobile y web, sobre todo frontend: Vue, React, Flutter y Laravel." },
  ],

  clientLogos: CLIENT_LOGOS,

  topics: ["Productos", "Mantenimiento", "Otro"],

  blogUrl: BLOG_URL,

  footerColumns: [
    {
      title: "Navegar",
      links: [
        { label: "Investigación", target: 6 },
        { label: "Productos", target: 7 },
        { label: "Equipo", target: 10 },
        { label: "Blog", href: BLOG_URL },
      ],
    },
    { title: "Redes", links: SOCIAL_LINKS },
  ],

  contact: {
    email: CONTACT_EMAIL,
    note: "Tomemos un café. Creamos desde LATAM para todo el mundo.",
  },

  copyright: `© ${new Date().getFullYear()} Accentio Studios`,
};
