import type { HomeContent } from "../../../domain/entity/home.entity";
import { CLIENT_LOGOS, LABS, SOCIAL_LINKS, BLOG_URL, CONTACT_EMAIL } from "./shared";

/**
 * English storyboard content. The accent word of every headline is chosen to
 * carry the same beat as the Spanish original — the flight metaphor and the
 * "one italic word" rule survive the translation.
 */
export const homeEn: HomeContent = {
  copy: {
    hero: {
      headline: { pre: "The journey of ", accent: "creating", post: "" },
      lead: "We design and build digital products with UX at the core. Come aboard. Liftoff starts with a scroll.",
      cta: "Start the journey",
      logosLabel: "They trust us",
    },
    planetFront: {
      headline: { pre: "The world changes ", accent: "nonstop.", post: "" },
    },
    planetBehind: {
      headline: { pre: "Cutting-edge technology belongs only to ", accent: "the giants.", post: "" },
    },
    belt: {
      headline: { pre: "We bring it into ", accent: "your orbit.", post: "" },
    },
    clarity: {
      headline: { pre: "We start with ", accent: "clarity", post: "" },
      body: "Before designing, we understand what you want to achieve, whether that's launching a product or growing your business. Without a clear goal, we don't design.",
    },
    problem: {
      headline: { pre: "The problem ", accent: "guides", post: " the design" },
      body: "Every screen and every animation serves the solution. If it doesn't solve the real problem, it doesn't ship.",
    },
    services: {
      headline: { pre: "What we ", accent: "do", post: "" },
      climaxLead: "Design does more than look good.",
      climaxHeadline: { pre: "It turns a spark into ", accent: "a wildfire.", post: "" },
    },
    labs: {
      headline: { pre: "The lab is ", accent: "on board", post: "" },
      lead: "The studio’s product lab. We build for small businesses and everyday people the tools that big companies pay for today.",
      previous: "Previous product",
      next: "Next product",
    },
    projects: {
      headline: { pre: "Worlds we've put ", accent: "into orbit", post: "" },
    },
    numbers: {
      headline: { pre: "6+ client projects and 3+ products of our own, across ", accent: "5 countries", post: " and 3 languages" },
    },
    clients: {
      headline: { pre: "What it's like to ", accent: "fly", post: " with us" },
    },
    team: {
      headline: { pre: "Meet the ", accent: "crew", post: "" },
      lead: "There are three of us. We have worked in Spanish, Portuguese and English since 2022.",
    },
    contact: {
      headline: { pre: "We land where your project ", accent: "begins", post: "" },
      nameLabel: "Name",
      budgetLabel: "Budget in USD",
      optional: "(optional)",
      messageLabel: "What do you want to build?",
      send: "Write the email",
      sendHint: "Your mail app opens with the message ready to send.",
      openedHint: "Check your mail app and press send. If it did not open, write to the address below.",
      mailSubject: "New project",
      contactLabel: "Contact",
      privacy: "Privacy policy",
    },
  },

  nav: [
    { label: "Studio", target: 1 },
    { label: "Products", target: 7 },
    { label: "Blog", href: BLOG_URL },
    { label: "Contact", target: 12, keepOnMobile: true },
  ],

  dotLabels: [
    "Start",
    "The world changes",
    "Cutting-edge technology",
    "Your orbit",
    "Clarity",
    "The problem",
    "Services",
    "Labs",
    "Projects",
    "Figures",
    "Clients",
    "Team",
    "Contact",
  ],

  services: [
    { name: "UX/UI product design", description: "Research, flows and interfaces. Our flagship service." },
    { name: "Custom software", description: "Web and mobile apps, from idea to deploy." },
    { name: "Staff augmentation", description: "Senior nearshore engineers, in your time zone." },
    { name: "Licensable products", description: "Dash, Bohemian Gym and Omeleth, ready to use." },
    { name: "Product strategy", description: "We define what to build, and why." },
    { name: "Applied AI · EXA", description: "Conversational agents and automations that get things done." },
  ],

  labs: [
    { ...LABS.bohemian, description: "The app that replaces your training notebook, even offline. Next comes Bohemian Gym, with your gym’s brand on it.", action: "Get it on Google Play" },
    { ...LABS.payments, description: "A billing and licensing engine. It brings Stripe, Mercado Pago and PayPal into one ledger.", action: "Only for Accentio apps" },
    { ...LABS.maneki, description: "NFC and QR plates for local businesses. Your customer taps with their phone and lands on your Google reviews.", action: "In development, ask us" },
    { ...LABS.kanpachi, description: "A private LAN for playing with friends over the internet. Open a room, share the code and play. No accounts.", action: "Download for free" },
    { ...LABS.dash, description: "A command center for your company. Metrics, projects, contracts and customers in one place.", action: "In development, ask us" },
  ],

  projects: [
    {
      name: "500H",
      description: "Educational platforms: Camino del Dragón and Arisa. Learning Chinese in LatAm, in Spanish.",
      result: "1st in LatAm",
    },
    {
      name: "Ease",
      description: "Lean UX and a coherent design system. Their team moves faster.",
      result: "−30% task cycle",
    },
    {
      name: "Quick Command",
      description: "Removes manual configuration of remote devices.",
      result: "−70% setup",
    },
    {
      name: "GK One",
      description: "Accessible payment solutions, built around ease and security.",
      result: "Payments for all",
    },
  ],

  testimonial: {
    quote:
      "Working with Accentio Studios was like stepping into a torrent of productive creativity. Great disposition for teamwork, high technical ability and a fresh touch for the unexpected, reaching results far beyond what we expected.",
    author: "Octavio Rodríguez",
    role: "CEO & Founder · ConectAldea",
    avatar: "/clients_photos/octavio.jpg",
  },

  team: [
    {
      name: "Alvaro Gabriel Gomez",
      role: "Co-Founder, Dev, UX, CEO",
      bio: "Flutter, full-stack web and UX/UI design.",
      photo: "/team/alvaro.png",
    },
    {
      name: "Angela Potenza",
      role: "Co-Founder, CMO, UX Designer",
      bio: "Inbound marketing, relationship marketing and UX design.",
      photo: "/team/angela.png",
    },
    {
      name: "Victor Lovera",
      role: "Full-stack Developer",
      bio: "Mobile and web, mostly frontend: Vue, React, Flutter and Laravel.",
      photo: "/team/victor.png",
    },
  ],

  clientLogos: CLIENT_LOGOS,

  budgetOptions: ["15K–50K", "50K–150K", "150K+"],

  footerColumns: [
    {
      title: "Navigate",
      links: [
        { label: "Studio", target: 1 },
        { label: "Products", target: 7 },
        { label: "Services", target: 6 },
        { label: "Blog", href: BLOG_URL },
      ],
    },
    { title: "Social", links: SOCIAL_LINKS },
  ],

  contact: {
    email: CONTACT_EMAIL,
    note: "Let's grab a coffee. We operate from LATAM and work with teams all over the world.",
  },

  copyright: `© ${new Date().getFullYear()} Accentio Studios`,
};
