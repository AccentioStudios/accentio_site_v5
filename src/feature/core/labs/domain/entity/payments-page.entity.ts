/** Domain entities of the Accentio Payments page, at `/{language}/labs/payments`. */
import type { Headline } from "../../../home/domain/entity/home.entity";
import type { LabStep } from "./lab-project.entity";

/**
 * A part of the product. The page shows its headline, which explains the part on its own in two lines
 * at most. Its lead and its points open in a window.
 */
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
    /** The button that sends the link to the customer, before and after the tap. */
    send: string;
    sent: string;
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
  /** The deliverable the wide card lifts from its project: `of` goes between what is paid and its value. */
  projects: { cart: string; done: string; of: string; issue: string };
  licenses: { title: string; renews: string; courtesy: string; cancels: string };
  agents: { question: string; answer: string; draft: string };
  /** What each action of the audit log says it did, and the names of the two sides of a change. */
  audit: { title: string; value: string; payment: string; purchase: string; before: string; after: string };
  /** What the customer does in the Command center: the button to hold, in its three states, and the receipt it gets. */
  portal: { hold: string; holding: string; paid: string; receipt: string; amount: string; method: string; sent: string };
  details: PaymentsDetails;
}

/** The words of the drawings that only the window of a part shows. */
export interface PaymentsDetails {
  /** The code a customer copies, and the button before and after the tap. */
  pix: { title: string; copy: string; copied: string };
  transfer: { amount: string; reference: string };
  /** From what the company receives to what its customer pays. */
  total: { receive: string; fee: string; exchange: string; tax: string; pays: string };
  deadline: { ends: string; left: string; notice: string };
  drive: { save: string; saved: string };
  /** The deliverables of the project and where its budget stands. */
  project: { deliverables: string; design: string; catalog: string; stores: string; doing: string; budget: string; paid: string; due: string; left: string };
  /** The card a customer saved in one app pays in another. */
  savedCard: { savedIn: string; pay: string };
  /** What an agent may do, and what it did. */
  access: { agent: string; title: string; read: string; draft: string; issue: string };
  log: { title: string; read: string; draft: string };
}

/** What the page that the link of the email opens says: while it works, and for each answer. */
export interface PaymentsConfirm {
  working: PaymentsConfirmWords;
  confirmed: PaymentsConfirmWords;
  already: PaymentsConfirmWords;
  expired: PaymentsConfirmWords;
  /** Someone changed the link, or a part of it got lost. */
  invalid: PaymentsConfirmWords;
  unavailable: PaymentsConfirmWords;
  noScript: string;
  back: string;
  labs: string;
  join: string;
  retry: string;
}

export interface PaymentsConfirmWords {
  title: string;
  text: string;
}

/** The waitlist form, before and after it is sent. */
export interface PaymentsWaitlist {
  nav: string;
  headline: Headline;
  lead: string;
  email: { label: string; placeholder: string; required: string; invalid: string };
  /** The label of the company, which says it is optional. */
  company: string;
  /** The consent the LGPD asks for. The link to the privacy policy goes between `pre` and `post`. */
  consent: { pre: string; link: string; post: string; required: string };
  submit: string;
  /** The email did not go out. The form keeps what the visitor wrote. */
  failed: string;
  sent: { title: string; text: string; again: string };
  confirm: PaymentsConfirm;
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
  /** What the film of the first screen shows, for a screen reader. */
  tour: string;
  invoices: PaymentsFilmCopy;
  inbox: PaymentsFilmCopy;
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
  items: PaymentsQuestion[];
}

/** Everything the page of Accentio Payments tells. */
export interface PaymentsPage {
  name: string;
  /** What it is, in one line. It opens the description for search results and shared links. */
  what: string;
  /** What it does. It ends that description. */
  description: string;
  /** What the reader does with it. It opens the page, under the name. */
  statement: Headline;
  /** The row of providers under it: its label, the name of a bank transfer (the others are brands) and the names of the button that stops the row on a phone. */
  worksWith: { label: string; transfer: string; pause: string; play: string };
  /** The link to the waitlist, at the top of the page. */
  join: string;
  /** The link to the portal of the customers, in the header. */
  commandCenter: string;
  /** `more` follows `text` where there is room for it: a phone shows only `text`. */
  overview: { headline: Headline; text: string; more: string };
  films: PaymentsFilms;
  /** The arrow that opens the window of a part, and the button that closes it. */
  more: string;
  close: string;
  /** The name in the index of the six parts of the product that follow. */
  features: string;
  /** From what the company wants to receive to how its customer pays. */
  billing: PaymentsFeature;
  contracts: PaymentsFeature;
  /** `still` says what the picture of the panel shows, for a screen reader. */
  projects: PaymentsFeature & { still: string };
  licenses: PaymentsFeature;
  /** `film` says what its film shows, for a screen reader. */
  portal: { nav: string; headline: Headline; action: string; film: string };
  agents: PaymentsFeature;
  /** `film` says what the film of its window shows, for a screen reader. */
  audit: PaymentsFeature & { film: string };
  security: { nav: string; headline: Headline; lead: string; items: PaymentsSafeguard[] };
  instance: { nav: string; headline: Headline; lead: string; steps: [LabStep, LabStep, LabStep] };
  faq: PaymentsFaq;
  waitlist: PaymentsWaitlist;
  scenes: PaymentsScenes;
}
