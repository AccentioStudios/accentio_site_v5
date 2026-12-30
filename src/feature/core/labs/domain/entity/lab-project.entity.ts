/** Domain entities of the Accentio Labs project pages. */
import type { Headline } from "../../../home/domain/entity/home.entity";

/** The products with a page, at `/{language}/labs/{slug}`. */
export const LAB_SLUGS = ["maneki"] as const;

export type LabSlug = (typeof LAB_SLUGS)[number];

export function isLabSlug(value: string): value is LabSlug {
  return (LAB_SLUGS as readonly string[]).includes(value);
}

/** A shape the product comes in. The page has a drawing for each `id`. */
export interface LabForm {
  id: "figure" | "plate" | "stand" | "custom";
  title: string;
  text: string;
}

/** What a business asks before it orders. */
export interface LabQuestion {
  question: string;
  answer: string;
}

/** A step to get the product, in order. */
export interface LabStep {
  icon: "send" | "tool" | "segment-store" | "key-shield" | "settings" | "refresh";
  title: string;
  text: string;
}

/** Everything the page of a product tells. */
export interface LabProject {
  name: string;
  /** What it is, in one line. It opens the page, and the description for search results and shared links. */
  what: string;
  /** What it does. It ends that description. */
  description: string;
  statement: Headline;
  /** The link to order it: it opens the contact form with the product chosen. */
  action: string;
  overview: { headline: Headline; paragraphs: string[] };
  forms: { headline: Headline; lead: string; items: LabForm[] };
  /** The product, to use it on the page. Its note is for those who read on a computer. */
  demo: { headline: Headline; lead: string; note: string };
  /** Where the business sets up the product and sees how customers use it. */
  panel: { headline: Headline; lead: string };
  questions: { headline: Headline; items: LabQuestion[] };
  order: { headline: Headline; steps: [LabStep, LabStep, LabStep] };
}

/** The words every product page shares. */
export interface LabsCopy {
  /** Accessible name of the logo that goes back to the products. */
  backToLabs: string;
  /** The index of the page. */
  sectionsLabel: string;
  sections: { forms: string; demo: string; questions: string; order: string };
  /** The link to the other products. */
  more: string;
}
