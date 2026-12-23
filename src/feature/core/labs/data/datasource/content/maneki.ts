import type { Lang } from "@/bootstrap/i18n/locale";
import type { LabProject } from "../../../domain/entity/lab-project.entity";

const es: LabProject = {
  name: "Maneki",
  what: "Placas, tótems y figuras con NFC y QR para negocios locales.",
  description: "El cliente acerca el teléfono y llega a la reseña de Google o a los links del negocio.",
  statement: { pre: "Un toque en el mostrador lleva a tu cliente a la ", accent: "reseña", post: "" },
  action: "Pide tu Maneki",
  overview: {
    headline: { pre: "El gato que ", accent: "saluda", post: " en la caja" },
    paragraphs: [
      "Muchas tiendas japonesas ponen un maneki-neko en la caja para llamar a los clientes. Maneki lleva ese gato a tu negocio: tu cliente lo ve, acerca el teléfono y llega a donde tú elijas. Lo hacemos para restaurantes, salones, clínicas y tiendas de Brasil.",
      "Para dejar una reseña en Google, tu cliente busca el negocio, abre su ficha y encuentra el botón. Con Maneki acerca el teléfono o escanea, sin instalar nada, y la reseña se abre lista para escribir.",
      "La misma pieza puede abrir una página con tus links, como el menú, WhatsApp y la clave para pagarte por Pix.",
    ],
  },
  forms: {
    headline: { pre: "Dale la ", accent: "forma", post: " que quieras" },
    lead: "Todas llevan el nombre de tu negocio, un chip NFC y un código QR.",
    items: [
      { id: "figure", title: "Figura de Maneki", text: "La carita del gato en 3D, con la patita en alto, para la caja o el mostrador." },
      { id: "plate", title: "Placa", text: "Para una mesa, la caja o un vidrio." },
      { id: "stand", title: "Tótem", text: "De pie en el mostrador o en la recepción." },
      { id: "custom", title: "A medida", text: "La forma que pidas, como un perro dormido para una tienda de mascotas." },
    ],
  },
  demo: {
    headline: { pre: "Pruébalo con tu ", accent: "negocio", post: "" },
    lead: "Escribe su nombre y elige a dónde lleva el tótem. El chip y el QR llevan el mismo código, así que cambias el destino sin imprimir otra pieza.",
    note: "Escanea el QR y abre esta página en tu teléfono.",
  },
  panel: {
    headline: { pre: "Un panel en tu ", accent: "teléfono", post: "" },
    lead: "Entras con tu cuenta, eliges a dónde lleva cada pieza y ves cuántas veces la usan tus clientes, a qué hora y qué links abren. Así sabes qué pieza cambiar de lugar y qué turno reforzar.",
  },
  questions: {
    headline: { pre: "Antes de ", accent: "pedirlo", post: "" },
    items: [
      {
        question: "¿Y si el teléfono de mi cliente no tiene NFC?",
        answer: "Escanea el QR con la cámara y llega al mismo lugar.",
      },
      {
        question: "¿Puedo pedir la reseña solo a los clientes contentos?",
        answer: "Google lo prohíbe. Maneki le muestra el botón a cada cliente.",
      },
      {
        question: "¿Qué datos guarda de mis clientes?",
        answer: "La pieza, si fue un toque o un escaneo, la fecha y la hora, la ciudad aproximada, el tipo de teléfono y el navegador. De una visita por link guarda también el origen, como Instagram o WhatsApp. No registra quién tocó, no usa cookies y no guarda la IP.",
      },
      {
        question: "¿Puedo compartir el Wi-Fi?",
        answer: "Sí. Grabas la contraseña en el chip de una pieza, y tu cliente acerca su Android y acepta la conexión. La contraseña queda fuera de tu página pública, donde cualquiera la vería.",
      },
      {
        question: "¿Mi cliente puede pagarme por Pix?",
        answer: "Sí. Toca un botón de tu página, copia la clave y la pega en la app de su banco. Pix, el pago instantáneo de Brasil, no tiene un link que abra la app de cualquier banco.",
      },
    ],
  },
  order: {
    headline: { pre: "Tu Maneki en tres ", accent: "pasos", post: "" },
    steps: [
      { icon: "send", title: "Nos escribes", text: "Cuéntanos qué negocio tienes y si quieres una placa, un tótem, la figura de Maneki u otra forma." },
      { icon: "tool", title: "Hacemos tu pieza", text: "Lleva el nombre de tu negocio, el chip NFC y el código QR." },
      { icon: "segment-store", title: "La pones en la caja", text: "Antes buscas tu negocio en Google y eliges el color de tu página de links." },
    ],
  },
};

