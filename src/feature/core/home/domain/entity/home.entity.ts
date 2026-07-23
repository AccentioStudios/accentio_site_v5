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
}

/** A studio service (the "Servicios" pinned-rocket sequence). */
export interface Service {
  num: string;
  name: string;
  description: string;
}

/** A licensable product world (the "Sistema de 3 mundos" section). */
export interface Product {
  name: string;
  /** CSS background for the planet sphere (radial gradient). */
  planet: string;
  /** Border color for the planet sphere. */
  border: string;
}

/** A delivered project ("Planetas que ya visitamos"). */
export interface Project {
  name: string;
  description: string;
  /** Outcome metric shown as a pill badge. */
  badge: string;
  /** Brand color for the badge + planet accent. */
  badgeColor: string;
  /** CSS background for the planet sphere (radial gradient). */
  planet: string;
  /** Border color for the planet sphere. */
  border: string;
}

/** A headline number ("Y los números lo prueban"). */
export interface Stat {
  value: string;
  label: string;
}

/** A client testimonial card (#SuccessStories). */
export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  /** Avatar image src (served from /public). */
  avatar: string;
}

/** A single footer link — external when `href` is set, else plain label. */
export interface FooterLink {
  label: string;
  /** External/internal URL. When set the item renders as an anchor. */
  href?: string;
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
    eyebrow: string;
    headline: Headline;
    lead: string;
    cta: string;
    scrollHint: string;
    /** Cockpit HUD telemetry + pre-flight checklist labels. */
    hud: { checklist: string; nav: string; prop: string; ign: string };
  };
  planetFront: { eyebrow: string; headline: Headline };
  planetBehind: { eyebrow: string; headline: Headline };
  belt: { headline: Headline };
  clarity: { headline: Headline; body: string };
  problem: { headline: Headline; body: string };
  services: {
    label: string;
    /** Prefix for each step, e.g. "Servicio 01". */
    itemPrefix: string;
    climaxLead: string;
    climaxHeadline: Headline;
  };
  products: { eyebrow: string; headline: Headline };
  projects: { eyebrow: string; headline: Headline };
  numbers: { title: string };
  clients: { eyebrow: string; headline: Headline; cta: string; trust: string };
  contact: {
    eyebrow: string;
    headline: Headline;
    budgetLabel: string;
    send: string;
    contactLabel: string;
    privacy: string;
  };
}

/** The full content model for the home page. */
export interface HomeContent {
  /** All section chrome copy (headlines, eyebrows, labels, CTAs). */
  copy: HomeCopy;
  nav: NavItem[];
  /** Labels for the right-edge dot navigation (one per slide). */
  dotLabels: string[];
  services: Service[];
  products: Product[];
  projects: Project[];
  stats: Stat[];
  testimonial: Testimonial;
  /** Number of placeholder client logos to render in the trust strip. */
  clientCount: number;
  budgetOptions: string[];
  footerColumns: FooterColumn[];
  contact: ContactInfo;
  copyright: string;
}
