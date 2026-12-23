import type { HomeContent } from "../../../domain/entity/home.entity";
import { CLIENT_LOGOS, LABS, RESEARCH, TEAM, SOCIAL_LINKS, BLOG_URL, CONTACT_EMAIL } from "./shared";

/**
 * Portuguese (pt-BR) storyboard content — Accentio's legal home is Brazil, so
 * the copy uses Brazilian usage ("você", "a gente constrói" avoided in favour
 * of the more formal studio voice).
 */
export const homePt: HomeContent = {
  copy: {
    hero: {
      headline: { pre: "Somos um laboratório de ", accent: "UX", post: "" },
      lead: "Desenhamos apps para pessoas comuns. Embarque. A decolagem começa com um scroll.",
      cta: "Iniciar a viagem",
      logosLabel: "Nossos parceiros",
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
    journey: {
      headline: { pre: "Da ", accent: "pergunta", post: " ao produto" },
      body: "Antes de desenhar um app, olhamos como vive e trabalha quem vai usá-lo. Se não vemos para que serve, não fazemos.",
    },
    method: {
      headline: { pre: "Testamos até fazer ", accent: "sentido", post: "" },
    },
    research: {
      headline: { pre: "O que ", accent: "pesquisamos", post: "" },
      lead: "Três perguntas que nos fazemos no laboratório e o que sabemos até agora.",
      read: "Ler no blog, em espanhol",
      climax: { pre: "Algumas perguntas viram ", accent: "produtos", post: "" },
    },
    labs: {
      headline: { pre: "O laboratório vai ", accent: "a bordo", post: "" },
      lead: "Estes são os nossos próprios produtos. Criamos para pequenos negócios e pessoas comuns as ferramentas que hoje as grandes empresas pagam.",
      previous: "Produto anterior",
      next: "Próximo produto",
    },
    projects: {
      headline: { pre: "O que ", accent: "testamos", post: " com nossos parceiros" },
      lead: "3+ produtos próprios e 6+ projetos com parceiros, em 5 países e 3 idiomas.",
      maintenance: "Já tem um app? Corrigimos os erros e cuidamos dele.",
      maintenanceLink: { label: "Escreva para a gente", target: 12 },
    },
    team: {
      headline: { pre: "Conheça a ", accent: "tripulação", post: "" },
      lead: "Somos três. Trabalhamos em espanhol, português e inglês desde 2022.",
    },
    blog: {
      headline: { pre: "O diário de ", accent: "bordo", post: "" },
      lead: "No blog escrevemos o que aprendemos no caminho. Os artigos estão em espanhol.",
      visit: "Ver o blog",
    },
    contact: {
      headline: { pre: "Pousamos onde ", accent: "você", post: " está" },
      nameLabel: "Nome",
      topicLabel: "Assunto",
      optional: "(opcional)",
      messageLabel: "O que você quer nos contar?",
      send: "Escrever o e-mail",
      sendHint: "Seu app de e-mail abre com a mensagem pronta para enviar.",
      openedHint: "Confira seu app de e-mail e clique em enviar. Se ele não abriu, escreva para o endereço abaixo.",
      mailSubject: "Mensagem do site",
      contactLabel: "Contato",
      privacy: "Política de privacidade",
    },
  },

  nav: [
    { label: "Pesquisa", target: 6 },
    { label: "Produtos", target: 7 },
    { label: "Blog", href: BLOG_URL },
    { label: "Contato", target: 12, keepOnMobile: true },
  ],

  dotLabels: [
    "Início",
    "O mundo muda",
    "Tecnologia de ponta",
    "Sua órbita",
    "Da pergunta ao produto",
    "Como testamos",
    "O que pesquisamos",
    "Labs",
    "Com nossos parceiros",
    "Depoimento",
    "Equipe",
    "Blog",
    "Contato",
  ],

  method: [
    { name: "Pensar", description: "Escrevemos uma hipótese: o que complica a vida das pessoas e o que resolveria isso." },
    { name: "Fazer", description: "Montamos a menor versão que serve para testá-la. Às vezes basta papel." },
    { name: "Verificar", description: "Colocamos nas mãos das pessoas. O que não se entende volta ao começo." },
  ],

  research: [
    {
      ...RESEARCH.firstTime,
      question: "Como desenhar para quem se conecta pela primeira vez?",
      finding: "Com apps leves, que funcionem sem conexão e se expliquem com ícones.",
    },
    {
      ...RESEARCH.smallBusiness,
      question: "Por que tantos pequenos negócios fecham?",
      finding: "Um dos motivos: competem sem as ferramentas dos grandes. Em 2018, 6 em cada 10 microempresas do México não usavam computador.",
    },
    {
      ...RESEARCH.emotion,
      question: "Por que dá gosto usar alguns apps?",
      finding: "Porque respondem como você espera. Essa alegria fica na memória e faz você voltar.",
    },
  ],

  labs: [
    { ...LABS.maneki, description: "Placas com NFC e QR para negócios locais. Seu cliente aproxima o celular e chega às suas avaliações no Google.", action: "Em desenvolvimento, fale com a gente" },
    { ...LABS.kanpachi, description: "Uma LAN privada para jogar com amigos pela internet. Abra uma sala, passe o código e jogue. Sem contas.", action: "Baixar grátis" },
    { ...LABS.dash, description: "Um centro de comando para a sua empresa. Métricas, projetos, contratos e clientes em um só lugar.", action: "Em desenvolvimento, fale com a gente" },
    { ...LABS.payments, description: "Um motor de cobranças e licenças. Reúne Stripe, Mercado Pago e PayPal em um só registro.", action: "Só para os apps da Accentio" },
    { ...LABS.bohemian, description: "O app que substitui seu caderno de treino, mesmo sem internet. Depois chega o Bohemian Gym, com a marca da sua academia.", action: "Baixar no Google Play" },
  ],

  projects: [
    {
      question: "Dá para aprender chinês a partir do espanhol?",
      name: "500H",
      description: "Camino del Dragón e Arisa, plataformas educacionais para a LatAm.",
      result: "1ª na LatAm",
    },
    {
      question: "O que deixa um time mais rápido?",
      name: "Ease",
      description: "Lean UX e um design system coerente.",
      result: "−30% por tarefa",
    },
    {
      question: "Dá para configurar um equipamento sem tocar nele?",
      name: "Quick Command",
      description: "Elimina a configuração manual de equipamentos à distância.",
      result: "−70% de configuração",
    },
    {
      question: "Um pagamento pode ser fácil e seguro?",
      name: "GK One",
      description: "Soluções de pagamento acessíveis.",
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
    { ...TEAM.alvaro, role: "Co-Founder, Dev, UX, CEO", bio: "Flutter, web full-stack e design UX/UI." },
    { ...TEAM.angela, role: "Co-Founder, CMO, UX Designer", bio: "Inbound marketing, marketing de relacionamento e design UX." },
    { ...TEAM.victor, role: "Full-stack Developer", bio: "Mobile e web, sobretudo frontend: Vue, React, Flutter e Laravel." },
  ],

  clientLogos: CLIENT_LOGOS,

  topics: ["Produtos", "Manutenção", "Outro"],

  blogUrl: BLOG_URL,

  footerColumns: [
    {
      title: "Navegar",
      links: [
        { label: "Pesquisa", target: 6 },
        { label: "Produtos", target: 7 },
        { label: "Equipe", target: 10 },
        { label: "Blog", href: BLOG_URL },
      ],
    },
    { title: "Redes", links: SOCIAL_LINKS },
  ],

  contact: {
    email: CONTACT_EMAIL,
    note: "Vamos tomar um café. Criamos na LATAM para o mundo todo.",
  },

  copyright: `© ${new Date().getFullYear()} Accentio Studios`,
};
