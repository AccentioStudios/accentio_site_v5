import type { HomeContent } from "../../../domain/entity/home.entity";
import { CLIENT_LOGOS, LABS, RESEARCH, TEAM, SOCIAL_LINKS, BLOG_URL, CONTACT_EMAIL } from "./shared";

/**
 * English storyboard content. The accent word of every headline is chosen to
 * carry the same beat as the Spanish original — the flight metaphor and the
 * "one italic word" rule survive the translation.
 */
export const homeEn: HomeContent = {
  copy: {
    hero: {
      headline: { pre: "We are a ", accent: "UX", post: " lab" },
      lead: "We design apps for everyday people. Come aboard. Liftoff starts with a scroll.",
      cta: "Start the journey",
      logosLabel: "Our partners",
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
    journey: {
      headline: { pre: "From ", accent: "question", post: " to product" },
      body: "Before designing an app, we look at how the people who will use it live and work. If we can't see what it does for them, we don't make it.",
    },
    method: {
      headline: { pre: "We test until it makes ", accent: "sense", post: "" },
    },
    research: {
      headline: { pre: "What we ", accent: "research", post: "" },
      lead: "Three questions we ask ourselves in the lab, and what we know so far.",
      read: "Read it on the blog, in Spanish",
      climax: { pre: "Some questions become ", accent: "products", post: "" },
    },
    labs: {
      headline: { pre: "The lab is ", accent: "on board", post: "" },
      lead: "These are our own products. We create for small businesses and everyday people the tools that big companies pay for today.",
      previous: "Previous product",
      next: "Next product",
    },
    projects: {
      headline: { pre: "What we ", accent: "tested", post: " with our partners" },
      lead: "3+ products of our own and 6+ projects with partners, across 5 countries and 3 languages.",
      maintenance: "Already have an app? We fix its bugs and look after it.",
      maintenanceLink: { label: "Write to us", target: 12 },
    },
    team: {
      headline: { pre: "Meet the ", accent: "crew", post: "" },
      lead: "There are three of us. We have worked in Spanish, Portuguese and English since 2022.",
    },
    blog: {
      headline: { pre: "The ship’s ", accent: "logbook", post: "" },
      lead: "On the blog we write down what we learn along the way. The articles are in Spanish.",
      visit: "Visit the blog",
    },
    contact: {
      headline: { pre: "We land where ", accent: "you", post: " are" },
      nameLabel: "Name",
      topicLabel: "Topic",
      optional: "(optional)",
      messageLabel: "What would you like to tell us?",
      send: "Write the email",
      sendHint: "Your mail app opens with the message ready to send.",
      openedHint: "Check your mail app and press send. If it did not open, write to the address below.",
      mailSubject: "Message from the site",
      contactLabel: "Contact",
      privacy: "Privacy policy",
    },
  },

  nav: [
    { label: "Research", target: 6 },
    { label: "Products", target: 7 },
    { label: "Blog", href: BLOG_URL },
    { label: "Contact", target: 12, keepOnMobile: true },
  ],

  dotLabels: [
    "Start",
    "The world changes",
    "Cutting-edge technology",
    "Your orbit",
    "From question to product",
    "How we test",
    "What we research",
    "Labs",
    "With our partners",
    "Testimonial",
    "Team",
    "Blog",
    "Contact",
  ],

  method: [
    { name: "Think", description: "We write a hypothesis: what gets complicated for people, and what would solve it." },
    { name: "Make", description: "We build the smallest version that can test it. Sometimes paper is enough." },
    { name: "Check", description: "We put it in people’s hands. Whatever they don’t understand goes back to the start." },
  ],

  research: [
    {
      ...RESEARCH.firstTime,
      question: "How do you design for someone going online for the first time?",
      finding: "With light apps that work without a connection and explain themselves with icons.",
    },
    {
      ...RESEARCH.smallBusiness,
      question: "Why do so many small businesses close?",
      finding: "One reason: they compete without the tools the giants have. In 2018, 6 in 10 microbusinesses in Mexico used no computer.",
    },
    {
      ...RESEARCH.emotion,
      question: "Why are some apps a pleasure to use?",
      finding: "They respond the way you expect. You remember that joy, and it brings you back.",
    },
  ],

  labs: [
    { ...LABS.maneki, description: "NFC and QR plates for local businesses. Your customer taps with their phone and lands on your Google reviews.", action: "In development, ask us" },
    { ...LABS.kanpachi, description: "A private LAN for playing with friends over the internet. Open a room, share the code and play. No accounts.", action: "Download for free" },
    { ...LABS.dash, description: "A command center for your company. Metrics, projects, contracts and customers in one place.", action: "In development, ask us" },
    { ...LABS.payments, description: "A billing and licensing engine. It brings Stripe, Mercado Pago and PayPal into one ledger.", action: "Only for Accentio apps" },
    { ...LABS.bohemian, description: "The app that replaces your training notebook, even offline. Next comes Bohemian Gym, with your gym’s brand on it.", action: "Get it on Google Play" },
  ],

  projects: [
    {
      question: "Can you learn Chinese from Spanish?",
      name: "500H",
      description: "Camino del Dragón and Arisa, educational platforms for LatAm.",
      result: "1st in LatAm",
    },
    {
      question: "What makes a team faster?",
      name: "Ease",
      description: "Lean UX and a coherent design system.",
      result: "−30% task cycle",
    },
    {
      question: "Can you set up a device without touching it?",
      name: "Quick Command",
      description: "Removes manual configuration of remote devices.",
      result: "−70% setup",
    },
    {
      question: "Can a payment be easy and secure?",
      name: "GK One",
      description: "Accessible payment solutions.",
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
    { ...TEAM.alvaro, role: "Co-Founder, Dev, UX, CEO", bio: "Flutter, full-stack web and UX/UI design." },
    { ...TEAM.angela, role: "Co-Founder, CMO, UX Designer", bio: "Inbound marketing, relationship marketing and UX design." },
    { ...TEAM.victor, role: "Full-stack Developer", bio: "Mobile and web, mostly frontend: Vue, React, Flutter and Laravel." },
  ],

  clientLogos: CLIENT_LOGOS,

  topics: ["Products", "Maintenance", "Other"],

  blogUrl: BLOG_URL,

  footerColumns: [
    {
      title: "Navigate",
      links: [
        { label: "Research", target: 6 },
        { label: "Products", target: 7 },
        { label: "Team", target: 10 },
        { label: "Blog", href: BLOG_URL },
      ],
    },
    { title: "Social", links: SOCIAL_LINKS },
  ],

  contact: {
    email: CONTACT_EMAIL,
    note: "Let's grab a coffee. We create from LATAM for the whole world.",
  },

  copyright: `© ${new Date().getFullYear()} Accentio Studios`,
};
