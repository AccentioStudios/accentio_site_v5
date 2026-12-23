import type { Lang } from "@/bootstrap/i18n/locale";
import type { LabsCopy } from "../../../domain/entity/lab-project.entity";

/** The words every product page shares. */
export const LABS_COPY: Record<Lang, LabsCopy> = {
  es: {
    backToLabs: "Accentio Labs, volver a los productos",
    sectionsLabel: "Secciones de la página",
    sections: { forms: "Formas", demo: "Cómo funciona", questions: "Preguntas", order: "Pídelo" },
    more: "Ver los otros productos",
  },
  en: {
    backToLabs: "Accentio Labs, back to the products",
    sectionsLabel: "Sections of this page",
    sections: { forms: "Shapes", demo: "How it works", questions: "Questions", order: "Order" },
    more: "See the other products",
  },
  pt: {
    backToLabs: "Accentio Labs, voltar aos produtos",
    sectionsLabel: "Seções da página",
    sections: { forms: "Formas", demo: "Como funciona", questions: "Perguntas", order: "Peça o seu" },
    more: "Ver os outros produtos",
  },
};
