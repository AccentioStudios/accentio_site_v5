import type { HomeContent } from "../../../domain/entity/home.entity";
import { PRODUCT_PLANETS, PROJECT_PLANETS, SOCIAL_LINKS, BLOG_URL, CONTACT_EMAIL } from "./shared";

/** Spanish (default) storyboard content — the original authored copy. */
export const homeEs: HomeContent = {
  copy: {
    hero: {
      eyebrow: "Accentio Studios",
      headline: { pre: "El viaje de ", accent: "crear", post: "" },
      lead: "Diseñamos y construimos productos digitales con UX al centro. Sube a bordo — el despegue empieza con un scroll.",
      cta: "Iniciar el viaje ↓",
      scrollHint: "Scroll para iniciar",
      hud: {
        checklist: "PRE-DESPEGUE",
        nav: "NAVEGACIÓN",
        prop: "PROPULSIÓN",
        ign: "IGNICIÓN",
      },
    },
    planetFront: {
      eyebrow: "Planeta 01 · nave por delante",
      headline: { pre: "En un mundo que cambia ", accent: "constantemente,", post: "" },
    },
    planetBehind: {
      eyebrow: "Planeta 02 · nave por detrás",
      headline: { pre: "La tecnología de punta solo la tienen ", accent: "los grandes.", post: "" },
    },
    belt: {
      headline: { pre: "¿Y si ", accent: "cualquiera", post: " pudiera competir como ellos?" },
    },
    clarity: {
      headline: { pre: "Empezamos con ", accent: "claridad", post: "" },
      body: "Antes de diseñar, entendemos qué quieres lograr. Sea lanzar un producto o crecer tu negocio, el objetivo debe ser claro.",
    },
    problem: {
      headline: { pre: "El problema ", accent: "guía", post: " el diseño" },
      body: "Cada pantalla, interacción y animación sirve a la solución. Si no ayuda a resolver el problema real, no va.",
    },
    services: {
      label: "Lo que hacemos",
      itemPrefix: "Servicio",
      climaxLead: "El diseño no es solo cómo se ve.",
      climaxHeadline: { pre: "Es cómo una chispa se vuelve ", accent: "una hoguera.", post: "" },
    },
    products: {
      eyebrow: "Un sistema de 3 mundos",
      headline: { pre: "Por eso construimos tecnología que ", accent: "cualquiera", post: " puede usar" },
    },
    projects: {
      eyebrow: "Planetas que ya visitamos",
      headline: { pre: "Mundos que ya pusimos ", accent: "en órbita", post: "" },
    },
    numbers: { title: "Y los números lo prueban" },
    clients: {
      eyebrow: "08 — Clientes",
      headline: { pre: "", accent: "#SuccessStories", post: " con Accentio" },
      cta: "Conocer su historia",
      trust: "Confían en nosotros",
    },
    contact: {
      eyebrow: "Aterrizaje · hablemos",
      headline: { pre: "Aterrizamos donde ", accent: "empieza", post: " tu proyecto" },
      budgetLabel: "Presupuesto (USD)",
      send: "Enviar →",
      contactLabel: "Contacto",
      privacy: "Política de privacidad",
    },
  },

  nav: [
    { label: "Estudio", target: 1 },
    { label: "Productos", target: 7 },
    { label: "Blog", href: BLOG_URL },
    { label: "Contacto", target: 11 },
  ],

  dotLabels: [
    "Cabina · pre-despegue",
    "Planeta 1 · por delante",
    "Planeta 2 · por detrás",
    "Cinturón · pregunta",
    "Órbita · claridad",
    "Órbita · problema guía",
    "Servicios",
    "Sistema de productos",
    "Proyectos · planetas visitados",
    "Planeta anillos · números",
    "Clientes · #SuccessStories",
    "Aterrizaje · contacto",
  ],

  services: [
    { num: "01", name: "Diseño de producto UX/UI", description: "Investigación, flujos e interfaces. Nuestro servicio insignia." },
    { num: "02", name: "Software a medida", description: "Apps web y mobile, de la idea al deploy." },
    { num: "03", name: "Staff Augmentation", description: "Ingenieros senior nearshore, en tu zona horaria." },
    { num: "04", name: "Productos licenciables", description: "Dash, Bohemian Gym y Omeleth, plug-and-play." },
    { num: "05", name: "Estrategia de producto", description: "Definimos qué construir y por qué." },
    { num: "06", name: "IA aplicada · EXA", description: "Agentes y automatizaciones conversacionales que ejecutan." },
  ],

  products: [
    { name: "Dash", ...PRODUCT_PLANETS.dash },
    { name: "Bohemian Gym", ...PRODUCT_PLANETS.bohemian },
    { name: "Omeleth", ...PRODUCT_PLANETS.omeleth },
  ],

  projects: [
    {
      name: "500H",
      description: "Plataformas educativas · Camino del Dragón / Arisa. Aprender chino en LatAm, en español.",
      badge: "1ª en LatAm",
      ...PROJECT_PLANETS.h500,
    },
    {
      name: "Ease",
      description: "Lean UX para un sistema de diseño coherente que aceleró el flujo de trabajo.",
      badge: "−30% entre tareas",
      ...PROJECT_PLANETS.ease,
    },
    {
      name: "Quick Command",
      description: "Elimina la configuración manual de equipos a distancia.",
      badge: "−70% setup",
      ...PROJECT_PLANETS.quick,
    },
    {
      name: "GK One",
      description: "Accesibilidad: soluciones de pago para todos, con foco en facilidad y seguridad.",
      badge: "Pagos para todos",
      ...PROJECT_PLANETS.gkone,
    },
  ],

  stats: [
    { value: "6+", label: "proyectos para clientes" },
    { value: "3+", label: "productos familia Accentio" },
    { value: "5", label: "países" },
    { value: "3", label: "idiomas · EN · ES · PT" },
  ],

  testimonial: {
    quote:
      "Trabajar con Accentio Studios fue entrar en un torrente de creatividad productiva. Excelente disposición para el trabajo en equipo, altas capacidades técnicas y un toque fresco para lo inesperado — alcanzando logros mucho más allá de lo esperado.",
    author: "Octavio Rodríguez",
    role: "CEO & Founder · ConectAldea",
    avatar: "/clients_photos/octavio.jpg",
  },

  clientCount: 6,

  budgetOptions: ["15K–50K", "50K–150K", "150K+"],

  footerColumns: [
    {
      title: "Navegar",
      links: [
        { label: "Estudio" },
        { label: "Productos" },
        { label: "Servicios" },
        { label: "Blog", href: BLOG_URL },
      ],
    },
    { title: "Redes", links: SOCIAL_LINKS },
  ],

  contact: {
    email: CONTACT_EMAIL,
    note: "Tomemos un café ☕ Operamos desde LATAM y trabajamos con equipos de todo el mundo.",
  },

  copyright: `© ${new Date().getFullYear()} Accentio Studios`,
};