const en: LabProject = {
  name: "Maneki",
  what: "NFC and QR plates, stands and figures for local businesses.",
  description: "The customer taps with their phone and lands on the Google review or on the links of the business.",
  statement: { pre: "One tap at the counter takes your customer to the ", accent: "review", post: "" },
  action: "Get your Maneki",
  overview: {
    headline: { pre: "The cat that ", accent: "waves", post: " at the checkout" },
    paragraphs: [
      "Many Japanese shops keep a maneki-neko at the counter to call customers in. Maneki brings that cat to your business: your customer sees it, taps with their phone and lands where you choose. We make it for restaurants, salons, clinics and shops in Brazil.",
      "To leave a Google review, your customer searches for the business, opens its profile and finds the button. With Maneki they tap with their phone or scan, with nothing to install, and the review opens ready to write.",
      "The same piece can open a page with your links, such as the menu, WhatsApp and the key to pay you by Pix.",
    ],
  },
  forms: {
    headline: { pre: "Give it the ", accent: "shape", post: " you want" },
    lead: "They all carry the name of your business, an NFC chip and a QR code.",
    items: [
      { id: "figure", title: "Maneki figure", text: "The cat's face in 3D, with its paw up, for the checkout or the counter." },
      { id: "plate", title: "Plate", text: "For a table, the checkout or a window." },
      { id: "stand", title: "Stand", text: "Upright on the counter or at the front desk." },
      { id: "custom", title: "Custom", text: "The shape you ask for, such as a sleeping dog for a pet shop." },
    ],
  },
  demo: {
    headline: { pre: "Try it with your ", accent: "business", post: "" },
    lead: "Type its name and choose where the stand leads. The chip and the QR carry the same code, so you change the destination without printing another piece.",
    note: "Scan the QR code and open this page on your phone.",
  },
  panel: {
    headline: { pre: "A panel on your ", accent: "phone", post: "" },
    lead: "You sign in, choose where each piece leads and see how many times customers use it, at what time and which links they open. With that you know which piece to move and which shift needs more people.",
  },
  questions: {
    headline: { pre: "Before you ", accent: "order", post: "" },
    items: [
      {
        question: "What if my customer's phone has no NFC?",
        answer: "They scan the QR code with the camera and land in the same place.",
      },
      {
        question: "Can I ask only happy customers for a review?",
        answer: "Google forbids it. Maneki shows the button to each customer.",
      },
      {
        question: "What does it store about my customers?",
        answer: "The piece, whether it was a tap or a scan, the date and time, the approximate city, the type of phone and the browser. For a visit by link it also stores the origin, such as Instagram or WhatsApp. It does not record who tapped, uses no cookies and does not store the IP address.",
      },
      {
        question: "Can I share the Wi-Fi?",
        answer: "Yes. You write the password to the chip of a piece, and your customer taps it with an Android phone and accepts the connection. The password stays off your public page, where anyone could read it.",
      },
      {
        question: "Can my customer pay me by Pix?",
        answer: "Yes. They tap a button on your page, copy the key and paste it in their bank's app. Pix, the instant payment system of Brazil, has no link that opens any bank's app.",
      },
    ],
  },
  order: {
    headline: { pre: "Your Maneki in three ", accent: "steps", post: "" },
    steps: [
      { icon: "send", title: "You write to us", text: "Tell us what business you run and whether you want a plate, a stand, the Maneki figure or another shape." },
      { icon: "tool", title: "We make your piece", text: "It carries the name of your business, the NFC chip and the QR code." },
      { icon: "segment-store", title: "You put it at the counter", text: "First you find your business on Google and pick the color of your links page." },
    ],
  },
};

