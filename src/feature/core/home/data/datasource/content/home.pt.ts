import type { HomeContent } from "../../../domain/entity/home.entity";
import { PRODUCT_PLANETS, PROJECT_PLANETS, SOCIAL_LINKS, BLOG_URL, CONTACT_EMAIL } from "./shared";

/**
 * Portuguese (pt-BR) storyboard content — Accentio's legal home is Brazil, so
 * the copy uses Brazilian usage ("você", "a gente constrói" avoided in favour
 * of the more formal studio voice).
 */
export const homePt: HomeContent = {
  copy: {
    hero: {
      eyebrow: "Accentio Studios",
      headline: { pre: "A viagem de ", accent: "criar", post: "" },
      lead: "Desenhamos e construímos produtos digitais com UX no centro. Embarque — a decolagem começa com um scroll.",
      cta: "Iniciar a viagem ↓",
      scrollHint: "Role para começar",
      hud: {
        checklist: "PRÉ-DECOLAGEM",
        nav: "NAVEGAÇÃO",
        prop: "PROPULSÃO",
        ign: "IGNIÇÃO",
      },
    },
    planetFront: {
      eyebrow: "Planeta 01 · nave à frente",
      headline: { pre: "Em um mundo que muda ", accent: "constantemente,", post: "" },
    },
    planetBehind: {
      eyebrow: "Planeta 02 · nave atrás",
      headline: { pre: "a tecnologia de ponta é só dos ", accent: "grandes.", post: "" },
    },
    belt: {
      headline: { pre: "E se ", accent: "qualquer um", post: " pudesse competir com eles?" },
    },
    clarity: {
      headline: { pre: "Começamos com ", accent: "clareza", post: "" },
      body: "Antes de desenhar, entendemos o que você quer alcançar. Seja lançar um produto ou crescer o seu negócio, o objetivo precisa estar claro.",
    },
    problem: {
      headline: { pre: "O problema ", accent: "guia", post: " o design" },
      body: "Cada tela, interação e animação serve à solução. Se não ajuda a resolver o problema real, não entra.",
    },
    services: {
      label: "O que fazemos",
      itemPrefix: "Serviço",
      climaxLead: "Design não é só como se vê.",
      climaxHeadline: { pre: "É como uma faísca vira ", accent: "uma fogueira.", post: "" },
    },
    products: {
      eyebrow: "Um sistema de 3 mundos",
      headline: { pre: "Por isso construímos tecnologia que ", accent: "qualquer um", post: " pode usar" },
    },
    projects: {
      eyebrow: "Planetas que já visitamos",
      headline: { pre: "Mundos que já colocamos ", accent: "em órbita", post: "" },
    },
    numbers: { title: "E os números provam" },
    clients: {
      eyebrow: "08 — Clientes",
      headline: { pre: "", accent: "#SuccessStories", post: " com a Accentio" },
      cta: "Conhecer a história",
      trust: "Confiam na gente",
    },
    contact: {
      eyebrow: "Pouso · vamos conversar",
      headline: { pre: "Pousamos onde o seu projeto ", accent: "começa", post: "" },
      budgetLabel: "Orçamento (USD)",
      send: "Enviar →",
      contactLabel: "Contato",
      privacy: "Política de privacidade",
    },
  },

  nav: [
    { label: "Estúdio", target: 1 },
    { label: "Produtos", target: 7 },
    { label: "Blog", href: BLOG_URL },
    { label: "Contato", target: 11 },
  ],

  dotLabels: [
    "Cabine · pré-decolagem",
    "Planeta 1 · à frente",
    "Planeta 2 · atrás",
    "Cinturão · a pergunta",
    "Órbita · clareza",
    "Órbita · problema guia",
    "Serviços",
    "Sistema de produtos",
    "Projetos · planetas visitados",
    "Planeta com anéis · números",
    "Clientes · #SuccessStories",
    "Pouso · contato",
  ],

  services: [
    { num: "01", name: "Design de produto UX/UI", description: "Pesquisa, fluxos e interfaces. Nosso serviço principal." },
    { num: "02", name: "Software sob medida", description: "Apps web e mobile, da ideia ao deploy." },
    { num: "03", name: "Staff Augmentation", description: "Engenheiros sênior nearshore, no seu fuso horário." },
    { num: "04", name: "Produtos licenciáveis", description: "Dash, Bohemian Gym e Omeleth, plug-and-play." },
    { num: "05", name: "Estratégia de produto", description: "Definimos o que construir e por quê." },
    { num: "06", name: "IA aplicada · EXA", description: "Agentes e automações conversacionais que executam." },
  ],

  products: [
    { name: "Dash", ...PRODUCT_PLANETS.dash },
    { name: "Bohemian Gym", ...PRODUCT_PLANETS.bohemian },
    { name: "Omeleth", ...PRODUCT_PLANETS.omeleth },
  ],

  projects: [
    {
      name: "500H",
      description: "Plataformas educacionais · Camino del Dragón / Arisa. Aprender chinês na LatAm, em espanhol.",
      badge: "1ª na LatAm",
      ...PROJECT_PLANETS.h500,
    },
    {
      name: "Ease",
      description: "Lean UX para um design system coerente que acelerou todo o fluxo de trabalho.",
      badge: "−30% por tarefa",
      ...PROJECT_PLANETS.ease,
    },
    {
      name: "Quick Command",
      description: "Elimina a configuração manual de equipamentos à distância.",
      badge: "−70% setup",
      ...PROJECT_PLANETS.quick,
    },
    {
      name: "GK One",
      description: "Acessibilidade: soluções de pagamento para todos, com foco em facilidade e segurança.",
      badge: "Pagamentos para todos",
      ...PROJECT_PLANETS.gkone,
    },
  ],

  stats: [
    { value: "6+", label: "projetos para clientes" },
    { value: "3+", label: "produtos da família Accentio" },
    { value: "5", label: "países" },
    { value: "3", label: "idiomas · EN · ES · PT" },
  ],

  testimonial: {
    quote:
      "Trabalhar com a Accentio Studios foi entrar em uma torrente de criatividade produtiva. Excelente disposição para o trabalho em equipe, altas capacidades técnicas e um toque fresco para o inesperado — alcançando resultados muito além do esperado.",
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
        { label: "Estúdio" },
        { label: "Produtos" },
        { label: "Serviços" },
        { label: "Blog", href: BLOG_URL },
      ],
    },
    { title: "Redes", links: SOCIAL_LINKS },
  ],

  contact: {
    email: CONTACT_EMAIL,
    note: "Vamos tomar um café ☕ Operamos desde a LATAM e trabalhamos com times do mundo todo.",
  },

  copyright: `© ${new Date().getFullYear()} Accentio Studios`,
};
