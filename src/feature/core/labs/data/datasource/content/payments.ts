import type { Lang } from "@/bootstrap/i18n/locale";
import type { PaymentsPage } from "../../../domain/entity/payments-page.entity";

const es: PaymentsPage = {
  name: "Accentio Payments",
  what: "Links de pago, facturas, contratos, proyectos y licencias de apps, con Stripe, Mercado Pago y PayPal en un mismo registro.",
  description: "Payments cobra, factura y avisa, y tu cliente ve todo en su Centro de comando.",
  statement: { pre: "Cobra, factura y licencia desde un solo ", accent: "lugar", post: "" },
  join: "Anotarme en la lista de espera",
  commandCenter: "Ir al Centro de comando",
  overview: {
    headline: { pre: "Un registro para ", accent: "todo", post: " lo que cobras" },
    paragraphs: [
      "Una empresa le cobra a un cliente con PayPal, a otro con Stripe y a un tercero por transferencia. Cada pago queda en un correo distinto, y a fin de mes alguien suma a mano cuánto entró.",
      "Accentio Payments anota cada cobro, cada factura y cada licencia con su cliente y su proyecto. El proveedor confirma el pago, Payments lo registra y les avisa a tu cliente y a tu equipo de finanzas.",
    ],
  },
  charge: {
    nav: "Cobros",
    headline: { pre: "Cobra como prefiera tu ", accent: "cliente", post: "" },
    lead: "Mandas un link y tu cliente paga en una página con tu marca, con tarjeta, Pix, NuPay, PayPal o transferencia de banco. Stripe, Mercado Pago y PayPal procesan el pago.",
    points: [
      "Tu cliente guarda su tarjeta y la usa en el próximo pago.",
      "Pix con QR o con el código para copiar y pegar.",
      "La transferencia muestra la referencia que tu cliente debe escribir.",
    ],
  },
  invoices: {
    nav: "Facturas",
    headline: { pre: "Recibe el monto ", accent: "exacto", post: "" },
    lead: "Escribes cuánto quieres recibir. Payments suma la tarifa del proveedor, el cambio y el impuesto, fija el total y emite la factura en PDF con tu marca. Tu cliente la recibe por correo con su link de pago.",
    points: [
      "Cada factura lleva tu numeración, como ACC-2026-0142.",
      "La factura sale en español, portugués o inglés.",
      "Si cambia la tarifa, recotizas una factura emitida sin anularla.",
    ],
  },
  contracts: {
    nav: "Contratos",
    headline: { pre: "Contratos y SOW desde tus ", accent: "plantillas", post: "" },
    lead: "Creas un contrato con una plantilla y generas el SOW de un proyecto desde sus entregables, en español, portugués o inglés. Si el proyecto cambia después de firmar, Payments te lo muestra y armas una enmienda numerada.",
    points: [
      "Cada contrato te avisa antes de su fecha límite.",
      "Exportas un contrato o un SOW a Google Drive con un botón.",
      "Tu cliente firma desde su Centro de comando.",
    ],
  },
  projects: {
    nav: "Proyectos",
    headline: { pre: "Cada ", accent: "entregable", post: " con su pago" },
    lead: "Un proyecto junta su presupuesto, sus entregables y sus facturas. Ves qué está pagado, qué falta facturar y cuánto queda, y emites la factura del próximo entregable desde el mismo proyecto.",
    points: [
      "El saldo se calcula con lo facturado y lo pagado.",
      "Cambias el presupuesto y el SOW queda marcado para su enmienda.",
      "Tu cliente sigue cada entregable desde su cuenta.",
    ],
  },
  licenses: {
    nav: "Licencias",
    headline: { pre: "Licencias para tus ", accent: "apps", post: "" },
    lead: "Tus apps venden suscripciones con Stripe, PayPal o Google Play. Payments recibe cada aviso del proveedor, lleva el estado de cada suscripción y le dice a tu app quién tiene licencia, cuando la app pregunta o con un aviso al momento.",
    points: [
      "Una persona o una organización ve todas sus licencias juntas.",
      "Tu cliente paga con la tarjeta que ya guardó en otra app.",
      "Tu app se conecta con un SDK para NestJS.",
    ],
  },
  portal: {
    nav: "Centro de comando",
    headline: { pre: "Tu cliente lo ve todo en su ", accent: "Centro", post: " de comando" },
    lead: "Cada cliente entra con su cuenta de Accentio y encuentra sus facturas, recibos, contratos, proyectos, licencias y tarjetas guardadas. Paga lo pendiente desde ahí, sin buscar correos.",
    points: [],
    action: "Ir al Centro de comando",
  },
  agents: {
    nav: "Agentes",
    headline: { pre: "Pregúntale a ", accent: "Claude", post: " cómo van tus proyectos" },
    lead: "Conectas Claude a Payments con tu cuenta, por MCP. Le preguntas qué falta cobrar, le pides armar un proyecto desde un SOW o dejar facturas en borrador para que las revises.",
    points: [
      "Tú decides qué puede hacer cada agente.",
      "Cortas su acceso cuando quieras.",
      "Ves todo lo que hizo, con fecha y hora.",
    ],
  },
  security: {
    nav: "Seguridad",
    headline: { pre: "Cada pago lo confirma el ", accent: "proveedor", post: "" },
    lead: "Payments guarda el registro de tu dinero. Estas reglas lo protegen.",
    items: [
      { title: "Sin datos de tarjeta", text: "Tu cliente escribe su tarjeta en el formulario de Stripe, Mercado Pago o PayPal. Payments guarda solo la referencia que le da el proveedor." },
      { title: "Un pago cambia con la firma del proveedor", text: "Un cobro pasa a pagado cuando llega el aviso firmado del proveedor. Lo que diga el navegador no cambia nada." },
      { title: "El monto lo fija el servidor", text: "Tu cliente elige cómo pagar. El total sale de la factura que emitiste." },
      { title: "Todo queda en la auditoría", text: "Cada cambio guarda quién lo hizo, sobre qué y cuándo." },
    ],
  },
  instance: {
    nav: "Tu instancia",
    headline: { pre: "Payments en tu propio ", accent: "servidor", post: "" },
    lead: "Tu empresa corre su propia instancia, con sus cuentas de Stripe, Mercado Pago y PayPal. Los datos de tus clientes se quedan contigo.",
    steps: [
      { icon: "key-shield", title: "Conecta tus cuentas", text: "Sigues una lista de pasos y conectas tus proveedores de pago y tu correo." },
      { icon: "settings", title: "Configura tu empresa", text: "Cargas los datos del emisor y los prefijos de tus facturas, recibos, contratos y SOW." },
      { icon: "refresh", title: "Actualiza con un aviso", text: "Tu instancia te dice qué versión tienes y te avisa cuando sale una nueva." },
    ],
  },
  waitlist: {
    nav: "Lista de espera",
    headline: { pre: "Anótate en la ", accent: "lista", post: " de espera" },
    lead: "Pronto abrimos Accentio Payments a más empresas. Déjanos tu correo y te escribimos cuando llegue tu turno.",
    email: { label: "Correo", placeholder: "tu@empresa.com", required: "Escribe tu correo.", invalid: "Revisa el correo: le falta algo, como la @." },
    company: { label: "Empresa", placeholder: "El nombre de tu empresa", hint: "Opcional." },
    consent: {
      pre: "Acepto que Accentio guarde mi correo y mi empresa para escribirme sobre Accentio Payments. Lee la ",
      link: "política de privacidad",
      post: ".",
      required: "Marca la casilla para anotarte.",
    },
    submit: "Anotarme",
    sent: {
      title: "Revisa tu correo",
      text: "Te mandamos un enlace para confirmar. Te anotamos cuando lo abras, y el enlace vence en 7 días.",
      again: "Usar otro correo",
    },
    talk: { text: "¿Prefieres hablar con alguien?", action: "Hablar con Accentio" },
  },
  scenes: {
    customer: "Tienda Ruta Norte",
    pay: {
      title: "Factura",
      methods: { card: "Tarjeta", pix: "Pix", paypal: "PayPal", transfer: "Transferencia de banco" },
      action: "Pagar",
      paid: "Pago confirmado",
    },
    invoices: { title: "Facturas", due: "Por pagar", paid: "Pagada", paidOn: "Pagada el" },
    contracts: {
      title: "Contratos y SOW",
      agreement: "Contrato de servicios",
      sow: "SOW · 4 entregables",
      amendment: "Enmienda 1",
      until: "Rige hasta el",
      signed: "Firmado",
      toSign: "Por firmar",
    },
    projects: {
      summary: "4 entregables",
      paid: "Pagado",
      deliverables: { discovery: "Descubrimiento y diseño", catalog: "Catálogo de productos", cart: "Carrito y checkout", stores: "Publicación en las tiendas" },
      states: { done: "Entregado", doing: "En curso", todo: "Por hacer" },
      payment: { paid: "Pagado", invoiced: "Factura por pagar" },
    },
    licenses: { title: "Licencias", renews: "Se renueva el", courtesy: "Cortesía de", cancels: "Termina el" },
    agents: {
      question: "¿Qué falta cobrar de Tienda Ruta Norte?",
      answer: "Falta pagar la factura del catálogo y facturar el carrito. Dejé la factura del carrito en borrador para que la revises.",
      draft: "Borrador",
    },
  },
};

