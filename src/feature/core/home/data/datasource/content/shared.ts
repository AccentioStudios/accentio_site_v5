import type { FooterLink } from "../../../domain/entity/home.entity";

/**
 * Locale-INDEPENDENT content: colors, gradients, URLs. Kept in one place so the
 * three language files only carry actual copy — a planet gradient or a social
 * URL must never drift between locales.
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

/** Product planet spheres (CSS gradient + border). */
export const PRODUCT_PLANETS = {
  dash: { planet: "radial-gradient(circle at 38% 32%,#3a4f8c,#16203f)", border: "rgba(137,212,240,.45)" },
  bohemian: { planet: "radial-gradient(circle at 60% 35%,#45d6ce,#123a37)", border: "rgba(69,214,206,.45)" },
  omeleth: { planet: "radial-gradient(circle at 50% 35%,#8308EC,#2a103f)", border: "rgba(176,89,255,.45)" },
} as const;

/** Project planet spheres + badge accent colors. */
export const PROJECT_PLANETS = {
  h500: {
    badgeColor: "#89D4F0",
    planet: "radial-gradient(circle at 38% 32%,#3a4f8c,#16203f)",
    border: "rgba(137,212,240,.5)",
  },
  ease: {
    badgeColor: "#45D6CE",
    planet: "radial-gradient(circle at 60% 35%,#45d6ce,#123a37)",
    border: "rgba(69,214,206,.5)",
  },
  quick: {
    badgeColor: "#c79bff",
    planet: "radial-gradient(circle at 50% 35%,#8308EC,#2a103f)",
    border: "rgba(176,89,255,.5)",
  },
  gkone: {
    badgeColor: "#f4a0a0",
    planet: "radial-gradient(circle at 58% 35%,#d81926,#3a0d12)",
    border: "rgba(244,72,72,.5)",
  },
} as const;
