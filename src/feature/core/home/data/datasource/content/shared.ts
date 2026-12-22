import type { ClientLogo, FooterLink, LabProduct } from "../../../domain/entity/home.entity";

/**
 * Locale-INDEPENDENT content: URLs and product names. Kept in one place so the
 * three language files only carry actual copy — a social URL or a
 * product name must never drift between locales.
 */

export const BLOG_URL = "https://blog.accentiostudios.com";
export const CONTACT_EMAIL = "hello@accentiostudios.com";

export const SOCIAL_LINKS: FooterLink[] = [
  { label: "X", href: "https://x.com/accentiostudios/?utm_source=web" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/accentiostudios/?utm_source=web" },
  { label: "Instagram", href: "https://www.instagram.com/Accentiostudios/?utm_source=web" },
  { label: "GitHub", href: "https://github.com/AccentioStudios/?utm_source=web" },
  { label: "YouTube", href: "https://www.youtube.com/@accentiostudios?utm_source=web" },
];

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
  },
  maneki: {
    name: "Maneki",
    background: "#D4442E",
    logo: "/labs/maneki.svg",
    animation: "maneki-cat",
    logoWidth: "62%",
    target: CONTACT_SLIDE,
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

/** Real client logos only. Adding a client is one row here plus its file. */
export const CLIENT_LOGOS: ClientLogo[] = [
  { name: "500H", src: "/clients_logos/500h.webp", height: 48 },
  { name: "Quick Command", src: "/clients_logos/quick-command.svg", height: 38 },
  { name: "GK One", src: "/clients_logos/gk-one.svg", height: 34 },
];
