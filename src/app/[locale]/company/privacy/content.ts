import type { Lang } from "@/bootstrap/i18n/locale";

/** One rendered block of the policy. `email` splices a mailto into a paragraph. */
export interface PrivacyBlock {
  h2?: string;
  h3?: string;
  p?: string;
  list?: string[];
  email?: { before: string; after: string };
}

export interface PrivacyCopy {
  eyebrow: string;
  title: string;
  metaLabels: { company: string; cnpj: string; address: string; contact: string; updated: string };
  updatedValue: string;
  back: string;
  blocks: PrivacyBlock[];
}

const COMPANY = "Accentio Studios Tecnologia LTDA";

/**
 * Accentio's own privacy policy (v1.0.0, 21 May 2023), translated. The Spanish
 * text is the authoritative original — EN/PT follow it clause by clause.
 */
export const PRIVACY: Record<Lang, PrivacyCopy> = {
  es: {
    eyebrow: "Legal",
    title: "Política de privacidad",
    metaLabels: { company: "Empresa", cnpj: "CNPJ", address: "Dirección", contact: "Contacto", updated: "Actualizado" },
    updatedValue: "21 de mayo del 2023 · Versión 1.0.0",
    back: "← Volver al inicio",
    blocks: [
      { p: `En “${COMPANY}” (en adelante “Accentio Studios”, “Accentio” o “nosotros”), nos tomamos en serio tu privacidad y nos comprometemos a proteger tus datos personales.` },
      { p: "Esta política de privacidad explica cómo recopilamos, utilizamos, compartimos y protegemos tu información personal cuando visitas nuestros sitios web bajo los dominios “accentiostudios.com”, “accentiostudios.com.br”, “accentio.dev” y cuando utilizas nuestros productos, herramientas, contenido o servicios (todos, incluyendo los sitios web, en adelante llamados como “servicios”, o “los servicios”)." },

      { h2: "1. Qué significa “Información personal”" },
      { p: "En esta Política, “Información personal” significa información o un conjunto de información que identifica o podría usarse para identificar a un individuo directa o indirectamente. Excepto como se describe en esta Política, Accentio no dará, venderá, alquilará ni prestará ninguna Información personal a ningún tercero." },
      { p: "La Información personal no incluye “Datos de uso”, que definimos como información codificada o anonimizada o datos agregados que recopilamos sobre un grupo o categoría de servicios, características o usuarios que no contienen información de identificación personal. Los datos de uso nos ayudan a comprender las tendencias en el uso del Servicio para que podamos considerar mejor las nuevas funciones o adaptar el Servicio." },
      { p: "Además de recopilar y utilizar los Datos de uso nosotros mismos, podemos compartir los Datos de uso con terceros, incluidos nuestros clientes, socios y proveedores de servicios, para diversos fines, incluso para ayudarnos a comprender mejor las necesidades de nuestros clientes y mejorar el Servicio, así como para fines publicitarios y de marketing." },

      { h2: "2. Qué información recopilamos y cómo recopilamos, usamos y compartimos tu información personal" },
      { h3: "a. Información que recopilamos de ti" },
      { list: ["Nombre completo", "Dirección de correo electrónico", "Número de teléfono", "Dirección fiscal"] },
      { p: "Esta información la recopilamos directamente de ti a través de formularios o canales de comunicación como redes sociales, aplicaciones de mensajería, email o llamadas." },
      { p: "Utilizamos tu información personal para mantener un contacto continuo contigo, enviarte actualizaciones y novedades sobre nuestros productos y servicios, además de proporcionarte soporte técnico." },
      { p: "Accentio nunca solicitará información de tarjetas de crédito a través de mensajes de texto, aplicaciones de mensajería, llamadas, correos electrónicos u otros medios que no sean una pasarela de pago acreditada, como Stripe o similares." },
      { h3: "b. Información que podemos recibir y compartir con terceros" },
      { p: "Es posible que ahora, o en el futuro, recibamos información personal sobre ti desde terceros. Por ejemplo pasarelas de pago, chatbots, etc. Esta información podría incluir, entre otros, la identificación de usuario asociada a tu cuenta, tokens, nombre, email, bandera de tarjeta de crédito y cualquier información que hayas permitido hacer público con ese servicio de terceros." },
      { p: "Siempre es recomendable que revises, y si es necesario, ajustes tu configuración de privacidad en los sitios web y servicios de terceros antes de vincularlos o conectarlos a nuestros servicios. También es recomendable que revises sus políticas de privacidad." },
      { p: "Accentio también puede compartir información personal con sus proveedores de servicios externos (como procesadores de tarjetas de crédito y socios de alojamiento) para proporcionar el hardware, el software, las redes, el almacenamiento y otros servicios necesarios que utilizamos para operar el Servicio y mantener una experiencia de usuario de calidad." },
      { p: "Todo esto lo haremos con tu consentimiento y no permitimos que nuestros proveedores de servicios utilicen la información personal que compartimos para sus fines de marketing." },

      { h2: "3. Cookies y tecnologías de seguimiento" },
      { p: "Utilizamos cookies y tecnologías similares, como Google Analytics y Facebook Pixel, para recopilar información sobre cómo utilizas nuestros sitios web y mejorar tu experiencia de usuario." },

      { h2: "4. Tus derechos de privacidad" },
      { email: { before: "Tienes el derecho de acceder, corregir o eliminar tu información personal. Puedes contactarnos en ", after: " para ejercer tus derechos de privacidad." } },

      { h2: "5. Enlaces a otros sitios web" },
      { p: "Los servicios pueden contener enlaces a sitios web y aplicaciones de terceros, incluidos sitios web y aplicaciones operados por afiliados. Esta Política se aplica únicamente a la información recopilada por los servicios." },
      { p: "Accentio no respalda ni es responsable de las prácticas de terceros o de sus sitios web o aplicaciones. No determinamos ni somos responsables de las prácticas de privacidad o el contenido de los sitios web o aplicaciones operados por terceros. Tu navegación e interacción en cualquier sitio web o servicio de un tercero, incluyendo aquellos que tienen un enlace en nuestro sitio web o servicios, están sujetos a las propias reglas y políticas de ese tercero." },
      { p: "No somos responsables ni controlamos a ningún tercero que autorices a acceder a tu Contenido de usuario. Si estás utilizando un sitio web o servicio de un tercero y permites que dicho tercero acceda a tu Contenido de usuario, lo haces bajo tu propio riesgo." },

      { h2: "6. Cambios a la política de privacidad" },
      { p: "Accentio se reserva el derecho de actualizar periódicamente la presente política para reflejar los cambios de nuestras prácticas de información. Es tu responsabilidad revisar periódicamente el contenido de la Política de Privacidad en el sitio “accentiostudios.com” o “accentiostudios.com.br”." },
      { p: "Entenderás que de no expresar lo contrario, significa que has leído, entendido y acordado los términos expuestos, lo que constituye tu consentimiento a los cambios establecidos en dichas actualizaciones respecto al tratamiento de tus Datos Personales para efectos de la Ley." },
    ],
  },

  en: {
    eyebrow: "Legal",
    title: "Privacy policy",
    metaLabels: { company: "Company", cnpj: "CNPJ", address: "Address", contact: "Contact", updated: "Updated" },
    updatedValue: "May 21, 2023 · Version 1.0.0",
    back: "← Back to home",
    blocks: [
      { p: `At “${COMPANY}” (hereinafter “Accentio Studios”, “Accentio” or “we”), we take your privacy seriously and are committed to protecting your personal data.` },
      { p: "This privacy policy explains how we collect, use, share and protect your personal information when you visit our websites under the domains “accentiostudios.com”, “accentiostudios.com.br”, “accentio.dev” and when you use our products, tools, content or services (all of them, including the websites, hereinafter referred to as the “services”)." },

      { h2: "1. What “Personal information” means" },
      { p: "In this Policy, “Personal information” means information, or a set of information, that identifies or could be used to identify an individual directly or indirectly. Except as described in this Policy, Accentio will not give, sell, rent or lend any Personal information to any third party." },
      { p: "Personal information does not include “Usage data”, which we define as encoded or anonymized information, or aggregated data we collect about a group or category of services, features or users, that contains no personally identifying information. Usage data helps us understand trends in how the Service is used so we can better weigh new features or adapt the Service." },
      { p: "Besides collecting and using Usage data ourselves, we may share Usage data with third parties, including our clients, partners and service providers, for various purposes, including helping us better understand our clients' needs and improve the Service, as well as for advertising and marketing purposes." },

      { h2: "2. What information we collect, and how we collect, use and share your personal information" },
      { h3: "a. Information we collect from you" },
      { list: ["Full name", "Email address", "Phone number", "Tax address"] },
      { p: "We collect this information directly from you through forms or communication channels such as social networks, messaging apps, email or calls." },
      { p: "We use your personal information to stay in ongoing contact with you, to send you updates and news about our products and services, and to provide you with technical support." },
      { p: "Accentio will never request credit card information via text messages, messaging apps, calls, emails or any means other than an accredited payment gateway, such as Stripe or similar." },
      { h3: "b. Information we may receive from and share with third parties" },
      { p: "We may now, or in the future, receive personal information about you from third parties, for example payment gateways or chatbots. This information could include, among others, the user ID associated with your account, tokens, name, email, credit card brand and any information you have allowed to be made public with that third-party service." },
      { p: "We always recommend that you review, and if necessary adjust, your privacy settings on third-party websites and services before linking or connecting them to our services. We also recommend that you review their privacy policies." },
      { p: "Accentio may also share personal information with its external service providers (such as credit card processors and hosting partners) to provide the hardware, software, networks, storage and other services we need to operate the Service and maintain a quality user experience." },
      { p: "We will do all of this with your consent, and we do not allow our service providers to use the personal information we share for their own marketing purposes." },

      { h2: "3. Cookies and tracking technologies" },
      { p: "We use cookies and similar technologies, such as Google Analytics and Facebook Pixel, to collect information about how you use our websites and to improve your user experience." },

      { h2: "4. Your privacy rights" },
      { email: { before: "You have the right to access, correct or delete your personal information. You can contact us at ", after: " to exercise your privacy rights." } },

      { h2: "5. Links to other websites" },
      { p: "The services may contain links to third-party websites and applications, including websites and applications operated by affiliates. This Policy applies only to information collected by the services." },
      { p: "Accentio does not endorse and is not responsible for the practices of third parties or their websites or applications. We neither determine nor are responsible for the privacy practices or content of websites or applications operated by third parties. Your browsing and interaction on any third-party website or service, including those linked from our website or services, are subject to that third party's own rules and policies." },
      { p: "We are not responsible for and do not control any third party you authorize to access your User content. If you are using a third-party website or service and you allow that third party to access your User content, you do so at your own risk." },

      { h2: "6. Changes to the privacy policy" },
      { p: "Accentio reserves the right to periodically update this policy to reflect changes in our information practices. It is your responsibility to periodically review the content of the Privacy Policy at “accentiostudios.com” or “accentiostudios.com.br”." },
      { p: "You understand that, unless you state otherwise, it means you have read, understood and agreed to the terms set out here, which constitutes your consent to the changes established in those updates regarding the processing of your Personal Data for the purposes of the Law." },
    ],
  },

  pt: {
    eyebrow: "Legal",
    title: "Política de privacidade",
    metaLabels: { company: "Empresa", cnpj: "CNPJ", address: "Endereço", contact: "Contato", updated: "Atualizado" },
    updatedValue: "21 de maio de 2023 · Versão 1.0.0",
    back: "← Voltar ao início",
    blocks: [
      { p: `Na “${COMPANY}” (doravante “Accentio Studios”, “Accentio” ou “nós”), levamos a sua privacidade a sério e nos comprometemos a proteger os seus dados pessoais.` },
      { p: "Esta política de privacidade explica como coletamos, utilizamos, compartilhamos e protegemos as suas informações pessoais quando você visita os nossos sites sob os domínios “accentiostudios.com”, “accentiostudios.com.br”, “accentio.dev” e quando utiliza os nossos produtos, ferramentas, conteúdos ou serviços (todos, incluindo os sites, doravante chamados de “serviços”)." },

      { h2: "1. O que significa “Informação pessoal”" },
      { p: "Nesta Política, “Informação pessoal” significa informação, ou um conjunto de informações, que identifica ou poderia ser usada para identificar uma pessoa direta ou indiretamente. Exceto conforme descrito nesta Política, a Accentio não dará, venderá, alugará nem emprestará nenhuma Informação pessoal a terceiros." },
      { p: "A Informação pessoal não inclui “Dados de uso”, que definimos como informação codificada ou anonimizada, ou dados agregados que coletamos sobre um grupo ou categoria de serviços, funcionalidades ou usuários, e que não contêm informação de identificação pessoal. Os dados de uso nos ajudam a compreender as tendências de uso do Serviço para avaliarmos melhor novas funcionalidades ou adaptarmos o Serviço." },
      { p: "Além de coletar e utilizar os Dados de uso, podemos compartilhá-los com terceiros, incluindo nossos clientes, parceiros e prestadores de serviço, para diversas finalidades, inclusive para nos ajudar a entender melhor as necessidades dos nossos clientes e melhorar o Serviço, assim como para fins publicitários e de marketing." },

      { h2: "2. Que informações coletamos e como coletamos, usamos e compartilhamos suas informações pessoais" },
      { h3: "a. Informações que coletamos de você" },
      { list: ["Nome completo", "Endereço de e-mail", "Número de telefone", "Endereço fiscal"] },
      { p: "Coletamos essas informações diretamente de você por meio de formulários ou canais de comunicação como redes sociais, aplicativos de mensagens, e-mail ou ligações." },
      { p: "Utilizamos as suas informações pessoais para manter um contato contínuo com você, enviar atualizações e novidades sobre nossos produtos e serviços, além de fornecer suporte técnico." },
      { p: "A Accentio nunca solicitará informações de cartão de crédito por mensagens de texto, aplicativos de mensagens, ligações, e-mails ou quaisquer meios que não sejam um gateway de pagamento credenciado, como Stripe ou similares." },
      { h3: "b. Informações que podemos receber e compartilhar com terceiros" },
      { p: "É possível que agora, ou no futuro, recebamos informações pessoais sobre você a partir de terceiros, por exemplo gateways de pagamento ou chatbots. Essas informações podem incluir, entre outras, o identificador de usuário associado à sua conta, tokens, nome, e-mail, bandeira do cartão de crédito e qualquer informação que você tenha permitido tornar pública nesse serviço de terceiros." },
      { p: "Recomendamos sempre que você revise e, se necessário, ajuste as suas configurações de privacidade nos sites e serviços de terceiros antes de vinculá-los ou conectá-los aos nossos serviços. Também recomendamos que revise as políticas de privacidade deles." },
      { p: "A Accentio também pode compartilhar informações pessoais com seus prestadores de serviço externos (como processadores de cartão de crédito e parceiros de hospedagem) para fornecer o hardware, o software, as redes, o armazenamento e outros serviços necessários que utilizamos para operar o Serviço e manter uma experiência de usuário de qualidade." },
      { p: "Faremos tudo isso com o seu consentimento e não permitimos que os nossos prestadores de serviço utilizem as informações pessoais que compartilhamos para os fins de marketing deles." },

      { h2: "3. Cookies e tecnologias de rastreamento" },
      { p: "Utilizamos cookies e tecnologias similares, como Google Analytics e Facebook Pixel, para coletar informações sobre como você utiliza os nossos sites e melhorar a sua experiência de usuário." },

      { h2: "4. Os seus direitos de privacidade" },
      { email: { before: "Você tem o direito de acessar, corrigir ou excluir as suas informações pessoais. Pode entrar em contato conosco em ", after: " para exercer os seus direitos de privacidade." } },

      { h2: "5. Links para outros sites" },
      { p: "Os serviços podem conter links para sites e aplicativos de terceiros, incluindo sites e aplicativos operados por afiliados. Esta Política se aplica apenas às informações coletadas pelos serviços." },
      { p: "A Accentio não endossa nem é responsável pelas práticas de terceiros ou de seus sites ou aplicativos. Não determinamos nem somos responsáveis pelas práticas de privacidade ou pelo conteúdo de sites ou aplicativos operados por terceiros. A sua navegação e interação em qualquer site ou serviço de terceiros, incluindo aqueles com link no nosso site ou serviços, estão sujeitas às regras e políticas próprias desse terceiro." },
      { p: "Não somos responsáveis nem controlamos qualquer terceiro que você autorize a acessar o seu Conteúdo de usuário. Se você estiver utilizando um site ou serviço de terceiros e permitir que esse terceiro acesse o seu Conteúdo de usuário, faz isso por sua própria conta e risco." },

      { h2: "6. Alterações da política de privacidade" },
      { p: "A Accentio se reserva o direito de atualizar periodicamente esta política para refletir mudanças nas nossas práticas de informação. É sua responsabilidade revisar periodicamente o conteúdo da Política de Privacidade no site “accentiostudios.com” ou “accentiostudios.com.br”." },
      { p: "Você entende que, caso não manifeste o contrário, significa que leu, entendeu e concordou com os termos expostos, o que constitui o seu consentimento às mudanças estabelecidas nessas atualizações quanto ao tratamento dos seus Dados Pessoais para efeitos da Lei." },
    ],
  },
};

export { COMPANY };