const pt: LabProject = {
  name: "Maneki",
  what: "Placas, totens e figuras com NFC e QR para negócios locais.",
  description: "O cliente aproxima o celular e chega à avaliação no Google ou aos links do negócio.",
  statement: { pre: "Um toque no balcão leva seu cliente à ", accent: "avaliação", post: "" },
  action: "Peça o seu Maneki",
  overview: {
    headline: { pre: "O gato que ", accent: "acena", post: " no caixa" },
    paragraphs: [
      "Muitas lojas japonesas põem um maneki-neko no caixa para chamar os clientes. O Maneki leva esse gato para o seu negócio: seu cliente vê, aproxima o celular e chega aonde você escolher. Fazemos para restaurantes, salões, clínicas e lojas do Brasil.",
      "Para deixar uma avaliação no Google, seu cliente procura o negócio, abre o perfil e acha o botão. Com o Maneki ele aproxima o celular ou escaneia, sem instalar nada, e a avaliação abre pronta para escrever.",
      "A mesma peça pode abrir uma página com os seus links, como o cardápio, o WhatsApp e a chave Pix.",
    ],
  },
  forms: {
    headline: { pre: "Dê a ele a ", accent: "forma", post: " que quiser" },
    lead: "Todas levam o nome do seu negócio, um chip NFC e um QR code.",
    items: [
      { id: "figure", title: "Figura do Maneki", text: "A carinha do gato em 3D, com a patinha levantada, para o caixa ou o balcão." },
      { id: "plate", title: "Placa", text: "Para uma mesa, o caixa ou um vidro." },
      { id: "stand", title: "Totem", text: "Em pé no balcão ou na recepção." },
      { id: "custom", title: "Sob medida", text: "A forma que você pedir, como um cachorro dormindo para um petshop." },
    ],
  },
  demo: {
    headline: { pre: "Teste com o seu ", accent: "negócio", post: "" },
    lead: "Escreva o nome dele e escolha para onde o totem leva. O chip e o QR levam o mesmo código, então você muda o destino sem imprimir outra peça.",
    note: "Escaneie o QR e abra esta página no seu celular.",
  },
  panel: {
    headline: { pre: "Um painel no seu ", accent: "celular", post: "" },
    lead: "Você entra com a sua conta, escolhe para onde cada peça leva e vê quantas vezes os clientes usam cada uma, em que horário e quais links abrem. Assim sabe qual peça mudar de lugar e qual turno reforçar.",
  },
  questions: {
    headline: { pre: "Antes de ", accent: "pedir", post: "" },
    items: [
      {
        question: "E se o celular do meu cliente não tiver NFC?",
        answer: "Ele escaneia o QR com a câmera e chega ao mesmo lugar.",
      },
      {
        question: "Posso pedir avaliação só aos clientes satisfeitos?",
        answer: "O Google proíbe. O Maneki mostra o botão a cada cliente.",
      },
      {
        question: "Que dados ele guarda dos meus clientes?",
        answer: "A peça, se foi um toque ou um escaneio, a data e a hora, a cidade aproximada, o tipo de celular e o navegador. De uma visita por link guarda também a origem, como Instagram ou WhatsApp. Não registra quem tocou, não usa cookies e não guarda o IP.",
      },
      {
        question: "Posso compartilhar o Wi-Fi?",
        answer: "Sim. Você grava a senha no chip de uma peça, e seu cliente aproxima o Android e aceita a conexão. A senha fica fora da sua página pública, onde qualquer pessoa a veria.",
      },
      {
        question: "Meu cliente pode me pagar por Pix?",
        answer: "Sim. Ele toca em um botão da sua página, copia a chave e cola no app do banco. O Pix não tem um link que abra o app de qualquer banco.",
      },
    ],
  },
  order: {
    headline: { pre: "Seu Maneki em três ", accent: "passos", post: "" },
    steps: [
      { icon: "send", title: "Você escreve para a gente", text: "Conte qual é o seu negócio e se quer uma placa, um totem, a figura do Maneki ou outra forma." },
      { icon: "tool", title: "Fazemos a sua peça", text: "Ela leva o nome do seu negócio, o chip NFC e o QR code." },
      { icon: "segment-store", title: "Você põe no caixa", text: "Antes, você acha o seu negócio no Google e escolhe a cor da sua página de links." },
    ],
  },
};

export const maneki: Record<Lang, LabProject> = { es, en, pt };
