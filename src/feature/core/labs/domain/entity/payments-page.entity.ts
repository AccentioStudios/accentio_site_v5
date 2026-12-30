/** Domain entities of the Accentio Payments page, at `/{language}/labs/payments`. */
import type { Headline } from "../../../home/domain/entity/home.entity";
import type { LabStep } from "./lab-project.entity";

/** A part of the product: its name in the index of the page, what it does and what it lets you do. */
export interface PaymentsFeature {
  nav: string;
  headline: Headline;
  lead: string;
  points: string[];
}

/** A rule that keeps the money safe. */
export interface PaymentsSafeguard {
  title: string;
  text: string;
}

/** The words inside the drawings of the product. Names, numbers and dates stay in the sample of the view. */
export interface PaymentsScenes {
  customer: string;
  pay: {
    title: string;
    methods: { card: string; pix: string; paypal: string; transfer: string };
    action: string;
    paid: string;
  };
  invoices: { title: string; due: string; paid: string; paidOn: string };
  contracts: {
    title: string;
    agreement: string;
    sow: string;
    amendment: string;
    until: string;
    signed: string;
    toSign: string;
  };
  projects: {
    summary: string;
    paid: string;
    deliverables: { discovery: string; catalog: string; cart: string; stores: string };
    states: { done: string; doing: string; todo: string };
    payment: { paid: string; invoiced: string };
  };
  licenses: { title: string; renews: string; courtesy: string; cancels: string };
  agents: { question: string; answer: string; draft: string };
}

/** A scene of the tour: its short name, its title and the line under it. */
export interface PaymentsTourScene {
  word: string;
  phrase: string;
  text: string;
}

/**
 * The tour of the first screen, the same as on the entrance of the Command center. Texts with `{name}`
 * take a value of the sample: `fill` of `bootstrap/format/template` puts it in.
 */
export interface PaymentsTour {
  label: string;
  /** What a screen reader calls the tour, such as «carrusel». */
  roleDescription: string;
  /** The name of the bar of a scene; `{phrase}` is its title. */
  bar: string;
  pause: string;
  resume: string;
  invoices: PaymentsTourScene & {
    title: string;
    pending: string;
    paid: string;
    received: string;
    paidBadge: string;
    row: string;
    paidOn: string;
    notice: string;
  };
  projects: PaymentsTourScene & { summary: string; payChip: string; justDelivered: string };
  payments: PaymentsTourScene & {
    progress: string;
    ring: string;
    collected: string;
    billed: string;
    value: string;
    paid: string;
    invoiced: string;
    toInvoice: string;
  };
  licenses: PaymentsTourScene & {
    renewsOne: string;
    renewsOther: string;
    gym: string;
    renewsOn: string;
    cancelsOn: string;
    courtesy: string;
    resume: string;
    active: string;
    courtesyBadge: string;
    notice: string;
  };
}

/** The waitlist form, before and after it is sent. */
export interface PaymentsWaitlist {
  nav: string;
  headline: Headline;
  lead: string;
  email: { label: string; placeholder: string; required: string; invalid: string };
  company: { label: string; placeholder: string; hint: string };
  /** The consent the LGPD asks for. The link to the privacy policy goes between `pre` and `post`. */
  consent: { pre: string; link: string; post: string; required: string };
  submit: string;
  sent: { title: string; text: string; again: string };
  /** The other way in: an email to Accentio. */
  talk: { text: string; action: string };
}

/** A film of the real product: the name of its tab and what it shows. */
export interface PaymentsFilmCopy {
  name: string;
  text: string;
}

/** The films of the product, recorded on sample data. */
export interface PaymentsFilms {
  nav: string;
  headline: Headline;
  lead: string;
  pause: string;
  play: string;
  invoices: PaymentsFilmCopy;
  projects: PaymentsFilmCopy;
  inbox: PaymentsFilmCopy;
  audit: PaymentsFilmCopy;
}

/** A question a company asks before it signs up, and its answer. */
export interface PaymentsQuestion {
  question: string;
  answer: string;
}

/** The common questions, next to the way to talk to Accentio. */
export interface PaymentsFaq {
  nav: string;
  title: string;
  lead: string;
  items: PaymentsQuestion[];
}

/** Everything the page of Accentio Payments tells. */
export interface PaymentsPage {
  name: string;
  /** What it is, in one line. It opens the page, and the description for search results and shared links. */
  what: string;
  /** What it does. It ends that description. */
  description: string;
  statement: Headline;
  /** The link to the waitlist, at the top of the page. */
  join: string;
  /** The link to the portal of the customers, in the header. */
  commandCenter: string;
  overview: { headline: Headline; paragraphs: string[] };
  films: PaymentsFilms;
  charge: PaymentsFeature;
  invoices: PaymentsFeature;
  contracts: PaymentsFeature;
  projects: PaymentsFeature;
  licenses: PaymentsFeature;
  portal: PaymentsFeature & { action: string };
  agents: PaymentsFeature;
  security: { nav: string; headline: Headline; lead: string; items: PaymentsSafeguard[] };
  instance: { nav: string; headline: Headline; lead: string; steps: [LabStep, LabStep, LabStep] };
  faq: PaymentsFaq;
  waitlist: PaymentsWaitlist;
  scenes: PaymentsScenes;
  tour: PaymentsTour;
}
