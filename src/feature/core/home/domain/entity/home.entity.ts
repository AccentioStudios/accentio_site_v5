/**
 * Home content domain entities.
 * Framework-agnostic: no React, no Next imports. These describe the content
 * of the "El viaje de crear" storyboard landing experience.
 */

/** A top-nav item: either jumps the scroller to a slide, or (when `href` is
 * set) links out to an external URL. */
export interface NavItem {
  label: string;
  /** Zero-based slide index the chrome nav scrolls to via the viewmodel. */
  target?: number;
  /** External URL — when set the item renders as an anchor (new tab). */
  href?: string;
  /** Stays in the header on phones; the others move to the footer. */
  keepOnMobile?: boolean;
}

/** A studio service (the "Servicios" pinned-rocket sequence). */
export interface Service {
  name: string;
  description: string;
}

/** A product of Accentio Labs, the studio's product lab. */
export interface LabProduct {
  name: string;
  /** One or two sentences: what it is, then what it does for you. */
  description: string;
  /** Color behind the photo or the logo. */
  background: string;
  /** Image srcs (served from /public). A photo behind a logo is already dimmed in the file. */
  photo?: string;
  logo?: string;
  /** The logo comes alive with this animation once it loads. */
  animation?: "maneki-cat";
  /** Share of the card's art the logo fills, e.g. "60%". */
  logoWidth?: string;
  /** Last line of the card. Links to `href` or flies to `target`; plain text without them. */
  action: string;
  href?: string;
  /** Zero-based slide index. */
  target?: number;
}

/** A delivered client project. */
export interface Project {
  name: string;
  description: string;
  /** What changed for the client. */
  result: string;
}

/** A client testimonial card. */
export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  /** Avatar image src (served from /public). */
  avatar: string;
}

/** Someone on the studio's team. */
export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  /** Portrait src (served from /public). */
  photo: string;
}

/** A client's logo, shown on the dark strip under the hero. */
export interface ClientLogo {
  name: string;
  /** Image src (served from /public). */
  src: string;
  /** Rendered height in px, tuned so the logos weigh the same. */
  height: number;
}

/** A single footer link — external when `href` is set, else it flies to a slide. */
export interface FooterLink {
  label: string;
  /** External URL. When set the item renders as an anchor. */
  href?: string;
  /** Zero-based slide index. */
  target?: number;
}

/** A footer link column. */
export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

/** Contact block in the footer / landing section. */
export interface ContactInfo {
  email: string;
  note: string;
}

/**
 * A headline split into three parts so the ACCENT renders italic — the brand's
 * "regla madre": one word per headline carries *el acento*. Keep `pre`/`post`
 * trailing/leading spaces in the copy; the view concatenates verbatim.
 */
export interface Headline {
  pre: string;
  accent: string;
  post: string;
}

/** Every translatable string rendered by the storyboard sections. */
export interface HomeCopy {
  hero: {
    headline: Headline;
    lead: string;
    cta: string;
    /** Line over the client logos. */
    logosLabel: string;
  };
  planetFront: { headline: Headline };
  planetBehind: { headline: Headline };
  belt: { headline: Headline };
  clarity: { headline: Headline; body: string };
  problem: { headline: Headline; body: string };
  services: {
    headline: Headline;
    climaxLead: string;
    climaxHeadline: Headline;
  };
  labs: {
    headline: Headline;
    lead: string;
    /** Names of the two wheel buttons, for screen readers. */
    previous: string;
    next: string;
  };
  projects: { headline: Headline };
  numbers: { headline: Headline };
  clients: { headline: Headline };
  team: { headline: Headline; lead: string };
  contact: {
    headline: Headline;
    nameLabel: string;
    budgetLabel: string;
    /** Follows the label of a field that can stay empty. */
    optional: string;
    messageLabel: string;
    send: string;
    /** Says what the send button does, before it is pressed. */
    sendHint: string;
    /** Replaces `sendHint` once the mail app was asked to open. */
    openedHint: string;
    /** Subject of the email; the visitor's name follows it. */
    mailSubject: string;
    contactLabel: string;
    privacy: string;
  };
}

/** The full content model for the home page. */
export interface HomeContent {
  /** All section chrome copy (headlines, labels, CTAs). */
  copy: HomeCopy;
  nav: NavItem[];
  /** Labels for the right-edge dot navigation (one per slide). */
  dotLabels: string[];
  services: Service[];
  labs: LabProduct[];
  projects: Project[];
  testimonial: Testimonial;
  team: TeamMember[];
  clientLogos: ClientLogo[];
  budgetOptions: string[];
  footerColumns: FooterColumn[];
  contact: ContactInfo;
  copyright: string;
}
