import type { HomeContent } from "../../../domain/entity/home.entity";
import { CLIENT_LOGOS, LABS, SOCIAL_LINKS, BLOG_URL, CONTACT_EMAIL } from "./shared";

/**
 * Portuguese (pt-BR) storyboard content — Accentio's legal home is Brazil, so
 * the copy uses Brazilian usage ("você", "a gente constrói" avoided in favour
 * of the more formal studio voice).
 */
export const homePt: HomeContent = {
  copy: {
    hero: {
      headline: { pre: "A viagem de ", accent: "criar", post: "" },
      lead: "Desenhamos e construímos produtos digitais com UX no centro. Embarque. A decolagem começa com um scroll.",
      cta: "Iniciar a viagem",
      logosLabel: "Confiam em nós",
    },
    planetFront: {
      headline: { pre: "O mundo muda ", accent: "sem parar.", post: "" },
    },
    planetBehind: {
      headline: { pre: "A tecnologia de ponta é só dos ", accent: "grandes.", post: "" },
    },
    belt: {
      headline: { pre: "Nós a colocamos na ", accent: "sua órbita.", post: "" },
    },
    clarity: {
      headline: { pre: "Começamos com ", accent: "clareza", post: "" },
      body: "Antes de desenhar, entendemos o que você quer alcançar, seja lançar um produto ou crescer o seu negócio. Sem esse objetivo claro, não desenhamos.",
    },
    problem: {
      headline: { pre: "O problema ", accent: "guia", post: " o design" },
      body: "Cada tela e cada animação serve à solução. Se não resolve o problema real, não entra.",
    },
    services: {
      headline: { pre: "O que ", accent: "fazemos", post: "" },
      climaxLead: "O design faz mais do que ficar bonito.",
      climaxHeadline: { pre: "Transforma uma faísca em ", accent: "uma fogueira.", post: "" },
    },
    labs: {
      headline: { pre: "O laboratório vai ", accent: "a bordo", post: "" },
      lead: "O laboratório de produtos do estúdio. Criamos para pequenos negócios e pessoas comuns as ferramentas que hoje as grandes empresas pagam.",
      previous: "Produto anterior",
      next: "Próximo produto",
    },
    projects: {
      headline: { pre: "Mundos que já colocamos ", accent: "em órbita", post: "" },
    },
    numbers: {
      headline: { pre: "6+ projetos para clientes e 3+ produtos próprios, em ", accent: "5 países", post: " e 3 idiomas" },
    },
    clients: {
      headline: { pre: "Como foi ", accent: "voar", post: " com a gente" },
    },
    team: {
      headline: { pre: "Conheça a ", accent: "tripulação", post: "" },
      lead: "Somos três. Trabalhamos em espanhol, português e inglês desde 2022.",
    },
    contact: {
      headline: { pre: "Pousamos onde o seu projeto ", accent: "começa", post: "" },
      nameLabel: "Nome",
      budgetLabel: "Orçamento em USD",
      optional: "(opcional)",
      messageLabel: "O que você quer construir?",
      send: "Escrever o e-mail",
      sendHint: "Seu app de e-mail abre com a mensagem pronta para enviar.",
      openedHint: "Confira seu app de e-mail e clique em enviar. Se ele não abriu, escreva para o endereço abaixo.",
      mailSubject: "Novo projeto",
      contactLabel: "Contato",
      privacy: "Política de privacidade",
    },
  },

  nav: [
    { label: "Estúdio", target: 1 },
    { label: "Produtos", target: 7 },
    { label: "Blog", href: BLOG_URL },
    { label: "Contato", target: 12, keepOnMobile: true },
  ],

  dotLabels: [
    "Início",
    "O mundo muda",
    "Tecnologia de ponta",
    "Sua órbita",
    "Clareza",
    "O problema",
    "Serviços",
    "Labs",
    "Projetos",
    "Números",
    "Clientes",
    "Equipe",
    "Contato",
  ],

  services: [
    { name: "Design de produto UX/UI", description: "Pesquisa, fluxos e interfaces. Nosso serviço principal." },
    { name: "Software sob medida", description: "Apps web e mobile, da ideia ao deploy." },
    { name: "Staff Augmentation", description: "Engenheiros sênior nearshore, no seu fuso horário." },
    { name: "Produtos licenciáveis", description: "Dash, Bohemian Gym e Omeleth, prontos para usar." },
    { name: "Estratégia de produto", description: "Definimos o que construir e por quê." },
    { name: "IA aplicada · EXA", description: "Agentes e automações conversacionais que executam." },
  ],

  labs: [
    { ...LABS.bohemian, description: "O app que substitui seu caderno de treino, mesmo sem internet. Depois chega o Bohemian Gym, com a marca da sua academia.", action: "Baixar no Google Play" },
    { ...LABS.payments, description: "Um motor de cobranças e licenças. Reúne Stripe, Mercado Pago e PayPal em um só registro.", action: "Só para os apps da Accentio" },
    { ...LABS.maneki, description: "Placas com NFC e QR para negócios locais. Seu cliente aproxima o celular e chega às suas avaliações no Google.", action: "Em desenvolvimento, fale com a gente" },
    { ...LABS.kanpachi, description: "Uma LAN privada para jogar com amigos pela internet. Abra uma sala, passe o código e jogue. Sem contas.", action: "Baixar grátis" },
    { ...LABS.dash, description: "Um centro de comando para a sua empresa. Métricas, projetos, contratos e clientes em um só lugar.", action: "Em desenvolvimento, fale com a gente" },
  ],

  projects: [
    {
      name: "500H",
      description: "Plataformas educacionais: Camino del Dragón e Arisa. Aprender chinês na LatAm, em espanhol.",
      result: "1ª na LatAm",
    },
    {
      name: "Ease",
      description: "Lean UX e um design system coerente. O time trabalha mais rápido.",
      result: "−30% por tarefa",
    },
    {
      name: "Quick Command",
      description: "Elimina a configuração manual de equipamentos à distância.",
      result: "−70% de configuração",
    },
    {
      name: "GK One",
      description: "Soluções de pagamento acessíveis, com foco em facilidade e segurança.",
      result: "Pagamentos para todos",
    },
  ],

  testimonial: {
    quote:
      "Trabalhar com a Accentio Studios foi entrar em uma torrente de criatividade produtiva. Excelente disposição para o trabalho em equipe, altas capacidades técnicas e um toque fresco para o inesperado, alcançando resultados muito além do esperado.",
    author: "Octavio Rodríguez",
    role: "CEO & Founder · ConectAldea",
    avatar: "/clients_photos/octavio.jpg",
  },

  team: [
    {
      name: "Alvaro Gabriel Gomez",
      role: "Co-Founder, Dev, UX, CEO",
      bio: "Flutter, web full-stack e design UX/UI.",
      photo: "/team/alvaro.png",
    },
    {
      name: "Angela Potenza",
      role: "Co-Founder, CMO, UX Designer",
      bio: "Inbound marketing, marketing de relacionamento e design UX.",
      photo: "/team/angela.png",
    },
    {
      name: "Victor Lovera",
      role: "Full-stack Developer",
      bio: "Mobile e web, sobretudo frontend: Vue, React, Flutter e Laravel.",
      photo: "/team/victor.png",
    },
  ],

  clientLogos: CLIENT_LOGOS,

  budgetOptions: ["15K–50K", "50K–150K", "150K+"],

  footerColumns: [
    {
      title: "Navegar",
      links: [
        { label: "Estúdio", target: 1 },
        { label: "Produtos", target: 7 },
        { label: "Serviços", target: 6 },
        { label: "Blog", href: BLOG_URL },
      ],
    },
    { title: "Redes", links: SOCIAL_LINKS },
  ],

  contact: {
    email: CONTACT_EMAIL,
    note: "Vamos tomar um café. Operamos desde a LATAM e trabalhamos com times do mundo todo.",
  },

  copyright: `© ${new Date().getFullYear()} Accentio Studios`,
};