const en: PaymentsPage = {
  name: "Accentio Payments",
  what: "Payment links, invoices, contracts, projects and app licenses, with Stripe, Mercado Pago and PayPal in one ledger.",
  description: "Payments bills, invoices and sends the notices, and your customer sees it all in their Command center.",
  statement: { pre: "Bill, invoice and license from one ", accent: "place", post: "" },
  join: "Join the waitlist",
  commandCenter: "Go to the Command center",
  overview: {
    headline: { pre: "One ledger for ", accent: "everything", post: " you bill" },
    paragraphs: [
      "A company bills one customer through PayPal, another through Stripe and a third by bank transfer. Each payment lands in a different email, and at the end of the month someone adds up by hand what came in.",
      "Accentio Payments records every charge, invoice and license with its customer and its project. The provider confirms the payment, Payments records it and notifies your customer and your finance team.",
    ],
  },
  charge: {
    nav: "Getting paid",
    headline: { pre: "Get paid the way your ", accent: "customer", post: " prefers" },
    lead: "You send a link and your customer pays on a page with your brand, by card, Pix, NuPay, PayPal or bank transfer. Stripe, Mercado Pago and PayPal process the payment.",
    points: [
      "Your customer saves their card and uses it on the next payment.",
      "Pix with a QR code or a code to copy and paste.",
      "The bank transfer shows the reference your customer has to write.",
    ],
  },
  invoices: {
    nav: "Invoices",
    headline: { pre: "Receive the ", accent: "exact", post: " amount" },
    lead: "You write how much you want to receive. Payments adds the provider fee, the exchange rate and the tax, fixes the total and issues the invoice as a PDF with your brand. Your customer gets it by email with its payment link.",
    points: [
      "Each invoice carries your numbering, such as ACC-2026-0142.",
      "The invoice comes out in Spanish, Portuguese or English.",
      "When a fee changes, you requote an issued invoice without voiding it.",
    ],
  },
  contracts: {
    nav: "Contracts",
    headline: { pre: "Contracts and SOWs from your ", accent: "templates", post: "" },
    lead: "You create a contract from a template and generate a project's SOW from its deliverables, in Spanish, Portuguese or English. When the project changes after signing, Payments shows you and you draft a numbered amendment.",
    points: [
      "Each contract reminds you before its deadline.",
      "You export a contract or a SOW to Google Drive with one button.",
      "Your customer signs from their Command center.",
    ],
  },
  projects: {
    nav: "Projects",
    headline: { pre: "Every ", accent: "deliverable", post: " with its payment" },
    lead: "A project brings together its budget, its deliverables and its invoices. You see what is paid, what is left to invoice and what remains, and you invoice the next deliverable from the same project.",
    points: [
      "The balance comes from what was invoiced and what was paid.",
      "You change the budget and the SOW gets flagged for its amendment.",
      "Your customer follows each deliverable from their account.",
    ],
  },
  licenses: {
    nav: "Licenses",
    headline: { pre: "Licenses for your ", accent: "apps", post: "" },
    lead: "Your apps sell subscriptions with Stripe, PayPal or Google Play. Payments receives every notice from the provider, keeps the state of each subscription and tells your app who holds a license, when the app asks or with an instant notice.",
    points: [
      "A person or an organization sees all their licenses together.",
      "Your customer pays with the card they already saved in another app.",
      "Your app connects through an SDK for NestJS.",
    ],
  },
  portal: {
    nav: "Command center",
    headline: { pre: "Your customer sees it all in their ", accent: "Command", post: " center" },
    lead: "Each customer signs in with their Accentio account and finds their invoices, receipts, contracts, projects, licenses and saved cards. They pay what is due from there, without searching their email.",
    points: [],
    action: "Go to the Command center",
  },
  agents: {
    nav: "Agents",
    headline: { pre: "Ask ", accent: "Claude", post: " how your projects are going" },
    lead: "You connect Claude to Payments with your account, over MCP. You ask what is left to collect, have it set up a project from a SOW or leave invoices as drafts for you to review.",
    points: [
      "You decide what each agent can do.",
      "You cut its access whenever you want.",
      "You see everything it did, with date and time.",
    ],
  },
  security: {
    nav: "Security",
    headline: { pre: "The ", accent: "provider", post: " confirms every payment" },
    lead: "Payments keeps the record of your money. These rules protect it.",
    items: [
      { title: "No card data", text: "Your customer types their card into the Stripe, Mercado Pago or PayPal form. Payments keeps only the reference the provider gives it." },
      { title: "A payment changes with the provider's signature", text: "A charge turns paid when the signed notice from the provider arrives. Nothing the browser says changes it." },
      { title: "The server sets the amount", text: "Your customer chooses how to pay. The total comes from the invoice you issued." },
      { title: "Everything goes into the audit log", text: "Each change records who made it, on what and when." },
    ],
  },
  instance: {
    nav: "Your instance",
    headline: { pre: "Payments on your own ", accent: "server", post: "" },
    lead: "Your company runs its own instance, with its own Stripe, Mercado Pago and PayPal accounts. Your customers' data stays with you.",
    steps: [
      { icon: "key-shield", title: "Connect your accounts", text: "You follow a checklist and connect your payment providers and your email." },
      { icon: "settings", title: "Set up your company", text: "You enter the issuer details and the prefixes of your invoices, receipts, contracts and SOWs." },
      { icon: "refresh", title: "Update on a notice", text: "Your instance tells you which version you run and lets you know when a new one comes out." },
    ],
  },
  waitlist: {
    nav: "Waitlist",
    headline: { pre: "Join the ", accent: "waitlist", post: "" },
    lead: "We are opening Accentio Payments to more companies soon. Leave your email and we will write when your turn comes.",
    email: { label: "Email", placeholder: "you@company.com", required: "Write your email.", invalid: "Check the email: something is missing, such as the @." },
    company: { label: "Company", placeholder: "Your company's name", hint: "Optional." },
    consent: {
      pre: "I agree that Accentio keeps my email and my company to write to me about Accentio Payments. Read the ",
      link: "privacy policy",
      post: ".",
      required: "Check the box to join.",
    },
    submit: "Join",
    sent: {
      title: "Check your email",
      text: "We sent you a link to confirm. We add you when you open it, and the link expires in 7 days.",
      again: "Use another email",
    },
    talk: { text: "Would you rather talk to someone?", action: "Talk to Accentio" },
  },
  scenes: {
    customer: "Ruta Norte Store",
    pay: {
      title: "Invoice",
      methods: { card: "Card", pix: "Pix", paypal: "PayPal", transfer: "Bank transfer" },
      action: "Pay",
      paid: "Payment confirmed",
    },
    invoices: { title: "Invoices", due: "Due", paid: "Paid", paidOn: "Paid on" },
    contracts: {
      title: "Contracts and SOWs",
      agreement: "Services agreement",
      sow: "SOW · 4 deliverables",
      amendment: "Amendment 1",
      until: "In force until",
      signed: "Signed",
      toSign: "To sign",
    },
    projects: {
      summary: "4 deliverables",
      paid: "Paid",
      deliverables: { discovery: "Discovery and design", catalog: "Product catalog", cart: "Cart and checkout", stores: "App store release" },
      states: { done: "Delivered", doing: "In progress", todo: "To do" },
      payment: { paid: "Paid", invoiced: "Invoice to pay" },
    },
    licenses: { title: "Licenses", renews: "Renews on", courtesy: "Courtesy of", cancels: "Ends on" },
    agents: {
      question: "What is left to collect from Ruta Norte Store?",
      answer: "The catalog invoice is unpaid and the cart is not invoiced yet. I left the cart invoice as a draft for you to review.",
      draft: "Draft",
    },
  },
};

