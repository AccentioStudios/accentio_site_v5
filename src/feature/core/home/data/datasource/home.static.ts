import type { HomeContent } from "../../domain/entity/home.entity";

/**
 * Static, in-memory source of the storyboard content.
 * This is the single source of truth for the "El viaje de crear" copy.
 * (A future HTTP/CMS datasource would implement the same shape.)
 */
export class HomeStaticDataSource {
  get(): HomeContent {
    return {
      nav: [
        { label: "Estudio", target: 1 },
        { label: "Productos", target: 7 },
        { label: "Blog", href: "https://blog.accentiostudios.com" },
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
        { name: "Dash", planet: "radial-gradient(circle at 38% 32%,#3a4f8c,#16203f)", border: "rgba(137,212,240,.45)" },
        { name: "Bohemian Gym", planet: "radial-gradient(circle at 60% 35%,#45d6ce,#123a37)", border: "rgba(69,214,206,.45)" },
        { name: "Omeleth", planet: "radial-gradient(circle at 50% 35%,#8308EC,#2a103f)", border: "rgba(176,89,255,.45)" },
      ],

      projects: [
        {
          name: "500H",
          description: "Plataformas educativas · Camino del Dragón / Arisa. Aprender chino en LatAm, en español.",
          badge: "1ª en LatAm",
          badgeColor: "#89D4F0",
          planet: "radial-gradient(circle at 38% 32%,#3a4f8c,#16203f)",
          border: "rgba(137,212,240,.5)",
        },
        {
          name: "Ease",
          description: "Lean UX para un sistema de diseño coherente que aceleró el flujo de trabajo.",
          badge: "−30% entre tareas",
          badgeColor: "#45D6CE",
          planet: "radial-gradient(circle at 60% 35%,#45d6ce,#123a37)",
          border: "rgba(69,214,206,.5)",
        },
        {
          name: "Quick Command",
          description: "Elimina la configuración manual de equipos a distancia.",
          badge: "−70% setup",
          badgeColor: "#c79bff",
          planet: "radial-gradient(circle at 50% 35%,#8308EC,#2a103f)",
          border: "rgba(176,89,255,.5)",
        },
        {
          name: "GK One",
          description: "Accesibilidad: soluciones de pago para todos, con foco en facilidad y seguridad.",
          badge: "Pagos para todos",
          badgeColor: "#f4a0a0",
          planet: "radial-gradient(circle at 58% 35%,#d81926,#3a0d12)",
          border: "rgba(244,72,72,.5)",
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
            { label: "Blog", href: "https://blog.accentiostudios.com" },
          ],
        },
        {
          title: "Redes",
          links: [
            { label: "X", href: "https://x.com/accentiostudios/?utm_source=web" },
            { label: "LinkedIn", href: "https://www.linkedin.com/company/accentiostudios/?utm_source=web" },
            { label: "Instagram", href: "https://www.instagram.com/Accentiostudios/?utm_source=web" },
            { label: "GitHub", href: "https://github.com/AccentioStudios/?utm_source=web" },
            { label: "YouTube", href: "https://www.youtube.com/@accentiostudios?utm_source=web" },
          ],
        },
      ],

      contact: {
        email: "hola@accentiostudios.com",
        note: "Tomemos un café ☕ Operamos desde LATAM y trabajamos con equipos de todo el mundo.",
      },

      // year computed at render (build-time for the static page) so it never
      // needs a manual bump each January
      copyright: `© ${new Date().getFullYear()} Accentio Studios`,
    };
  }
}
