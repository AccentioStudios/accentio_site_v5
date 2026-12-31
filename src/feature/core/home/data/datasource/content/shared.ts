import type { ClientLogo, LabProduct, Profile, ResearchTopic, TeamMember } from "../../../domain/entity/home.entity";

/**
 * Locale-INDEPENDENT content: URLs and product names. Kept in one place so the
 * three language files only carry actual copy — a social URL or a
 * product name must never drift between locales.
 */

export const BLOG_URL = "https://blog.accentiostudios.com";
export const CONTACT_EMAIL = "hello@accentiostudios.com";

export const SOCIAL: Profile[] = [
  { network: "X", href: "https://x.com/accentiostudios/?utm_source=web" },
  { network: "LinkedIn", href: "https://www.linkedin.com/company/accentiostudios/?utm_source=web" },
  { network: "Instagram", href: "https://www.instagram.com/Accentiostudios/?utm_source=web" },
  { network: "GitHub", href: "https://github.com/AccentioStudios/?utm_source=web" },
  { network: "YouTube", href: "https://www.youtube.com/@accentiostudios?utm_source=web" },
];

/** The article behind each research question. Each locale adds the question and the finding. */
type ResearchSource = Omit<ResearchTopic, "question" | "finding">;

const BLOG_PHOTOS = `${BLOG_URL}/content/images/size/w1000/format/webp`;

export const RESEARCH = {
  firstTime: {
    href: `${BLOG_URL}/next-billion-users-el-reto-de-crear-para-usuarios-del-futuro/`,
    photo: `${BLOG_PHOTOS}/2026/06/african-man-harvesting-vegetables.jpg`,
  },
  smallBusiness: {
    href: `${BLOG_URL}/como-disminuir-potenciales-riesgos-en-las-mipymes-de-latam/`,
    photo: `${BLOG_PHOTOS}/2026/06/alev-takil-fYyYz38bUkQ-unsplash.jpg`,
  },
  emotion: {
    href: `${BLOG_URL}/que-es-emotional-design/`,
    photo: `${BLOG_PHOTOS}/2026/07/7wapM6H.jpg`,
  },
} satisfies Record<string, ResearchSource>;

/** What an Accentio Labs card shows in every language. Each locale adds the words. */
type LabCard = Omit<LabProduct, "description" | "action">;

const CONTACT_SLIDE = 12;

export const LABS = {
  bohemian: {
    name: "Bohemian",
    background: "#141413",
    photo: "/labs/bohemian.webp",
    logo: "/labs/bohemian-logo.svg",
    logoWidth: "72%",
    href: "https://play.google.com/store/apps/details?id=com.accentiostudios.bohemian",
  },
  payments: {
    name: "Accentio Payments",
    background: "var(--blue-900)",
    logo: "/labs/payments.svg",
    logoWidth: "78%",
    page: "/labs/payments",
  },
  maneki: {
    name: "Maneki",
    background: "#D4442E",
    logo: "/labs/maneki.svg",
    animation: "maneki-cat",
    logoWidth: "62%",
    page: "/labs/maneki",
  },
  kanpachi: {
    name: "Kanpachi",
    background: "#141210",
    photo: "/labs/kanpachi-shapes.svg",
    logo: "/labs/kanpachi.svg",
    logoWidth: "72%",
    href: "https://kanpachi.accentio.dev/",
  },
  dash: {
    name: "Dash",
    background: "#12333E",
    photo: "/labs/dash-dial.svg",
    logo: "/labs/dash-logo.svg",
    logoWidth: "56%",
    target: CONTACT_SLIDE,
  },
} satisfies Record<string, LabCard>;

/** What a team member shows in every language. Each locale adds the role and the bio. */
type TeamCard = Omit<TeamMember, "role" | "bio">;

export const TEAM = {
  alvaro: {
    name: "Alvaro Gabriel Gomez",
    photo: "/team/alvaro.png",
    profiles: [
      { network: "LinkedIn", href: "https://www.linkedin.com/in/alvarogabrielgomez/" },
      { network: "GitHub", href: "https://github.com/alvarogabrielgomez" },
    ],
  },
  angela: {
    name: "Angela Potenza",
    photo: "/team/angela.png",
    profiles: [{ network: "LinkedIn", href: "https://www.linkedin.com/in/angelapotenza/" }],
  },
  victor: {
    name: "Victor Lovera",
    photo: "/team/victor.png",
    profiles: [{ network: "LinkedIn", href: "https://www.linkedin.com/in/victorlovera/" }],
  },
} satisfies Record<string, TeamCard>;

/** Real client logos only. Adding a client is one row here plus its file. */
export const CLIENT_LOGOS: ClientLogo[] = [
  { name: "Plus351", src: "/clients_logos/plus351.webp", height: 44 },
  { name: "500 Historias", src: "/clients_logos/500h-white.webp", height: 48 },
  { name: "Quick Command", src: "/clients_logos/quick-command.svg", height: 38 },
  { name: "GK One", src: "/clients_logos/gk-one.svg", height: 34 },
];