const pt: PaymentsPage = {
  name: "Accentio Payments",
  what: "Links de pagamento, faturas, contratos, projetos e licenças de apps, com Stripe, Mercado Pago e PayPal num mesmo registro.",
  description: "O Payments cobra, fatura e avisa, e seu cliente vê tudo na Central de comando.",
  statement: { pre: "Cobre, fature e licencie de um só ", accent: "lugar", post: "" },
  join: "Entrar na lista de espera",
  commandCenter: "Ir para a Central de comando",
  overview: {
    headline: { pre: "Um registro para ", accent: "tudo", post: " o que você cobra" },
    paragraphs: [
      "Uma empresa cobra um cliente pelo PayPal, outro pelo Stripe e um terceiro por transferência. Cada pagamento cai num e-mail diferente, e no fim do mês alguém soma à mão quanto entrou.",
      "O Accentio Payments registra cada cobrança, cada fatura e cada licença com o cliente e o projeto. O provedor confirma o pagamento, o Payments registra e avisa o seu cliente e a sua equipe financeira.",
    ],
  },
  charge: {
    nav: "Cobranças",
    headline: { pre: "Receba como seu ", accent: "cliente", post: " preferir" },
    lead: "Você envia um link e seu cliente paga numa página com a sua marca, com cartão, Pix, NuPay, PayPal ou transferência bancária. Stripe, Mercado Pago e PayPal processam o pagamento.",
    points: [
      "Seu cliente salva o cartão e usa no próximo pagamento.",
      "Pix com QR code ou com o código copia e cola.",
      "A transferência mostra a referência que seu cliente deve escrever.",
    ],
  },
  invoices: {
    nav: "Faturas",
    headline: { pre: "Receba o valor ", accent: "exato", post: "" },
    lead: "Você escreve quanto quer receber. O Payments soma a tarifa do provedor, o câmbio e o imposto, fixa o total e emite a fatura em PDF com a sua marca. Seu cliente recebe por e-mail com o link de pagamento.",
    points: [
      "Cada fatura leva a sua numeração, como ACC-2026-0142.",
      "A fatura sai em espanhol, português ou inglês.",
      "Se a tarifa muda, você recota uma fatura emitida sem cancelar.",
    ],
  },
  contracts: {
    nav: "Contratos",
    headline: { pre: "Contratos e SOWs a partir dos seus ", accent: "modelos", post: "" },
    lead: "Você cria um contrato com um modelo e gera o SOW de um projeto a partir das entregas, em espanhol, português ou inglês. Se o projeto muda depois da assinatura, o Payments mostra e você monta um aditivo numerado.",
    points: [
      "Cada contrato avisa antes do prazo final.",
      "Você exporta um contrato ou um SOW para o Google Drive com um botão.",
      "Seu cliente assina pela Central de comando.",
    ],
  },
  projects: {
    nav: "Projetos",
    headline: { pre: "Cada ", accent: "entrega", post: " com seu pagamento" },
    lead: "Um projeto reúne o orçamento, as entregas e as faturas. Você vê o que está pago, o que falta faturar e quanto resta, e emite a fatura da próxima entrega no mesmo projeto.",
    points: [
      "O saldo sai do que foi faturado e do que foi pago.",
      "Você muda o orçamento e o SOW fica marcado para o aditivo.",
      "Seu cliente acompanha cada entrega pela conta dele.",
    ],
  },
  licenses: {
    nav: "Licenças",
    headline: { pre: "Licenças para os seus ", accent: "apps", post: "" },
    lead: "Seus apps vendem assinaturas com Stripe, PayPal ou Google Play. O Payments recebe cada aviso do provedor, acompanha o estado de cada assinatura e diz ao app quem tem licença, quando o app pergunta ou com um aviso na hora.",
    points: [
      "Uma pessoa ou uma organização vê todas as licenças juntas.",
      "Seu cliente paga com o cartão que já salvou em outro app.",
      "Seu app se conecta com um SDK para NestJS.",
    ],
  },
  portal: {
    nav: "Central de comando",
    headline: { pre: "Seu cliente vê tudo na ", accent: "Central", post: " de comando" },
    lead: "Cada cliente entra com a conta Accentio e encontra as faturas, recibos, contratos, projetos, licenças e cartões salvos. Paga o que está pendente por ali, sem procurar e-mails.",
    points: [],
    action: "Ir para a Central de comando",
  },
  agents: {
    nav: "Agentes",
    headline: { pre: "Pergunte ao ", accent: "Claude", post: " como vão seus projetos" },
    lead: "Você conecta o Claude ao Payments com a sua conta, por MCP. Pergunta o que falta cobrar, pede para montar um projeto a partir de um SOW ou deixar faturas em rascunho para você revisar.",
    points: [
      "Você decide o que cada agente pode fazer.",
      "Você corta o acesso quando quiser.",
      "Você vê tudo o que ele fez, com data e hora.",
    ],
  },
  security: {
    nav: "Segurança",
    headline: { pre: "Cada pagamento é confirmado pelo ", accent: "provedor", post: "" },
    lead: "O Payments guarda o registro do seu dinheiro. Estas regras o protegem.",
    items: [
      { title: "Sem dados de cartão", text: "Seu cliente digita o cartão no formulário do Stripe, do Mercado Pago ou do PayPal. O Payments guarda só a referência que o provedor devolve." },
      { title: "Um pagamento muda com a assinatura do provedor", text: "Uma cobrança passa a paga quando chega o aviso assinado do provedor. O que o navegador diz não muda nada." },
      { title: "O servidor fixa o valor", text: "Seu cliente escolhe como pagar. O total vem da fatura que você emitiu." },
      { title: "Tudo fica na auditoria", text: "Cada mudança guarda quem fez, sobre o quê e quando." },
    ],
  },
  instance: {
    nav: "Sua instância",
    headline: { pre: "O Payments no seu próprio ", accent: "servidor", post: "" },
    lead: "Sua empresa roda a própria instância, com as próprias contas de Stripe, Mercado Pago e PayPal. Os dados dos seus clientes ficam com você.",
    steps: [
      { icon: "key-shield", title: "Conecte suas contas", text: "Você segue uma lista de passos e conecta os provedores de pagamento e o e-mail." },
      { icon: "settings", title: "Configure sua empresa", text: "Você cadastra os dados do emissor e os prefixos das faturas, recibos, contratos e SOWs." },
      { icon: "refresh", title: "Atualize com um aviso", text: "Sua instância mostra a versão que você tem e avisa quando sai uma nova." },
    ],
  },
  waitlist: {
    nav: "Lista de espera",
    headline: { pre: "Entre na ", accent: "lista", post: " de espera" },
    lead: "Em breve abrimos o Accentio Payments para mais empresas. Deixe seu e-mail e escrevemos quando chegar a sua vez.",
    email: { label: "E-mail", placeholder: "voce@empresa.com", required: "Escreva seu e-mail.", invalid: "Confira o e-mail: falta algo, como o @." },
    company: { label: "Empresa", placeholder: "O nome da sua empresa", hint: "Opcional." },
    consent: {
      pre: "Aceito que a Accentio guarde meu e-mail e minha empresa para me escrever sobre o Accentio Payments. Leia a ",
      link: "política de privacidade",
      post: ".",
      required: "Marque a caixa para entrar na lista.",
    },
    submit: "Entrar na lista",
    sent: {
      title: "Confira seu e-mail",
      text: "Enviamos um link para confirmar. Você entra na lista quando abrir o link, que vence em 7 dias.",
      again: "Usar outro e-mail",
    },
    talk: { text: "Prefere falar com alguém?", action: "Falar com a Accentio" },
  },
  scenes: {
    customer: "Loja Rota Norte",
    pay: {
      title: "Fatura",
      methods: { card: "Cartão", pix: "Pix", paypal: "PayPal", transfer: "Transferência bancária" },
      action: "Pagar",
      paid: "Pagamento confirmado",
    },
    invoices: { title: "Faturas", due: "A pagar", paid: "Paga", paidOn: "Paga em" },
    contracts: {
      title: "Contratos e SOWs",
      agreement: "Contrato de serviços",
      sow: "SOW · 4 entregas",
      amendment: "Aditivo 1",
      until: "Vigente até",
      signed: "Assinado",
      toSign: "A assinar",
    },
    projects: {
      summary: "4 entregas",
      paid: "Pago",
      deliverables: { discovery: "Descoberta e design", catalog: "Catálogo de produtos", cart: "Carrinho e checkout", stores: "Publicação nas lojas" },
      states: { done: "Entregue", doing: "Em andamento", todo: "A fazer" },
      payment: { paid: "Pago", invoiced: "Fatura a pagar" },
    },
    licenses: { title: "Licenças", renews: "Renova em", courtesy: "Cortesia de", cancels: "Termina em" },
    agents: {
      question: "O que falta cobrar da Loja Rota Norte?",
      answer: "Falta pagar a fatura do catálogo e faturar o carrinho. Deixei a fatura do carrinho em rascunho para você revisar.",
      draft: "Rascunho",
    },
  },
};

/** The page of Accentio Payments in the three languages. */
export const payments: Record<Lang, PaymentsPage> = { es, en, pt };
