import type { HomeContent } from "../../../domain/entity/home.entity";
import { PRODUCT_PLANETS, PROJECT_PLANETS, SOCIAL_LINKS, BLOG_URL, CONTACT_EMAIL } from "./shared";

/**
 * English storyboard content. The accent word of every headline is chosen to
 * carry the same beat as the Spanish original — the flight metaphor and the
 * "one italic word" rule survive the translation.
 */
export const homeEn: HomeContent = {
  copy: {
    hero: {
      eyebrow: "Accentio Studios",
      headline: { pre: "The journey of ", accent: "creating", post: "" },
      lead: "We design and build digital products with UX at the core. Come aboard — liftoff starts with a scroll.",
      cta: "Start the journey ↓",
      scrollHint: "Scroll to begin",
      hud: {
        checklist: "PRE-LAUNCH",
        nav: "NAVIGATION",
        prop: "PROPULSION",
        ign: "IGNITION",
      },
    },
    planetFront: {
      eyebrow: "Planet 01 · ship in front",
      headline: { pre: "In a world that changes ", accent: "constantly,", post: "" },
    },
    planetBehind: {
      eyebrow: "Planet 02 · ship behind",
      headline: { pre: "cutting-edge technology belongs only to ", accent: "the giants.", post: "" },
    },
    belt: {
      headline: { pre: "What if ", accent: "anyone", post: " could compete with them?" },
    },
    clarity: {
      headline: { pre: "We start with ", accent: "clarity", post: "" },
      body: "Before designing, we understand what you want to achieve. Whether you're launching a product or growing your business, the goal has to be clear.",
    },
    problem: {
      headline: { pre: "The problem ", accent: "guides", post: " the design" },
      body: "Every screen, interaction and animation serves the solution. If it doesn't help solve the real problem, it doesn't ship.",
    },
    services: {
      label: "What we do",
      itemPrefix: "Service",
      climaxLead: "Design isn't only how it looks.",
      climaxHeadline: { pre: "It's how a spark becomes ", accent: "a wildfire.", post: "" },
    },
    products: {
      eyebrow: "A system of 3 worlds",
      headline: { pre: "That's why we build technology ", accent: "anyone", post: " can use" },
    },
    projects: {
      eyebrow: "Planets we've already visited",
      headline: { pre: "Worlds we've put ", accent: "into orbit", post: "" },
    },
    numbers: { title: "And the numbers prove it" },
    clients: {
      eyebrow: "08 — Clients",
      headline: { pre: "", accent: "#SuccessStories", post: " with Accentio" },
      cta: "Read their story",
      trust: "Trusted by",
    },
    contact: {
      eyebrow: "Landing · let's talk",
      headline: { pre: "We land where your project ", accent: "begins", post: "" },
      budgetLabel: "Budget (USD)",
      send: "Send →",
      contactLabel: "Contact",
      privacy: "Privacy policy",
    },
  },

  nav: [
    { label: "Studio", target: 1 },
    { label: "Products", target: 7 },
    { label: "Blog", href: BLOG_URL },
    { label: "Contact", target: 11 },
  ],

  dotLabels: [
    "Cockpit · pre-launch",
    "Planet 1 · ahead",
    "Planet 2 · behind",
    "Belt · the question",
    "Orbit · clarity",
    "Orbit · problem-led",
    "Services",
    "Product system",
    "Projects · planets visited",
    "Ringed planet · numbers",
    "Clients · #SuccessStories",
    "Landing · contact",
  ],

  services: [
    { num: "01", name: "UX/UI product design", description: "Research, flows and interfaces. Our flagship service." },
    { num: "02", name: "Custom software", description: "Web and mobile apps, from idea to deploy." },
    { num: "03", name: "Staff augmentation", description: "Senior nearshore engineers, in your time zone." },
    { num: "04", name: "Licensable products", description: "Dash, Bohemian Gym and Omeleth, plug-and-play." },
    { num: "05", name: "Product strategy", description: "We define what to build, and why." },
    { num: "06", name: "Applied AI · EXA", description: "Conversational agents and automations that get things done." },
  ],

  products: [
    { name: "Dash", ...PRODUCT_PLANETS.dash },
    { name: "Bohemian Gym", ...PRODUCT_PLANETS.bohemian },
    { name: "Omeleth", ...PRODUCT_PLANETS.omeleth },
  ],

  projects: [
    {
      name: "500H",
      description: "Educational platforms · Camino del Dragón / Arisa. Learning Chinese in LatAm, in Spanish.",
      badge: "1st in LatAm",
      ...PROJECT_PLANETS.h500,
    },
    {
      name: "Ease",
      description: "Lean UX for a coherent design system that sped up the whole workflow.",
      badge: "−30% task cycle",
      ...PROJECT_PLANETS.ease,
    },
    {
      name: "Quick Command",
      description: "Removes manual configuration of remote devices.",
      badge: "−70% setup",
      ...PROJECT_PLANETS.quick,
    },
    {
      name: "GK One",
      description: "Accessibility: payment solutions for everyone, built around ease and security.",
      badge: "Payments for all",
      ...PROJECT_PLANETS.gkone,
    },
  ],

  stats: [
    { value: "6+", label: "client projects" },
    { value: "3+", label: "Accentio family products" },
    { value: "5", label: "countries" },
    { value: "3", label: "languages · EN · ES · PT" },
  ],

  testimonial: {
    quote:
      "Working with Accentio Studios was like stepping into a torrent of productive creativity. Great disposition for teamwork, high technical ability and a fresh touch for the unexpected — reaching results far beyond what we expected.",
    author: "Octavio Rodríguez",
    role: "CEO & Founder · ConectAldea",
    avatar: "/clients_photos/octavio.jpg",
  },

  clientCount: 6,

  budgetOptions: ["15K–50K", "50K–150K", "150K+"],

  footerColumns: [
    {
      title: "Navigate",
      links: [
        { label: "Studio" },
        { label: "Products" },
        { label: "Services" },
        { label: "Blog", href: BLOG_URL },
      ],
    },
    { title: "Social", links: SOCIAL_LINKS },
  ],

  contact: {
    email: CONTACT_EMAIL,
    note: "Let's grab a coffee ☕ We operate from LATAM and work with teams all over the world.",
  },

  copyright: `© ${new Date().getFullYear()} Accentio Studios`,
};
