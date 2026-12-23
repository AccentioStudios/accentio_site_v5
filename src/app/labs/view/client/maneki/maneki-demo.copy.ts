import type { Lang } from "@/bootstrap/i18n/locale";
import type { Destination } from "../../../vm/use-maneki-demo.vm";

/** The words around the stage. The product's own screens are in Portuguese in every language. */
interface ManekiDemoCopy {
  nameLabel: string;
  /** Accessible name of the control: on screen, the headline of the section says it. */
  destinationLabel: string;
  destinations: Record<Destination, string>;
  qrLabel: string;
  /** Said by a screen reader when the visitor picks a destination. */
  opened: Record<Destination, string>;
  pause: string;
  play: string;
}

export const MANEKI_DEMO_COPY: Record<Lang, ManekiDemoCopy> = {
  es: {
    nameLabel: "Nombre de tu negocio",
    destinationLabel: "El tótem lleva a",
    destinations: { review: "Reseña", page: "Links", whatsapp: "WhatsApp" },
    qrLabel: "Código QR que abre esta página",
    opened: {
      review: "El teléfono abre la reseña de Google.",
      page: "El teléfono abre la página de links.",
      whatsapp: "El teléfono abre un chat de WhatsApp.",
    },
    pause: "Pausar la animación",
    play: "Reproducir la animación",
  },
  en: {
    nameLabel: "Name of your business",
    destinationLabel: "The stand opens",
    destinations: { review: "Review", page: "Links", whatsapp: "WhatsApp" },
    qrLabel: "QR code that opens this page",
    opened: {
      review: "The phone opens the Google review.",
      page: "The phone opens the links page.",
      whatsapp: "The phone opens a WhatsApp chat.",
    },
    pause: "Pause the animation",
    play: "Play the animation",
  },
  pt: {
    nameLabel: "Nome do seu negócio",
    destinationLabel: "O totem leva para",
    destinations: { review: "Avaliação", page: "Links", whatsapp: "WhatsApp" },
    qrLabel: "Código QR que abre esta página",
    opened: {
      review: "O celular abre a avaliação do Google.",
      page: "O celular abre a página de links.",
      whatsapp: "O celular abre uma conversa no WhatsApp.",
    },
    pause: "Pausar a animação",
    play: "Reproduzir a animação",
  },
};
